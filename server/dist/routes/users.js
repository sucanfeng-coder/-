"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const router = (0, express_1.Router)();
// GET /api/users/profile - 获取用户档案（包含学习数据）
router.get('/profile', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const user = await database_1.prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true, username: true, email: true, name: true, role: true, avatarUrl: true, createdAt: true,
                points: true, totalPoints: true,
                testRecords: { orderBy: { completedAt: 'desc' }, take: 20 },
                motionAnalyses: { orderBy: { createdAt: 'desc' }, take: 20 },
                learningProgress: { orderBy: { updatedAt: 'desc' }, take: 10, include: { lesson: true } },
            },
        });
        if (!user)
            throw errors_1.createError.notFound('User not found');
        // 计算统计数据
        const testRecords = user.testRecords || [];
        const motionAnalyses = user.motionAnalyses || [];
        const learningProgress = user.learningProgress || [];
        const avgKnowledgeScore = testRecords.length > 0
            ? Math.round(testRecords.reduce((sum, t) => sum + t.score, 0) / testRecords.length)
            : 0;
        const avgTechnicalLevel = motionAnalyses.length > 0
            ? Math.round(motionAnalyses.reduce((sum, a) => sum + a.technicalLevel, 0) / motionAnalyses.length * 10) / 10
            : 0;
        const completedLessons = learningProgress.filter(p => {
            try {
                const steps = JSON.parse(p.completedSteps || '[]');
                return steps.length >= 6;
            }
            catch {
                return false;
            }
        }).length;
        // 生成周进度数据
        const weeklyProgress = testRecords.slice(0, 5).map((t, i) => ({
            week: `第${4 + i}周`,
            knowledge: t.score,
            skill: motionAnalyses[i]?.technicalLevel || 0,
        })).reverse();
        // 生成技能历史
        const skillHistory = motionAnalyses.slice(0, 5).map((a, i) => ({
            week: `第${4 + i}周`,
            level: a.technicalLevel,
            technique: '正手高远球',
        })).reverse();
        res.json({
            success: true,
            data: {
                user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role, avatarUrl: user.avatarUrl },
                profile: {
                    avgKnowledgeScore,
                    avgTechnicalLevel,
                    completedLessons,
                    participationRate: learningProgress.length > 0 ? Math.min(100, learningProgress.length * 20) : 0,
                    points: user.points || 0,
                    totalPoints: user.totalPoints || 0,
                    testRecords,
                    motionAnalyses,
                    weeklyProgress,
                    skillHistory,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/users/profile
router.put('/profile', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const updateSchema = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100).optional(),
            email: zod_1.z.string().email().optional(),
            avatarUrl: zod_1.z.string().url().optional(),
        });
        const updateData = updateSchema.parse(req.body);
        const user = await database_1.prisma.user.update({
            where: { id: req.user.id },
            data: updateData,
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                role: true,
                avatarUrl: true,
                updatedAt: true,
            },
        });
        res.json({
            success: true,
            data: { user },
            message: 'Profile updated successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=users.js.map