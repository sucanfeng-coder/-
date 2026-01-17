/**
 * 练习记录 API 路由
 * 提供学生练习尝试记录和历史查询功能
 */
import { Router, Request, Response, NextFunction } from 'express'
import { authMiddleware } from '../middleware/auth'
import { prisma } from '../utils/database'
import { z } from 'zod'

const router = Router()

// 所有练习路由都需要认证
router.use(authMiddleware)

// 练习尝试输入验证
const practiceAttemptSchema = z.object({
  skillId: z.string().min(1),
  hitCount: z.number().int().min(0),
  total: z.number().int().min(1),
  week: z.number().int().optional(),
  context: z.string().optional(),
  errorTag1: z.string().optional(),
  errorTag2: z.string().optional(),
  videoUrl: z.string().url().optional()
})

/**
 * 提交练习尝试
 * POST /api/practice/attempt
 */
router.post('/attempt', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' })
    }

    // 验证输入
    const validation = practiceAttemptSchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid input',
        details: validation.error.errors
      })
    }

    const { skillId, hitCount, total, week, context, errorTag1, errorTag2, videoUrl } = validation.data
    const score = (hitCount / total) * 100

    // 1. 保存练习尝试记录
    const attempt = await prisma.practiceAttempt.create({
      data: {
        userId,
        skillId,
        hitCount,
        total,
        score,
        week,
        context,
        errorTag1,
        errorTag2,
        videoUrl
      }
    })

    // 2. 更新技能掌握度
    const existingMastery = await prisma.skillMastery.findUnique({
      where: { userId_skillId: { userId, skillId } }
    })

    if (existingMastery) {
      // 更新现有记录
      const newTotalHits = existingMastery.totalHits + hitCount
      const newTotalTrials = existingMastery.totalTrials + total
      const newMastery = newTotalTrials > 0 ? newTotalHits / newTotalTrials : 0

      await prisma.skillMastery.update({
        where: { userId_skillId: { userId, skillId } },
        data: {
          mastery: newMastery,
          attempts: existingMastery.attempts + 1,
          totalHits: newTotalHits,
          totalTrials: newTotalTrials,
          lastScore: score,
          lastPracticeAt: new Date()
        }
      })
    } else {
      // 创建新记录 - 需要获取技能名称
      const skillName = await getSkillName(skillId)
      
      await prisma.skillMastery.create({
        data: {
          userId,
          skillId,
          skillName,
          mastery: hitCount / total,
          attempts: 1,
          totalHits: hitCount,
          totalTrials: total,
          lastScore: score,
          lastPracticeAt: new Date()
        }
      })
    }

    res.json({
      success: true,
      data: {
        attemptId: attempt.id,
        score,
        message: '练习记录已保存'
      }
    })
  } catch (error) {
    next(error)
  }
})

/**
 * 获取学生练习历史
 * GET /api/practice/history/:studentId
 */
router.get('/history/:studentId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { studentId } = req.params
    const limit = parseInt(req.query.limit as string) || 50
    const skillId = req.query.skillId as string | undefined

    // 查询练习尝试记录
    const attempts = await prisma.practiceAttempt.findMany({
      where: {
        userId: studentId,
        ...(skillId ? { skillId } : {})
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    // 计算技能统计
    const skillStats = await prisma.practiceAttempt.groupBy({
      by: ['skillId'],
      where: { userId: studentId },
      _count: { id: true },
      _avg: { score: true }
    })

    const skillSummary: Record<string, { attempts: number; avgScore: number }> = {}
    for (const stat of skillStats) {
      skillSummary[stat.skillId] = {
        attempts: stat._count.id,
        avgScore: stat._avg.score || 0
      }
    }

    res.json({
      success: true,
      data: {
        attempts,
        totalAttempts: attempts.length,
        skillSummary
      }
    })
  } catch (error) {
    next(error)
  }
})

/**
 * 获取当前用户的练习历史
 * GET /api/practice/my-history
 */
router.get('/my-history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' })
    }

    const limit = parseInt(req.query.limit as string) || 50
    const skillId = req.query.skillId as string | undefined

    const attempts = await prisma.practiceAttempt.findMany({
      where: {
        userId,
        ...(skillId ? { skillId } : {})
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    res.json({
      success: true,
      data: { attempts }
    })
  } catch (error) {
    next(error)
  }
})

/**
 * 获取技能名称（从 Neo4j 或使用默认值）
 */
async function getSkillName(skillId: string): Promise<string> {
  // 技能名称映射
  const skillNames: Record<string, string> = {
    'S01': '正手发长球',
    'S02': '反手发短球',
    'S03': '正手高远球',
    'S04': '网前搓球',
    'S05': '网前挑球',
    'S06': '后场吊球',
    'S07': '扣杀球',
    'S08': '接杀挡网',
    'S09': '平抽挡',
    'S10': '步法移动',
    'T01': '单打-拉吊突击',
    'T02': '双打-进攻前后站位',
    'T03': '双打-防守平行站位'
  }
  return skillNames[skillId] || skillId
}

export default router
