"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const error_handler_1 = require("@/middleware/error-handler");
const auth_1 = require("@/middleware/auth");
const api_gateway_1 = require("@/middleware/api-gateway");
const request_id_1 = require("@/middleware/request-id");
const logger_1 = require("@/utils/logger");
const database_1 = require("@/utils/database");
const redis_1 = require("@/utils/redis");
// Security middleware
const security_1 = require("@/middleware/security");
const rate_limit_1 = require("@/middleware/rate-limit");
// Backward compatibility middleware（向后兼容中间件）
const backward_compatibility_1 = require("@/middleware/backward-compatibility");
// Routes
const auth_2 = __importDefault(require("@/routes/auth"));
const users_1 = __importDefault(require("@/routes/users"));
const courses_1 = __importDefault(require("@/routes/courses"));
const lessons_1 = __importDefault(require("@/routes/lessons"));
const assessments_1 = __importDefault(require("@/routes/assessments"));
const ai_1 = __importDefault(require("@/routes/ai"));
const analytics_1 = __importDefault(require("@/routes/analytics"));
const classes_1 = __importDefault(require("@/routes/classes"));
const resources_1 = __importDefault(require("@/routes/resources"));
const upload_1 = __importDefault(require("@/routes/upload"));
const gamification_1 = __importDefault(require("@/routes/gamification"));
const videos_1 = __importDefault(require("@/routes/videos"));
const shop_1 = __importDefault(require("@/routes/shop"));
const knowledge_graph_1 = __importDefault(require("@/routes/knowledge-graph"));
const practice_1 = __importDefault(require("@/routes/practice"));
const batch_import_1 = __importDefault(require("@/routes/batch-import"));
const dashboard_1 = __importDefault(require("@/routes/dashboard"));
// New modular routes
const ai_coach_1 = __importDefault(require("@/routes/ai-coach"));
const gamified_learning_1 = __importDefault(require("@/routes/gamified-learning"));
const growth_portfolio_1 = __importDefault(require("@/routes/growth-portfolio"));
const course_learning_1 = __importDefault(require("@/routes/course-learning"));
const teaching_cockpit_1 = __importDefault(require("@/routes/teaching-cockpit"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware
app.use(security_1.helmetConfig); // 使用增强的 Helmet 配置
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)('combined', { stream: { write: (message) => logger_1.logger.info(message.trim()) } }));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Security middleware
app.use(security_1.securityHeaders); // 自定义安全头
app.use(rate_limit_1.ipBlacklist); // IP 黑名单
app.use(rate_limit_1.globalRateLimit); // 全局速率限制
app.use(security_1.sanitizeInput); // XSS 防护
app.use(security_1.sqlInjectionProtection); // SQL 注入防护
// API Gateway middleware
app.use(request_id_1.requestIdMiddleware);
app.use(api_gateway_1.apiGatewayMiddleware);
// Backward compatibility middleware（向后兼容中间件）
// 在路由之前处理，将旧 API 端点透明映射到新端点
app.use(backward_compatibility_1.backwardCompatibilityMiddleware);
// 静态文件服务 - 上传的文件（允许跨域访问）
app.use('/uploads', (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
}, express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
    });
});
// API Routes - Legacy (preserved for backward compatibility)
app.use('/api/auth', rate_limit_1.loginRateLimit, auth_2.default); // 登录速率限制
app.use('/api/users', auth_1.authMiddleware, rate_limit_1.apiRateLimit, users_1.default);
app.use('/api/courses', auth_1.authMiddleware, rate_limit_1.apiRateLimit, courses_1.default);
app.use('/api/lessons', auth_1.authMiddleware, rate_limit_1.apiRateLimit, lessons_1.default);
app.use('/api/learning', auth_1.authMiddleware, rate_limit_1.apiRateLimit, lessons_1.default); // 学习进度API
app.use('/api/assessments', auth_1.authMiddleware, rate_limit_1.apiRateLimit, assessments_1.default);
app.use('/api/ai', auth_1.authMiddleware, rate_limit_1.apiRateLimit, ai_1.default);
app.use('/api/analytics', auth_1.authMiddleware, rate_limit_1.apiRateLimit, analytics_1.default);
app.use('/api/classes', auth_1.authMiddleware, rate_limit_1.apiRateLimit, classes_1.default);
app.use('/api/resources', auth_1.authMiddleware, rate_limit_1.apiRateLimit, resources_1.default);
app.use('/api/upload', auth_1.authMiddleware, rate_limit_1.apiRateLimit, upload_1.default);
app.use('/api/gamification', auth_1.authMiddleware, rate_limit_1.apiRateLimit, gamification_1.default);
app.use('/api/videos', auth_1.authMiddleware, rate_limit_1.apiRateLimit, videos_1.default);
app.use('/api/shop', auth_1.authMiddleware, rate_limit_1.apiRateLimit, shop_1.default);
app.use('/api/knowledge-graph', rate_limit_1.apiRateLimit, knowledge_graph_1.default);
app.use('/api/practice', rate_limit_1.apiRateLimit, practice_1.default);
app.use('/api/batch-import', rate_limit_1.apiRateLimit, batch_import_1.default);
app.use('/api/dashboard', rate_limit_1.apiRateLimit, dashboard_1.default);
// New Modular API Routes (Architecture Optimization)
app.use('/api/ai-coach', rate_limit_1.apiRateLimit, ai_coach_1.default);
app.use('/api/gamified-learning', rate_limit_1.apiRateLimit, gamified_learning_1.default);
app.use('/api/growth-portfolio', rate_limit_1.apiRateLimit, growth_portfolio_1.default);
app.use('/api/course-learning', rate_limit_1.apiRateLimit, course_learning_1.default);
app.use('/api/teaching-cockpit', rate_limit_1.apiRateLimit, teaching_cockpit_1.default);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
    });
});
// Error handling middleware
app.use(error_handler_1.errorHandler);
// Start server
async function startServer() {
    try {
        // Connect to database
        await (0, database_1.connectDatabase)();
        logger_1.logger.info('Database connected successfully');
        // Try to connect to Redis (optional)
        try {
            await (0, redis_1.connectRedis)();
            logger_1.logger.info('Redis connected successfully');
        }
        catch (redisError) {
            logger_1.logger.warn('Redis connection failed, continuing without cache:', redisError?.message);
        }
        // Start HTTP server
        app.listen(PORT, () => {
            logger_1.logger.info(`Server running on port ${PORT}`);
            logger_1.logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
}
// Graceful shutdown
process.on('SIGTERM', () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
});
process.on('SIGINT', () => {
    logger_1.logger.info('SIGINT received, shutting down gracefully');
    process.exit(0);
});
startServer();
//# sourceMappingURL=index.js.map