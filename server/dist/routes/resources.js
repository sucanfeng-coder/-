"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// GET /api/resources/questions
router.get('/questions', async (req, res, next) => {
    try {
        const questions = await database_1.prisma.question.findMany({ orderBy: { createdAt: 'desc' } });
        res.json({ success: true, data: { questions } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/resources/questions
router.post('/questions', auth_1.requireTeacher, async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const data = zod_1.z.object({
            content: zod_1.z.string().min(1),
            technique: zod_1.z.string().min(1),
            questionType: zod_1.z.string(),
            options: zod_1.z.string().optional(),
            correctAnswer: zod_1.z.string().optional(),
            difficultyLevel: zod_1.z.number().int().min(1).max(5).default(1),
        }).parse(req.body);
        const question = await database_1.prisma.question.create({
            data: { ...data, createdBy: req.user.id },
        });
        res.status(201).json({ success: true, data: { question } });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/resources/questions/:id
router.delete('/questions/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = req.params;
        await database_1.prisma.question.delete({ where: { id } });
        res.json({ success: true, message: 'Question deleted' });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/resources/exercises
router.get('/exercises', async (req, res, next) => {
    try {
        const exercises = await database_1.prisma.exercise.findMany({ orderBy: { createdAt: 'desc' } });
        res.json({ success: true, data: { exercises } });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/resources/exercises
router.post('/exercises', auth_1.requireTeacher, async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const data = zod_1.z.object({
            name: zod_1.z.string().min(1),
            technique: zod_1.z.string().min(1),
            description: zod_1.z.string().min(1),
            difficultyLevel: zod_1.z.number().int().min(1).max(5).default(1),
            targetStage: zod_1.z.string(),
            setsReps: zod_1.z.string(),
            keyPoints: zod_1.z.string(),
        }).parse(req.body);
        const exercise = await database_1.prisma.exercise.create({
            data: { ...data, createdBy: req.user.id },
        });
        res.status(201).json({ success: true, data: { exercise } });
    }
    catch (error) {
        next(error);
    }
});
// DELETE /api/resources/exercises/:id
router.delete('/exercises/:id', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { id } = req.params;
        await database_1.prisma.exercise.delete({ where: { id } });
        res.json({ success: true, message: 'Exercise deleted' });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=resources.js.map