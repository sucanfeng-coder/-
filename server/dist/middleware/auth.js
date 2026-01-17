"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireStudent = exports.requireTeacher = exports.requireRole = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errors_1 = require("@/utils/errors");
const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new errors_1.AppError('Authentication token required', 401, 'AUTHENTICATION_ERROR');
        }
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        if (!process.env.JWT_SECRET) {
            throw new errors_1.AppError('JWT secret not configured', 500, 'INTERNAL_SERVER_ERROR');
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.user = {
            id: decoded.id,
            username: decoded.username,
            role: decoded.role,
            email: decoded.email,
        };
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            next(new errors_1.AppError('Invalid authentication token', 401, 'AUTHENTICATION_ERROR'));
        }
        else {
            next(error);
        }
    }
};
exports.authMiddleware = authMiddleware;
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
        }
        if (req.user.role !== role) {
            return next(new errors_1.AppError('Insufficient permissions', 403, 'AUTHORIZATION_ERROR'));
        }
        next();
    };
};
exports.requireRole = requireRole;
exports.requireTeacher = (0, exports.requireRole)('TEACHER');
exports.requireStudent = (0, exports.requireRole)('STUDENT');
//# sourceMappingURL=auth.js.map