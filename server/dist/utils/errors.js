"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createError = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, statusCode = 500, code = 'INTERNAL_SERVER_ERROR', details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.name = 'AppError';
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
exports.createError = {
    badRequest: (message, details) => new AppError(message, 400, 'BAD_REQUEST', details),
    unauthorized: (message = 'Authentication required') => new AppError(message, 401, 'AUTHENTICATION_ERROR'),
    forbidden: (message = 'Insufficient permissions') => new AppError(message, 403, 'AUTHORIZATION_ERROR'),
    notFound: (message = 'Resource not found') => new AppError(message, 404, 'RESOURCE_NOT_FOUND'),
    conflict: (message, details) => new AppError(message, 409, 'CONFLICT', details),
    validation: (message, details) => new AppError(message, 422, 'VALIDATION_ERROR', details),
    internal: (message = 'Internal server error') => new AppError(message, 500, 'INTERNAL_SERVER_ERROR'),
    external: (message, details) => new AppError(message, 502, 'EXTERNAL_SERVICE_ERROR', details),
};
//# sourceMappingURL=errors.js.map