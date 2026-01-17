"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// GET /api/shop/items - 获取商品列表
router.get('/items', async (req, res, next) => {
    try {
        const { category } = req.query;
        const where = { status: 'active' };
        if (category && category !== 'all') {
            where.category = category;
        }
        const items = await database_1.prisma.shopItem.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        });
        // 获取分类统计
        const categories = await database_1.prisma.shopItem.groupBy({
            by: ['category'],
            where: { status: 'active' },
            _count: { id: true },
        });
        res.json({
            success: true,
            data: {
                items,
                categories: categories.map(c => ({ category: c.category, count: c._count.id })),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/shop/items/:id - 获取商品详情
router.get('/items/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await database_1.prisma.shopItem.findUnique({
            where: { id },
        });
        if (!item) {
            throw errors_1.createError.notFound('商品不存在');
        }
        res.json({ success: true, data: { item } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/shop/exchange - 兑换商品
router.post('/exchange', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const { itemId, quantity = 1 } = zod_1.z.object({
            itemId: zod_1.z.string(),
            quantity: zod_1.z.number().int().min(1).default(1),
        }).parse(req.body);
        // 获取商品信息
        const item = await database_1.prisma.shopItem.findUnique({ where: { id: itemId } });
        if (!item || item.status !== 'active') {
            throw errors_1.createError.notFound('商品不存在或已下架');
        }
        // 检查库存
        if (item.stock !== -1 && item.stock < quantity) {
            throw errors_1.createError.badRequest('库存不足');
        }
        const totalCost = item.price * quantity;
        // 获取用户积分
        const user = await database_1.prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user || user.points < totalCost) {
            throw errors_1.createError.badRequest('积分不足');
        }
        // 生成兑换码
        const code = `EX${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        // 事务处理
        const [exchange] = await database_1.prisma.$transaction([
            // 创建兑换记录
            database_1.prisma.exchangeRecord.create({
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
            database_1.prisma.user.update({
                where: { id: req.user.id },
                data: { points: { decrement: totalCost } },
            }),
            // 记录积分变动
            database_1.prisma.pointRecord.create({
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
                database_1.prisma.shopItem.update({
                    where: { id: itemId },
                    data: { stock: { decrement: quantity } },
                }),
            ] : []),
        ]);
        res.json({
            success: true,
            data: { exchange },
            message: '兑换成功！请凭兑换码到指定地点领取',
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/shop/my-exchanges - 我的兑换记录
router.get('/my-exchanges', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const exchanges = await database_1.prisma.exchangeRecord.findMany({
            where: { userId: req.user.id },
            include: { item: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: { exchanges } });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/shop/my-points - 我的积分信息
router.get('/my-points', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const user = await database_1.prisma.user.findUnique({
            where: { id: req.user.id },
            select: { points: true, totalPoints: true },
        });
        const records = await database_1.prisma.pointRecord.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
        res.json({
            success: true,
            data: {
                points: user?.points || 0,
                totalPoints: user?.totalPoints || 0,
                records,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// ========== 教师/管理端接口 ==========
// POST /api/shop/items - 创建商品（教师）
router.post('/items', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const data = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100),
            description: zod_1.z.string().optional(),
            imageUrl: zod_1.z.string().optional(),
            category: zod_1.z.enum(['SNACK', 'GIFT', 'PRIVILEGE']),
            price: zod_1.z.number().int().min(1),
            stock: zod_1.z.number().int().default(-1),
            isHot: zod_1.z.boolean().default(false),
            isNew: zod_1.z.boolean().default(false),
        }).parse(req.body);
        const item = await database_1.prisma.shopItem.create({ data });
        res.status(201).json({ success: true, data: { item } });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/shop/items/:id - 更新商品（教师）
router.put('/items/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = req.params;
        const data = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100).optional(),
            description: zod_1.z.string().optional(),
            imageUrl: zod_1.z.string().optional(),
            category: zod_1.z.enum(['SNACK', 'GIFT', 'PRIVILEGE']).optional(),
            price: zod_1.z.number().int().min(1).optional(),
            stock: zod_1.z.number().int().optional(),
            isHot: zod_1.z.boolean().optional(),
            isNew: zod_1.z.boolean().optional(),
            status: zod_1.z.enum(['active', 'inactive']).optional(),
            sortOrder: zod_1.z.number().int().optional(),
        }).parse(req.body);
        const item = await database_1.prisma.shopItem.update({ where: { id }, data });
        res.json({ success: true, data: { item } });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/shop/items/:id - 删除商品（教师）
router.delete('/items/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = req.params;
        await database_1.prisma.shopItem.delete({ where: { id } });
        res.json({ success: true, message: '删除成功' });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/shop/exchanges - 所有兑换记录（教师）
router.get('/exchanges', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { status } = req.query;
        const where = {};
        if (status)
            where.status = status;
        const exchanges = await database_1.prisma.exchangeRecord.findMany({
            where,
            include: {
                item: true,
                user: { select: { id: true, name: true, username: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json({ success: true, data: { exchanges } });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/shop/exchanges/:id/status - 更新兑换状态（教师）
router.put('/exchanges/:id/status', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = zod_1.z.object({
            status: zod_1.z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
        }).parse(req.body);
        const exchange = await database_1.prisma.exchangeRecord.update({
            where: { id },
            data: { status },
            include: { item: true, user: { select: { name: true } } },
        });
        res.json({ success: true, data: { exchange } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/shop/add-points - 给学生加积分（教师）
router.post('/add-points', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { userId, amount, description } = zod_1.z.object({
            userId: zod_1.z.string(),
            amount: zod_1.z.number().int().min(1),
            description: zod_1.z.string().default('教师奖励'),
        }).parse(req.body);
        await database_1.prisma.$transaction([
            database_1.prisma.user.update({
                where: { id: userId },
                data: {
                    points: { increment: amount },
                    totalPoints: { increment: amount },
                },
            }),
            database_1.prisma.pointRecord.create({
                data: {
                    userId,
                    amount,
                    type: 'EARN',
                    source: 'BONUS',
                    description,
                },
            }),
        ]);
        res.json({ success: true, message: `成功添加 ${amount} 积分` });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=shop.js.map