import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'

const router = Router()

// GET /api/resources/questions
router.get('/questions', async (req: AuthenticatedRequest, res, next) => {
  try {
    const questions = await prisma.question.findMany({ orderBy: { createdAt: 'desc' } })
    res.json({ success: true, data: { questions } })
  } catch (error) { next(error) }
})

// POST /api/resources/questions
router.post('/questions', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const data = z.object({
      content: z.string().min(1),
      technique: z.string().min(1),
      questionType: z.string(),
      options: z.string().optional(),
      correctAnswer: z.string().optional(),
      difficultyLevel: z.number().int().min(1).max(5).default(1),
    }).parse(req.body)

    const question = await prisma.question.create({
      data: { ...data, createdBy: req.user.id },
    })
    res.status(201).json({ success: true, data: { question } })
  } catch (error) { next(error) }
})

// DELETE /api/resources/questions/:id
router.delete('/questions/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    await prisma.question.delete({ where: { id } })
    res.json({ success: true, message: 'Question deleted' })
  } catch (error) { next(error) }
})

// GET /api/resources/exercises
router.get('/exercises', async (req: AuthenticatedRequest, res, next) => {
  try {
    const exercises = await prisma.exercise.findMany({ orderBy: { createdAt: 'desc' } })
    res.json({ success: true, data: { exercises } })
  } catch (error) { next(error) }
})

// POST /api/resources/exercises
router.post('/exercises', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const data = z.object({
      name: z.string().min(1),
      technique: z.string().min(1),
      description: z.string().min(1),
      difficultyLevel: z.number().int().min(1).max(5).default(1),
      targetStage: z.string(),
      setsReps: z.string(),
      keyPoints: z.string(),
    }).parse(req.body)

    const exercise = await prisma.exercise.create({
      data: { ...data, createdBy: req.user.id },
    })
    res.status(201).json({ success: true, data: { exercise } })
  } catch (error) { next(error) }
})

// DELETE /api/resources/exercises/:id
router.delete('/exercises/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    await prisma.exercise.delete({ where: { id } })
    res.json({ success: true, message: 'Exercise deleted' })
  } catch (error) { next(error) }
})

export default router
