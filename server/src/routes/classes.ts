import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'

const router = Router()

// GET /api/classes - 获取班级列表
router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()

    let classes
    if (req.user.role === 'TEACHER') {
      // 先查找教师自己的班级
      classes = await prisma.class.findMany({
        where: { teacherId: req.user.id },
        include: { _count: { select: { students: true } } },
        orderBy: { createdAt: 'desc' },
      })
      // 如果没有，返回所有班级（演示用）
      if (classes.length === 0) {
        classes = await prisma.class.findMany({
          include: { _count: { select: { students: true } } },
          orderBy: { createdAt: 'desc' },
        })
      }
    } else {
      // 学生查找自己加入的班级
      const enrolled = await prisma.classStudent.findMany({
        where: { studentId: req.user.id },
        include: { class: { include: { teacher: { select: { name: true } }, _count: { select: { students: true } } } } },
      })
      classes = enrolled.map(c => c.class)
      // 如果没有，返回所有班级（演示用）
      if (classes.length === 0) {
        classes = await prisma.class.findMany({
          include: { _count: { select: { students: true } } },
          orderBy: { createdAt: 'desc' },
        })
      }
    }

    res.json({ success: true, data: { classes } })
  } catch (error) { next(error) }
})

// POST /api/classes - 创建班级 (教师)
router.post('/', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const { name, semester } = z.object({
      name: z.string().min(1).max(100),
      semester: z.string().min(1).max(20),
    }).parse(req.body)

    const newClass = await prisma.class.create({
      data: { name, semester, teacherId: req.user.id },
    })

    res.status(201).json({ success: true, data: { class: newClass } })
  } catch (error) { next(error) }
})

// GET /api/classes/all - 获取所有班级（供学生选择加入）
router.get('/all', async (req: AuthenticatedRequest, res, next) => {
  try {
    const classes = await prisma.class.findMany({
      include: {
        teacher: { select: { name: true } },
        _count: { select: { students: true } }
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json({ success: true, data: { classes } })
  } catch (error) { next(error) }
})

// GET /api/classes/my - 获取我加入的班级
router.get('/my', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const enrolled = await prisma.classStudent.findMany({
      where: { studentId: req.user.id },
      include: { class: { include: { teacher: { select: { name: true } }, _count: { select: { students: true } } } } },
    })
    res.json({ success: true, data: { classes: enrolled.map(c => c.class) } })
  } catch (error) { next(error) }
})

// POST /api/classes/:id/join - 学生加入班级
router.post('/:id/join', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)

    // 检查是否已加入
    const existing = await prisma.classStudent.findUnique({
      where: { classId_studentId: { classId: id, studentId: req.user.id } },
    })
    if (existing) throw createError.badRequest('你已经加入了这个班级')

    await prisma.classStudent.create({
      data: { classId: id, studentId: req.user.id },
    })
    res.json({ success: true, message: '加入班级成功' })
  } catch (error) { next(error) }
})

// POST /api/classes/:id/students - 添加学生到班级
router.post('/:id/students', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)
    const { studentIds } = z.object({ studentIds: z.array(z.string().min(1)) }).parse(req.body)

    // SQLite 不支持 createMany 的 skipDuplicates，逐个添加并忽略重复
    for (const studentId of studentIds) {
      try {
        await prisma.classStudent.create({
          data: { classId: id, studentId },
        })
      } catch (e) {
        // 忽略唯一约束冲突（已存在的记录）
      }
    }

    res.json({ success: true, message: 'Students added successfully' })
  } catch (error) { next(error) }
})

// GET /api/classes/:id/students - 获取班级学生列表
router.get('/:id/students', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)

    const students = await prisma.classStudent.findMany({
      where: { classId: id },
      include: { student: { select: { id: true, name: true, username: true, email: true, avatarUrl: true } } },
    })

    res.json({ success: true, data: { students: students.map(s => s.student) } })
  } catch (error) { next(error) }
})

// PUT /api/classes/:id - 更新班级信息
router.put('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)
    const { name, semester } = z.object({
      name: z.string().min(1).max(100).optional(),
      semester: z.string().min(1).max(20).optional(),
    }).parse(req.body)

    const updated = await prisma.class.update({
      where: { id },
      data: { name, semester },
    })

    res.json({ success: true, data: { class: updated } })
  } catch (error) { next(error) }
})

// DELETE /api/classes/:id - 删除班级
router.delete('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)

    // 先删除班级学生关联
    await prisma.classStudent.deleteMany({ where: { classId: id } })
    // 再删除班级
    await prisma.class.delete({ where: { id } })

    res.json({ success: true, message: 'Class deleted successfully' })
  } catch (error) { next(error) }
})

// DELETE /api/classes/:id/students/:studentId - 从班级移除学生
router.delete('/:id/students/:studentId', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id, studentId } = z.object({
      id: z.string().min(1),
      studentId: z.string().min(1),
    }).parse(req.params)

    await prisma.classStudent.deleteMany({
      where: { classId: id, studentId },
    })

    res.json({ success: true, message: 'Student removed from class' })
  } catch (error) { next(error) }
})

// POST /api/classes/:id/students/create - 创建新学生并添加到班级
router.post('/:id/students/create', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params)
    const { username, name, email, password } = z.object({
      username: z.string().min(3).max(50),
      name: z.string().min(1).max(100),
      email: z.string().email(),
      password: z.string().min(6),
    }).parse(req.body)

    const bcrypt = require('bcryptjs')
    const hashedPassword = await bcrypt.hash(password, 10)

    // 创建学生账号
    const student = await prisma.user.create({
      data: { username, name, email, passwordHash: hashedPassword, role: 'STUDENT' },
    })

    // 添加到班级
    await prisma.classStudent.create({
      data: { classId: id, studentId: student.id },
    })

    res.status(201).json({ success: true, data: { student } })
  } catch (error) { next(error) }
})

export default router