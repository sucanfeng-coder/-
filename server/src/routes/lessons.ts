import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'

const router = Router()

// GET /api/learning/progress - 获取当前用户所有学习进度
router.get('/progress', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const progress = await prisma.learningProgress.findMany({
      where: { userId: req.user.id },
      select: {
        lessonId: true,
        currentStep: true,
        completedSteps: true,
      },
    })

    res.json({ success: true, data: { progress } })
  } catch (error) {
    next(error)
  }
})

// POST /api/lessons - 创建课时
router.post('/', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = z.object({
      courseId: z.string().cuid(),
      weekNumber: z.number().min(1).max(20),
      title: z.string().min(1).max(200),
      technique: z.string().min(1).max(100),
      objectives: z.string().optional(),
      videoUrl: z.string().url().optional().or(z.literal('')),
      content: z.string().optional(),
    }).parse(req.body)

    const lesson = await prisma.lesson.create({
      data: {
        courseId: data.courseId,
        weekNumber: data.weekNumber,
        title: data.title,
        technique: data.technique,
        objectives: data.objectives ? JSON.stringify({ text: data.objectives }) : JSON.stringify({ text: '' }),
      },
    })

    res.status(201).json({ success: true, data: { lesson } })
  } catch (error) { next(error) }
})

// PUT /api/lessons/:id - 更新课时
router.put('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string() }).parse(req.params)
    const data = z.object({
      weekNumber: z.number().min(1).max(20).optional(),
      title: z.string().min(1).max(200).optional(),
      technique: z.string().min(1).max(100).optional(),
      objectives: z.string().optional(),
      videoUrl: z.string().url().optional().or(z.literal('')),
      content: z.string().optional(),
    }).parse(req.body)

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        weekNumber: data.weekNumber,
        title: data.title,
        technique: data.technique,
        objectives: data.objectives ? JSON.stringify({ text: data.objectives }) : undefined,
      },
    })

    res.json({ success: true, data: { lesson } })
  } catch (error) { next(error) }
})

// DELETE /api/lessons/:id - 删除课时
router.delete('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({ id: z.string() }).parse(req.params)

    // 删除相关的学习进度
    await prisma.learningProgress.deleteMany({ where: { lessonId: id } })
    // 删除学习目标
    await prisma.learningObjective.deleteMany({ where: { lessonId: id } })
    // 删除课时
    await prisma.lesson.delete({ where: { id } })

    res.json({ success: true, message: 'Lesson deleted successfully' })
  } catch (error) { next(error) }
})

// GET /api/lessons/:id
router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({
      id: z.string(),
    }).parse(req.params)

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            name: true,
          },
        },
        learningObjectives: true,
      },
    })

    if (!lesson) {
      throw createError.notFound('Lesson not found')
    }

    res.json({
      success: true,
      data: { lesson },
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/lessons/:id/progress
router.post('/:id/progress', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const { id } = z.object({
      id: z.string(),
    }).parse(req.params)

    const progressSchema = z.object({
      currentStep: z.enum(['INTRODUCTION', 'OBJECTIVES', 'PRETEST', 'PRACTICE', 'POSTTEST', 'SUMMARY']),
      stepData: z.string().optional(),
      completedSteps: z.string().optional(),
    })

    const { currentStep, stepData, completedSteps } = progressSchema.parse(req.body)

    // Verify lesson exists
    const lesson = await prisma.lesson.findUnique({
      where: { id },
    })

    if (!lesson) {
      throw createError.notFound('Lesson not found')
    }

    // Update or create progress
    const progress = await prisma.learningProgress.upsert({
      where: {
        userId_lessonId: {
          userId: req.user.id,
          lessonId: id,
        },
      },
      update: {
        currentStep,
        stepData: stepData || null,
        completedSteps: completedSteps || '[]',
      },
      create: {
        userId: req.user.id,
        lessonId: id,
        currentStep,
        stepData: stepData || null,
        completedSteps: completedSteps || '[]',
      },
    })

    res.json({
      success: true,
      data: { progress },
      message: 'Progress updated successfully',
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/lessons/:id/progress
router.get('/:id/progress', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const { id } = z.object({
      id: z.string(),
    }).parse(req.params)

    const progress = await prisma.learningProgress.findUnique({
      where: {
        userId_lessonId: {
          userId: req.user.id,
          lessonId: id,
        },
      },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            technique: true,
          },
        },
      },
    })

    res.json({
      success: true,
      data: { progress },
    })
  } catch (error) {
    next(error)
  }
})

export default router