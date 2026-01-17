"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const router = (0, express_1.Router)();
// POST /api/assessments/pretest
router.post('/pretest', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const submitSchema = zod_1.z.object({
            lessonId: zod_1.z.string(),
            answers: zod_1.z.array(zod_1.z.object({
                questionId: zod_1.z.string(),
                answer: zod_1.z.union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())]),
                isCorrect: zod_1.z.boolean().optional(),
            })),
            score: zod_1.z.number().optional(),
        });
        const { lessonId, answers, score: providedScore } = submitSchema.parse(req.body);
        // Calculate score
        const score = providedScore ?? Math.round(answers.filter(a => a.isCorrect).length / Math.max(answers.length, 1) * 100);
        const testRecord = await database_1.prisma.testRecord.create({
            data: {
                userId: req.user.id,
                lessonId,
                testType: 'PRETEST',
                answers: JSON.stringify(answers),
                score,
            },
        });
        res.json({
            success: true,
            data: { testRecord },
            message: 'Pretest submitted successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/assessments/posttest
router.post('/posttest', async (req, res, next) => {
    try {
        if (!req.user) {
            throw errors_1.createError.unauthorized();
        }
        const submitSchema = zod_1.z.object({
            lessonId: zod_1.z.string(),
            answers: zod_1.z.array(zod_1.z.object({
                questionId: zod_1.z.string(),
                answer: zod_1.z.union([zod_1.z.string(), zod_1.z.array(zod_1.z.string())]),
                isCorrect: zod_1.z.boolean().optional(),
            })),
            score: zod_1.z.number().optional(),
        });
        const { lessonId, answers, score: providedScore } = submitSchema.parse(req.body);
        // Calculate score
        const score = providedScore ?? Math.round(answers.filter(a => a.isCorrect).length / Math.max(answers.length, 1) * 100);
        const testRecord = await database_1.prisma.testRecord.create({
            data: {
                userId: req.user.id,
                lessonId,
                testType: 'POSTTEST',
                answers: JSON.stringify(answers),
                score,
            },
        });
        res.json({
            success: true,
            data: { testRecord },
            message: 'Posttest submitted successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/assessments/summary/:lessonId
router.get('/summary/:lessonId', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { lessonId } = zod_1.z.object({ lessonId: zod_1.z.string() }).parse(req.params);
        const userId = req.user.id;
        // Get pretest and posttest records
        const [pretest, posttest] = await Promise.all([
            database_1.prisma.testRecord.findFirst({
                where: { userId, lessonId, testType: 'PRETEST' },
                orderBy: { completedAt: 'desc' },
            }),
            database_1.prisma.testRecord.findFirst({
                where: { userId, lessonId, testType: 'POSTTEST' },
                orderBy: { completedAt: 'desc' },
            }),
        ]);
        // Get motion analysis for skill level
        const motionAnalysis = await database_1.prisma.motionAnalysis.findFirst({
            where: { userId, lessonId },
            orderBy: { createdAt: 'desc' },
        });
        // Get learning progress for participation
        const progress = await database_1.prisma.learningProgress.findUnique({
            where: {
                userId_lessonId: { userId, lessonId },
            },
        });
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
        };
        res.json({
            success: true,
            data: { summary },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=assessments.js.map