"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sensitiveOperationRateLimit = exports.uploadRateLimit = exports.loginRateLimit = exports.apiRateLimit = exports.globalRateLimit = void 0;
exports.createRateLimit = createRateLimit;
exports.ipBlacklist = ipBlacklist;
exports.addToBlacklist = addToBlacklist;
exports.removeFromBlacklist = removeFromBlacklist;
exports.getBlacklist = getBlacklist;
const errors_1 = require("../utils/errors");
const store = {};
/**
 * 清理过期的速率限制记录
 */
setInterval(() => {
    const now = Date.now();
    Object.keys(store).forEach(key => {
        if (store[key].resetTime < now) {
            delete store[key];
        }
    });
}, 60000); // 每分钟清理一次
/**
 * 创建速率限制中间件
 */
function createRateLimit(config) {
    const { windowMs, max, message = 'Too many requests, please try again later', skipSuccessfulRequests = false, skipFailedRequests = false, keyGenerator = (req) => req.ip || 'unknown' } = config;
    return (req, res, next) => {
        const key = keyGenerator(req);
        const now = Date.now();
        // 初始化或重置计数器
        if (!store[key] || store[key].resetTime < now) {
            store[key] = {
                count: 0,
                resetTime: now + windowMs
            };
        }
        // 增加计数
        store[key].count++;
        // 设置响应头
        res.setHeader('X-RateLimit-Limit', max.toString());
        res.setHeader('X-RateLimit-Remaining', Math.max(0, max - store[key].count).toString());
        res.setHeader('X-RateLimit-Reset', new Date(store[key].resetTime).toISOString());
        // 检查是否超过限制
        if (store[key].count > max) {
            const retryAfter = Math.ceil((store[key].resetTime - now) / 1000);
            res.setHeader('Retry-After', retryAfter.toString());
            return next(new errors_1.AppError(message, 429, 'RATE_LIMIT_EXCEEDED'));
        }
        // 如果需要，在响应后调整计数
        if (skipSuccessfulRequests || skipFailedRequests) {
            const originalSend = res.send;
            res.send = function (data) {
                const statusCode = res.statusCode;
                if ((skipSuccessfulRequests && statusCode < 400) ||
                    (skipFailedRequests && statusCode >= 400)) {
                    store[key].count--;
                }
                return originalSend.call(this, data);
            };
        }
        next();
    };
}
/**
 * 全局速率限制：100 请求 / 15分钟
 */
exports.globalRateLimit = createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests from this IP, please try again later'
});
/**
 * API 速率限制：50 请求 / 15分钟
 */
exports.apiRateLimit = createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50,
    message: 'Too many API requests, please try again later'
});
/**
 * 登录速率限制：5 请求 / 15分钟
 */
exports.loginRateLimit = createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: 'Too many login attempts, please try again later',
    skipSuccessfulRequests: true, // 成功登录不计入限制
    keyGenerator: (req) => {
        // 使用 IP + username 作为键
        const username = req.body?.username || 'unknown';
        return `${req.ip}-${username}`;
    }
});
/**
 * 文件上传速率限制：10 请求 / 小时
 */
exports.uploadRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: 'Too many file uploads, please try again later'
});
/**
 * 敏感操作速率限制：3 请求 / 小时
 */
exports.sensitiveOperationRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,
    message: 'Too many sensitive operations, please try again later'
});
/**
 * IP 黑名单
 */
const blacklistedIPs = new Set([
// 添加需要屏蔽的 IP
]);
/**
 * IP 黑名单中间件
 */
function ipBlacklist(req, res, next) {
    const ip = req.ip || 'unknown';
    if (blacklistedIPs.has(ip)) {
        return next(new errors_1.AppError('Access denied', 403, 'IP_BLACKLISTED'));
    }
    next();
}
/**
 * 添加 IP 到黑名单
 */
function addToBlacklist(ip) {
    blacklistedIPs.add(ip);
}
/**
 * 从黑名单移除 IP
 */
function removeFromBlacklist(ip) {
    blacklistedIPs.delete(ip);
}
/**
 * 获取黑名单
 */
function getBlacklist() {
    return Array.from(blacklistedIPs);
}
//# sourceMappingURL=rate-limit.js.map