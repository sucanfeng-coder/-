import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'

const router = Router()

// GET /api/courses
router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        lessons: {
          select: {
            id: true,
            weekNumber: true,
            title: true,
            technique: true,
          },
          orderBy: { weekNumber: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      success: true,
      data: { courses },
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/courses/:id
router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = z.object({
      id: z.string().cuid(),
    }).parse(req.params)

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lessons: {
          include: {
            learningObjectives: true,
          },
          orderBy: { weekNumber: 'asc' },
        },
      },
    })

    if (!course) {
      throw createError.notFound('Course not found')
    }

    res.json({
      success: true,
      data: { course },
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/courses (Teacher only)
router.post('/', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const createSchema = z.object({
      name: z.string().min(1).max(100),
      description: z.string().optional(),
      totalWeeks: z.number().int().min(1).max(52),
    })

    const { name, description, totalWeeks } = createSchema.parse(req.body)

    const course = await prisma.course.create({
      data: {
        name,
        description,
        totalWeeks,
      },
      include: {
        lessons: true,
      },
    })

    res.status(201).json({
      success: true,
      data: { course },
      message: 'Course created successfully',
    })
  } catch (error) {
    next(error)
  }
})

export default router