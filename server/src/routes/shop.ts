import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'

const router = Router()

// GET /api/shop/items - 获取商品列表
router.get('/items', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { category } = req.query

    const where: any = { status: 'active' }
    if (category && category !== 'all') {
      where.category = category
    }

    const items = await prisma.shopItem.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    // 获取分类统计
    const categories = await prisma.shopItem.groupBy({
      by: ['category'],
      where: { status: 'active' },
      _count: { id: true },
    })

    res.json({
      success: true,
      data: { 
        items,
        categories: categories.map(c => ({ category: c.category, count: c._count.id })),
      },
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/shop/items/:id - 获取商品详情
router.get('/items/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params

    const item = await prisma.shopItem.findUnique({
      where: { id },
    })

    if (!item) {
      throw createError.notFound('商品不存在')
    }

    res.json({ success: true, data: { item } })
  } catch (error) {
    next(error)
  }
})

// POST /api/shop/exchange - 兑换商品
router.post('/exchange', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const { itemId, quantity = 1 } = z.object({
      itemId: z.string(),
      quantity: z.number().int().min(1).default(1),
    }).parse(req.body)

    // 获取商品信息
    const item = await prisma.shopItem.findUnique({ where: { id: itemId } })
    if (!item || item.status !== 'active') {
      throw createError.notFound('商品不存在或已下架')
    }

    // 检查库存
    if (item.stock !== -1 && item.stock < quantity) {
      throw createError.badRequest('库存不足')
    }

    const totalCost = item.price * quantity

    // 获取用户积分
    const user = await prisma.user.findUnique({ where: { id: req.user.id } })
    if (!user || user.points < totalCost) {
      throw createError.badRequest('积分不足')
    }

    // 生成兑换码
    const code = `EX${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    // 事务处理
    const [exchange] = await prisma.$transaction([
      // 创建兑换记录
      prisma.exchangeRecord.create({
        data: {
          userId: req.user.id,
          itemId,
          quantity,
          pointsCost: totalCost,
          status: 'pending',
          code,
        },
        include: { item: true },
      }),
      // 扣除积分
      prisma.user.update({
        where: { id: req.user.id },
        data: { points: { decrement: totalCost } },
      }),
      // 记录积分变动
      prisma.pointRecord.create({
        data: {
          userId: req.user.id,
          amount: -totalCost,
          type: 'SPEND',
          source: 'EXCHANGE',
          description: `兑换商品：${item.name} x${quantity}`,
        },
      }),
      // 减少库存
      ...(item.stock !== -1 ? [
        prisma.shopItem.update({
          where: { id: itemId },
          data: { stock: { decrement: quantity } },
        }),
      ] : []),
    ])

    res.json({
      success: true,
      data: { exchange },
      message: '兑换成功！请凭兑换码到指定地点领取',
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/shop/my-exchanges - 我的兑换记录
router.get('/my-exchanges', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const exchanges = await prisma.exchangeRecord.findMany({
      where: { userId: req.user.id },
      include: { item: true },
      orderBy: { createdAt: 'desc' },
    })

    res.json({ success: true, data: { exchanges } })
  } catch (error) {
    next(error)
  }
})

// GET /api/shop/my-points - 我的积分信息
router.get('/my-points', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized()
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { points: true, totalPoints: true },
    })

    const records = await prisma.pointRecord.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    res.json({
      success: true,
      data: {
        points: user?.points || 0,
        totalPoints: user?.totalPoints || 0,
        records,
      },
    })
  } catch (error) {
    next(error)
  }
})


// ========== 教师/管理端接口 ==========

// POST /api/shop/items - 创建商品（教师）
router.post('/items', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = z.object({
      name: z.string().min(1).max(100),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      category: z.enum(['SNACK', 'GIFT', 'PRIVILEGE']),
      price: z.number().int().min(1),
      stock: z.number().int().default(-1),
      isHot: z.boolean().default(false),
      isNew: z.boolean().default(false),
    }).parse(req.body)

    const item = await prisma.shopItem.create({ data })

    res.status(201).json({ success: true, data: { item } })
  } catch (error) {
    next(error)
  }
})

// PUT /api/shop/items/:id - 更新商品（教师）
router.put('/items/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    const data = z.object({
      name: z.string().min(1).max(100).optional(),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      category: z.enum(['SNACK', 'GIFT', 'PRIVILEGE']).optional(),
      price: z.number().int().min(1).optional(),
      stock: z.number().int().optional(),
      isHot: z.boolean().optional(),
      isNew: z.boolean().optional(),
      status: z.enum(['active', 'inactive']).optional(),
      sortOrder: z.number().int().optional(),
    }).parse(req.body)

    const item = await prisma.shopItem.update({ where: { id }, data })

    res.json({ success: true, data: { item } })
  } catch (error) {
    next(error)
  }
})

// DELETE /api/shop/items/:id - 删除商品（教师）
router.delete('/items/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    await prisma.shopItem.delete({ where: { id } })
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    next(error)
  }
})

// GET /api/shop/exchanges - 所有兑换记录（教师）
router.get('/exchanges', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { status } = req.query

    const where: any = {}
    if (status) where.status = status

    const exchanges = await prisma.exchangeRecord.findMany({
      where,
      include: { 
        item: true,
        user: { select: { id: true, name: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({ success: true, data: { exchanges } })
  } catch (error) {
    next(error)
  }
})

// PUT /api/shop/exchanges/:id/status - 更新兑换状态（教师）
router.put('/exchanges/:id/status', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    const { status } = z.object({
      status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
    }).parse(req.body)

    const exchange = await prisma.exchangeRecord.update({
      where: { id },
      data: { status },
      include: { item: true, user: { select: { name: true } } },
    })

    res.json({ success: true, data: { exchange } })
  } catch (error) {
    next(error)
  }
})

// POST /api/shop/add-points - 给学生加积分（教师）
router.post('/add-points', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { userId, amount, description } = z.object({
      userId: z.string(),
      amount: z.number().int().min(1),
      description: z.string().default('教师奖励'),
    }).parse(req.body)

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { 
          points: { increment: amount },
          totalPoints: { increment: amount },
        },
      }),
      prisma.pointRecord.create({
        data: {
          userId,
          amount,
          type: 'EARN',
          source: 'BONUS',
          description,
        },
      }),
    ])

    res.json({ success: true, message: `成功添加 ${amount} 积分` })
  } catch (error) {
    next(error)
  }
})

export default router
