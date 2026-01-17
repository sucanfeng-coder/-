"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const errors_1 = require("@/utils/errors");
const logger_1 = require("@/utils/logger");
const errorHandler = (error, req, res, next) => {
    logger_1.logger.error('Error occurred:', {
        error: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    });
    // Handle custom AppError
    if (error instanceof errors_1.AppError) {
        return res.status(error.statusCode).json({
            success: false,
            code: error.code,
            message: error.message,
            details: error.details,
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
        });
    }
    // Handle Zod validation errors
    if (error instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            message: 'Input validation failed',
            details: error.errors.map(err => ({
                field: err.path.join('.'),
                message: err.message,
            })),
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
        });
    }
    // Handle Prisma errors
    if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2002':
                return res.status(409).json({
                    success: false,
                    code: 'DUPLICATE_ENTRY',
                    message: 'A record with this information already exists',
                    details: { field: error.meta?.target },
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                });
            case 'P2025':
                return res.status(404).json({
                    success: false,
                    code: 'RESOURCE_NOT_FOUND',
                    message: 'The requested resource was not found',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                });
            default:
                logger_1.logger.error('Prisma error:', error);
                break;
        }
    }
    // Handle JWT errors
    if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            code: 'AUTHENTICATION_ERROR',
            message: 'Invalid authentication token',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
        });
    }
    if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            code: 'TOKEN_EXPIRED',
            message: 'Authentication token has expired',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
        });
    }
    // Handle multer file upload errors
    if (error.name === 'MulterError') {
        let message = 'File upload error';
        let statusCode = 400;
        const multerError = error;
        switch (multerError.code) {
            case 'LIMIT_FILE_SIZE':
                message = 'File size too large';
                break;
            case 'LIMIT_FILE_COUNT':
                message = 'Too many files';
                break;
            case 'LIMIT_UNEXPECTED_FILE':
                message = 'Unexpected file field';
                break;
        }
        return res.status(statusCode).json({
            success: false,
            code: 'FILE_UPLOAD_ERROR',
            message,
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
        });
    }
    // Default error response
    const statusCode = error.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : error.message;
    res.status(statusCode).json({
        success: false,
        code: 'INTERNAL_SERVER_ERROR',
        message,
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown',
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=error-handler.js.map