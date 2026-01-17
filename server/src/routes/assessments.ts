import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest } from '@/middleware/auth'

const router = Router()

// POST /api/assessments/pretest
router.post('/pretest', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const submitSchema = z.object({
      lessonId: z.string(),
      answers: z.array(z.object({
        questionId: z.string(),
        answer: z.union([z.string(), z.array(z.string())]),
        isCorrect: z.boolean().optional(),
      })),
      score: z.number().optional(),
    })

    const { lessonId, answers, score: providedScore } = submitSchema.parse(req.body)

    // Calculate score
    const score = providedScore ?? Math.round(answers.filter(a => a.isCorrect).length / Math.max(answers.length, 1) * 100)

    const testRecord = await prisma.testRecord.create({
      data: {
        userId: req.user.id,
        lessonId,
        testType: 'PRETEST',
        answers: JSON.stringify(answers),
        score,
      },
    })

    res.json({
      success: true,
      data: { testRecord },
      message: 'Pretest submitted successfully',
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/assessments/posttest
router.post('/posttest', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const submitSchema = z.object({
      lessonId: z.string(),
      answers: z.array(z.object({
        questionId: z.string(),
        answer: z.union([z.string(), z.array(z.string())]),
        isCorrect: z.boolean().optional(),
      })),
      score: z.number().optional(),
    })

    const { lessonId, answers, score: providedScore } = submitSchema.parse(req.body)

    // Calculate score
    const score = providedScore ?? Math.round(answers.filter(a => a.isCorrect).length / Math.max(answers.length, 1) * 100)

    const testRecord = await prisma.testRecord.create({
      data: {
        userId: req.user.id,
        lessonId,
        testType: 'POSTTEST',
        answers: JSON.stringify(answers),
        score,
      },
    })

    res.json({
      success: true,
      data: { testRecord },
      message: 'Posttest submitted successfully',
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/assessments/summary/:lessonId
router.get('/summary/:lessonId', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) throw createError.unauthorized()
    const { lessonId } = z.object({ lessonId: z.string() }).parse(req.params)
    const userId = req.user.id

    // Get pretest and posttest records
    const [pretest, posttest] = await Promise.all([
      prisma.testRecord.findFirst({
        where: { userId, lessonId, testType: 'PRETEST' },
        orderBy: { completedAt: 'desc' },
      }),
      prisma.testRecord.findFirst({
        where: { userId, lessonId, testType: 'POSTTEST' },
        orderBy: { completedAt: 'desc' },
      }),
    ])

    // Get motion analysis for skill level
    const motionAnalysis = await prisma.motionAnalysis.findFirst({
      where: { userId, lessonId },
      orderBy: { createdAt: 'desc' },
    })

    // Get learning progress for participation
    const progress = await prisma.learningProgress.findUnique({
      where: {
        userId_lessonId: { userId, lessonId },
      },
    })

    const summary = {
      knowledge: {
        preScore: pretest?.score || 0,
        postScore: posttest?.score || 0,
      },
      skill: {
        level: motionAnalysis?.technicalLevel || 1,
        improvements: motionAnalysis?.keyIssues || [],
      },
      attitude: {
        participation: progress?.completedSteps.length || 0,
        engagement: progress ? Math.min(progress.completedSteps.length * 20, 100) : 0,
      },
      radarChart: {
        knowledge: posttest?.score || pretest?.score || 0,
        skill: motionAnalysis?.technicalLevel ? motionAnalysis.technicalLevel * 20 : 20,
        attitude: progress ? Math.min(progress.completedSteps.length * 16.67, 100) : 0,
      },
    }

    res.json({
      success: true,
      data: { summary },
    })
  } catch (error) {
    next(error)
  }
})

export default router