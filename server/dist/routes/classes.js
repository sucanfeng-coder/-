"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// GET /api/classes - 获取班级列表
router.get('/', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        let classes;
        if (req.user.role === 'TEACHER') {
            // 先查找教师自己的班级
            classes = await database_1.prisma.class.findMany({
                where: { teacherId: req.user.id },
                include: { _count: { select: { students: true } } },
                orderBy: { createdAt: 'desc' },
            });
            // 如果没有，返回所有班级（演示用）
            if (classes.length === 0) {
                classes = await database_1.prisma.class.findMany({
                    include: { _count: { select: { students: true } } },
                    orderBy: { createdAt: 'desc' },
                });
            }
        }
        else {
            // 学生查找自己加入的班级
            const enrolled = await database_1.prisma.classStudent.findMany({
                where: { studentId: req.user.id },
                include: { class: { include: { teacher: { select: { name: true } }, _count: { select: { students: true } } } } },
            });
            classes = enrolled.map(c => c.class);
            // 如果没有，返回所有班级（演示用）
            if (classes.length === 0) {
                classes = await database_1.prisma.class.findMany({
                    include: { _count: { select: { students: true } } },
                    orderBy: { createdAt: 'desc' },
                });
            }
        }
        res.json({ success: true, data: { classes } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/classes - 创建班级 (教师)
router.post('/', auth_1.requireTeacher, async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { name, semester } = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100),
            semester: zod_1.z.string().min(1).max(20),
        }).parse(req.body);
        const newClass = await database_1.prisma.class.create({
            data: { name, semester, teacherId: req.user.id },
        });
        res.status(201).json({ success: true, data: { class: newClass } });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/classes/all - 获取所有班级（供学生选择加入）
router.get('/all', async (req, res, next) => {
    try {
        const classes = await database_1.prisma.class.findMany({
            include: {
                teacher: { select: { name: true } },
                _count: { select: { students: true } }
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: { classes } });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/classes/my - 获取我加入的班级
router.get('/my', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const enrolled = await database_1.prisma.classStudent.findMany({
            where: { studentId: req.user.id },
            include: { class: { include: { teacher: { select: { name: true } }, _count: { select: { students: true } } } } },
        });
        res.json({ success: true, data: { classes: enrolled.map(c => c.class) } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/classes/:id/join - 学生加入班级
router.post('/:id/join', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        // 检查是否已加入
        const existing = await database_1.prisma.classStudent.findUnique({
            where: { classId_studentId: { classId: id, studentId: req.user.id } },
        });
        if (existing)
            throw errors_1.createError.badRequest('你已经加入了这个班级');
        await database_1.prisma.classStudent.create({
            data: { classId: id, studentId: req.user.id },
        });
        res.json({ success: true, message: '加入班级成功' });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/classes/:id/students - 添加学生到班级
router.post('/:id/students', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        const { studentIds } = zod_1.z.object({ studentIds: zod_1.z.array(zod_1.z.string().min(1)) }).parse(req.body);
        await database_1.prisma.classStudent.createMany({
            data: studentIds.map(studentId => ({ classId: id, studentId })),
            skipDuplicates: true,
        });
        res.json({ success: true, message: 'Students added successfully' });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/classes/:id/students - 获取班级学生列表
router.get('/:id/students', async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        const students = await database_1.prisma.classStudent.findMany({
            where: { classId: id },
            include: { student: { select: { id: true, name: true, username: true, email: true, avatarUrl: true } } },
        });
        res.json({ success: true, data: { students: students.map(s => s.student) } });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/classes/:id - 更新班级信息
router.put('/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        const { name, semester, description } = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100).optional(),
            semester: zod_1.z.string().min(1).max(20).optional(),
            description: zod_1.z.string().max(500).optional(),
        }).parse(req.body);
        const updated = await database_1.prisma.class.update({
            where: { id },
            data: { name, semester, description },
        });
        res.json({ success: true, data: { class: updated } });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/classes/:id - 删除班级
router.delete('/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        // 先删除班级学生关联
        await database_1.prisma.classStudent.deleteMany({ where: { classId: id } });
        // 再删除班级
        await database_1.prisma.class.delete({ where: { id } });
        res.json({ success: true, message: 'Class deleted successfully' });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/classes/:id/students/:studentId - 从班级移除学生
router.delete('/:id/students/:studentId', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id, studentId } = zod_1.z.object({
            id: zod_1.z.string().min(1),
            studentId: zod_1.z.string().min(1),
        }).parse(req.params);
        await database_1.prisma.classStudent.deleteMany({
            where: { classId: id, studentId },
        });
        res.json({ success: true, message: 'Student removed from class' });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/classes/:id/students/create - 创建新学生并添加到班级
router.post('/:id/students/create', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string().min(1) }).parse(req.params);
        const { username, name, email, password } = zod_1.z.object({
            username: zod_1.z.string().min(3).max(50),
            name: zod_1.z.string().min(1).max(100),
            email: zod_1.z.string().email(),
            password: zod_1.z.string().min(6),
        }).parse(req.body);
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);
        // 创建学生账号
        const student = await database_1.prisma.user.create({
            data: { username, name, email, password: hashedPassword, role: 'STUDENT' },
        });
        // 添加到班级
        await database_1.prisma.classStudent.create({
            data: { classId: id, studentId: student.id },
        });
        res.status(201).json({ success: true, data: { student } });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=classes.js.map