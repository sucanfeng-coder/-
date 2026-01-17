"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackendService = exports.apiGatewayMiddleware = void 0;
exports.getServiceForRoute = getServiceForRoute;
const logger_1 = require("@/utils/logger");
/**
 * API Gateway middleware for routing and logging
 */
const apiGatewayMiddleware = (req, res, next) => {
    const startTime = Date.now();
    // Log incoming request
    logger_1.logger.info('Incoming request', {
        method: req.method,
        path: req.path,
        query: req.query,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        requestId: res.locals.requestId,
    });
    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        logger_1.logger.info('Request completed', {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            requestId: res.locals.requestId,
        });
    });
    next();
};
exports.apiGatewayMiddleware = apiGatewayMiddleware;
/**
 * Service routing helper
 * Maps request paths to backend services
 */
var BackendService;
(function (BackendService) {
    BackendService["KNOWLEDGE_GRAPH"] = "knowledge-graph";
    BackendService["AI_AGENT"] = "ai-agent";
    BackendService["STUDENT_ANALYTICS"] = "student-analytics";
    BackendService["COURSE_RESOURCE"] = "course-resource";
})(BackendService || (exports.BackendService = BackendService = {}));
function getServiceForRoute(path) {
    if (path.startsWith('/api/knowledge-graph') || path.startsWith('/api/course-learning/structure')) {
        return BackendService.KNOWLEDGE_GRAPH;
    }
    if (path.startsWith('/api/ai-coach') || path.startsWith('/api/ai')) {
        return BackendService.AI_AGENT;
    }
    if (path.startsWith('/api/gamified-learning') ||
        path.startsWith('/api/growth-portfolio') ||
        path.startsWith('/api/teaching-cockpit')) {
        return BackendService.STUDENT_ANALYTICS;
    }
    if (path.startsWith('/api/course-learning') || path.startsWith('/api/resources')) {
        return BackendService.COURSE_RESOURCE;
    }
    return BackendService.STUDENT_ANALYTICS; // default
}
//# sourceMappingURL=api-gateway.js.map