"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestSizeLimit = exports.helmetConfig = void 0;
exports.generateCsrfToken = generateCsrfToken;
exports.csrfProtection = csrfProtection;
exports.sanitizeInput = sanitizeInput;
exports.sqlInjectionProtection = sqlInjectionProtection;
exports.securityHeaders = securityHeaders;
const helmet_1 = __importDefault(require("helmet"));
const errors_1 = require("../utils/errors");
/**
 * Helmet 安全头配置
 */
exports.helmetConfig = (0, helmet_1.default)({
    // Content Security Policy
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Next.js 需要
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"],
            fontSrc: ["'self'", 'data:'],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
    // HTTP Strict Transport Security
    hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
    },
    // X-Frame-Options
    frameguard: {
        action: 'deny',
    },
    // X-Content-Type-Options
    noSniff: true,
    // X-XSS-Protection
    xssFilter: true,
    // Referrer-Policy
    referrerPolicy: {
        policy: 'strict-origin-when-cross-origin',
    },
});
/**
 * CSRF 令牌生成
 * 简化版本，生产环境建议使用 csurf 包
 */
function generateCsrfToken() {
    return require('crypto').randomBytes(32).toString('hex');
}
/**
 * CSRF 保护中间件
 * 验证请求中的 CSRF 令牌
 */
function csrfProtection(req, res, next) {
    // 跳过 GET, HEAD, OPTIONS 请求
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }
    // 跳过 API 认证请求（使用 JWT）
    if (req.path.startsWith('/api/auth')) {
        return next();
    }
    const token = req.headers['x-csrf-token'] || req.body._csrf;
    if (!token) {
        return next(new errors_1.AppError('CSRF token missing', 403, 'CSRF_ERROR'));
    }
    // TODO: 验证令牌有效性
    // 这里需要实现令牌存储和验证逻辑
    // 可以使用 session 或 cookie 存储
    next();
}
/**
 * XSS 防护：清理用户输入
 */
function sanitizeInput(req, res, next) {
    // 清理 body 中的 HTML 标签
    if (req.body) {
        req.body = sanitizeObject(req.body);
    }
    // 清理 query 参数
    if (req.query) {
        req.query = sanitizeObject(req.query);
    }
    next();
}
/**
 * 递归清理对象中的 HTML 标签
 */
function sanitizeObject(obj) {
    if (typeof obj === 'string') {
        // 移除潜在的 XSS 攻击代码
        return obj
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
            .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '') // 移除事件处理器
            .trim();
    }
    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeObject(item));
    }
    if (obj !== null && typeof obj === 'object') {
        const sanitized = {};
        for (const key in obj) {
            sanitized[key] = sanitizeObject(obj[key]);
        }
        return sanitized;
    }
    return obj;
}
/**
 * SQL 注入防护提示
 * 注意：主要防护应该通过 Prisma ORM 的参数化查询实现
 */
function sqlInjectionProtection(req, res, next) {
    // Prisma 已经提供了参数化查询，这里只是额外的检查
    const suspiciousPatterns = [
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
        /(--|;|\/\*|\*\/|xp_|sp_)/gi,
    ];
    const checkValue = (value) => {
        if (typeof value === 'string') {
            return suspiciousPatterns.some(pattern => pattern.test(value));
        }
        if (Array.isArray(value)) {
            return value.some(item => checkValue(item));
        }
        if (value !== null && typeof value === 'object') {
            return Object.values(value).some(v => checkValue(v));
        }
        return false;
    };
    // 检查 query 参数
    if (req.query && checkValue(req.query)) {
        return next(new errors_1.AppError('Suspicious input detected', 400, 'INVALID_INPUT'));
    }
    // 检查 body
    if (req.body && checkValue(req.body)) {
        return next(new errors_1.AppError('Suspicious input detected', 400, 'INVALID_INPUT'));
    }
    next();
}
/**
 * 请求大小限制
 */
exports.requestSizeLimit = '10mb'; // 用于 express.json() 和 express.urlencoded()
/**
 * 安全响应头
 */
function securityHeaders(req, res, next) {
    // 移除暴露服务器信息的头
    res.removeHeader('X-Powered-By');
    // 添加自定义安全头
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
}
//# sourceMappingURL=security.js.map