"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const logger_1 = require("@/utils/logger");
const router = (0, express_1.Router)();
// Validation schemas
const loginSchema = zod_1.z.object({
    username: zod_1.z.string().min(3).max(50),
    password: zod_1.z.string().min(6),
});
const registerSchema = zod_1.z.object({
    username: zod_1.z.string().min(3).max(50),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    name: zod_1.z.string().min(1).max(100),
    role: zod_1.z.enum(['STUDENT', 'TEACHER']),
});
// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = loginSchema.parse(req.body);
        // Find user
        const user = await database_1.prisma.user.findUnique({
            where: { username },
            select: {
                id: true,
                username: true,
                email: true,
                passwordHash: true,
                role: true,
                name: true,
                avatarUrl: true,
            },
        });
        if (!user) {
            throw errors_1.createError.unauthorized('Invalid username or password');
        }
        // Verify password
        const isValidPassword = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isValidPassword) {
            throw errors_1.createError.unauthorized('Invalid username or password');
        }
        // Generate JWT token
        if (!process.env.JWT_SECRET) {
            throw errors_1.createError.internal('JWT secret not configured');
        }
        const token = jsonwebtoken_1.default.sign({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        }, process.env.JWT_SECRET, { expiresIn: '24h' });
        const refreshToken = jsonwebtoken_1.default.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        logger_1.logger.info('User logged in:', { userId: user.id, username: user.username });
        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    avatar: user.avatarUrl,
                },
                token,
                refreshToken,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const { username, email, password, name, role } = registerSchema.parse(req.body);
        // Check if user already exists
        const existingUser = await database_1.prisma.user.findFirst({
            where: {
                OR: [
                    { username },
                    { email },
                ],
            },
        });
        if (existingUser) {
            throw errors_1.createError.conflict('Username or email already exists');
        }
        // Hash password
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        // Create user
        const user = await database_1.prisma.user.create({
            data: {
                username,
                email,
                passwordHash,
                name,
                role,
            },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                role: true,
                avatarUrl: true,
                createdAt: true,
            },
        });
        logger_1.logger.info('User registered:', { userId: user.id, username: user.username });
        res.status(201).json({
            success: true,
            data: { user },
            message: 'User registered successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = zod_1.z.object({
            refreshToken: zod_1.z.string(),
        }).parse(req.body);
        if (!process.env.JWT_SECRET) {
            throw errors_1.createError.internal('JWT secret not configured');
        }
        const decoded = jsonwebtoken_1.default.verify(refreshToken, process.env.JWT_SECRET);
        // Get user data
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                username: true,
                email: true,
                role: true,
            },
        });
        if (!user) {
            throw errors_1.createError.unauthorized('Invalid refresh token');
        }
        // Generate new tokens
        const newToken = jsonwebtoken_1.default.sign({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        }, process.env.JWT_SECRET, { expiresIn: '24h' });
        const newRefreshToken = jsonwebtoken_1.default.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({
            success: true,
            data: {
                token: newToken,
                refreshToken: newRefreshToken,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map