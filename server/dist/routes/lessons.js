"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// GET /api/learning/progress - 获取当前用户所有学习进度
router.get('/progress', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const progress = await database_1.prisma.learningProgress.findMany({
            where: { userId: req.user.id },
            select: {
                lessonId: true,
                currentStep: true,
                completedSteps: true,
            },
        });
        res.json({ success: true, data: { progress } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/lessons - 创建课时
router.post('/', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const data = zod_1.z.object({
            courseId: zod_1.z.string().cuid(),
            weekNumber: zod_1.z.number().min(1).max(20),
            title: zod_1.z.string().min(1).max(200),
            technique: zod_1.z.string().min(1).max(100),
            objectives: zod_1.z.string().optional(),
            videoUrl: zod_1.z.string().url().optional().or(zod_1.z.literal('')),
            content: zod_1.z.string().optional(),
        }).parse(req.body);
        const lesson = await database_1.prisma.lesson.create({
            data: {
                courseId: data.courseId,
                weekNumber: data.weekNumber,
                title: data.title,
                technique: data.technique,
                objectives: data.objectives ? JSON.stringify({ text: data.objectives }) : undefined,
                videoUrl: data.videoUrl || undefined,
            },
        });
        res.status(201).json({ success: true, data: { lesson } });
    }
    catch (error) {
        next(error);
    }
});
// PUT /api/lessons/:id - 更新课时
router.put('/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string() }).parse(req.params);
        const data = zod_1.z.object({
            weekNumber: zod_1.z.number().min(1).max(20).optional(),
            title: zod_1.z.string().min(1).max(200).optional(),
            technique: zod_1.z.string().min(1).max(100).optional(),
            objectives: zod_1.z.string().optional(),
            videoUrl: zod_1.z.string().url().optional().or(zod_1.z.literal('')),
            content: zod_1.z.string().optional(),
        }).parse(req.body);
        const lesson = await database_1.prisma.lesson.update({
            where: { id },
            data: {
                weekNumber: data.weekNumber,
                title: data.title,
                technique: data.technique,
                objectives: data.objectives ? JSON.stringify({ text: data.objectives }) : undefined,
                videoUrl: data.videoUrl || undefined,
            },
        });
        res.json({ success: true, data: { lesson } });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/lessons/:id - 删除课时
router.delete('/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({ id: zod_1.z.string() }).parse(req.params);
        // 删除相关的学习进度
        await database_1.prisma.learningProgress.deleteMany({ where: { lessonId: id } });
        // 删除学习目标
        await database_1.prisma.learningObjective.deleteMany({ where: { lessonId: id } });
        // 删除课时
        await database_1.prisma.lesson.delete({ where: { id } });
        res.json({ success: true, message: 'Lesson deleted successfully' });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/lessons/:id
router.get('/:id', async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({
            id: zod_1.z.string(),
        }).parse(req.params);
        const lesson = await database_1.prisma.lesson.findUnique({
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
        });
        if (!lesson) {
            throw errors_1.createError.notFound('Lesson not found');
        }
        res.json({
            success: true,
            data: { lesson },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/lessons/:id/progress
router.post('/:id/progress', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const { id } = zod_1.z.object({
            id: zod_1.z.string(),
        }).parse(req.params);
        const progressSchema = zod_1.z.object({
            currentStep: zod_1.z.enum(['INTRODUCTION', 'OBJECTIVES', 'PRETEST', 'PRACTICE', 'POSTTEST', 'SUMMARY']),
            stepData: zod_1.z.string().optional(),
            completedSteps: zod_1.z.string().optional(),
        });
        const { currentStep, stepData, completedSteps } = progressSchema.parse(req.body);
        // Verify lesson exists
        const lesson = await database_1.prisma.lesson.findUnique({
            where: { id },
        });
        if (!lesson) {
            throw errors_1.createError.notFound('Lesson not found');
        }
        // Update or create progress
        const progress = await database_1.prisma.learningProgress.upsert({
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
        });
        res.json({
            success: true,
            data: { progress },
            message: 'Progress updated successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/lessons/:id/progress
router.get('/:id/progress', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const { id } = zod_1.z.object({
            id: zod_1.z.string(),
        }).parse(req.params);
        const progress = await database_1.prisma.learningProgress.findUnique({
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
        });
        res.json({
            success: true,
            data: { progress },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=lessons.js.map