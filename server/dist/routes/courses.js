"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// GET /api/courses
router.get('/', async (req, res, next) => {
    try {
        const courses = await database_1.prisma.course.findMany({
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
        });
        res.json({
            success: true,
            data: { courses },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/courses/:id
router.get('/:id', async (req, res, next) => {
    try {
        const { id } = zod_1.z.object({
            id: zod_1.z.string().cuid(),
        }).parse(req.params);
        const course = await database_1.prisma.course.findUnique({
            where: { id },
            include: {
                lessons: {
                    include: {
                        learningObjectives: true,
                    },
                    orderBy: { weekNumber: 'asc' },
                },
            },
        });
        if (!course) {
            throw errors_1.createError.notFound('Course not found');
        }
        res.json({
            success: true,
            data: { course },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/courses (Teacher only)
router.post('/', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const createSchema = zod_1.z.object({
            name: zod_1.z.string().min(1).max(100),
            description: zod_1.z.string().optional(),
            totalWeeks: zod_1.z.number().int().min(1).max(52),
        });
        const { name, description, totalWeeks } = createSchema.parse(req.body);
        const course = await database_1.prisma.course.create({
            data: {
                name,
                description,
                totalWeeks,
            },
            include: {
                lessons: true,
            },
        });
        res.status(201).json({
            success: true,
            data: { course },
            message: 'Course created successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=courses.js.map