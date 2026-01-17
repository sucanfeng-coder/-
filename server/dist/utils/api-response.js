"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.sendPaginated = sendPaginated;
/**
 * Send successful response
 */
function sendSuccess(res, data, statusCode = 200, meta) {
    const response = {
        success: true,
        data,
        meta: {
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId,
            ...meta,
        },
    };
    return res.status(statusCode).json(response);
}
/**
 * Send error response
 */
function sendError(res, code, message, statusCode = 400, details) {
    const response = {
        success: false,
        error: {
            code,
            message,
            details,
        },
        meta: {
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId,
        },
    };
    return res.status(statusCode).json(response);
}
/**
 * Send paginated response
 */
function sendPaginated(res, data, page, pageSize, total) {
    return sendSuccess(res, data, 200, {
        timestamp: new Date().toISOString(),
        requestId: res.locals.requestId,
        pagination: {
            page,
            pageSize,
            total,
            totalPages: Math.ceil(total / pageSize),
        },
    });
}
//# sourceMappingURL=api-response.js.map