"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.neo4jFallbackMiddleware = neo4jFallbackMiddleware;
exports.neo4jErrorHandler = neo4jErrorHandler;
exports.getNeo4jHealthStatus = getNeo4jHealthStatus;
exports.resetNeo4jHealthStatus = resetNeo4jHealthStatus;
const neo4j_1 = require("../utils/neo4j");
// Neo4j 健康状态缓存
let neo4jHealthy = true;
let lastHealthCheck = 0;
const HEALTH_CHECK_INTERVAL = 30000; // 30秒
/**
 * 检查 Neo4j 健康状态
 */
async function checkNeo4jHealth() {
    const now = Date.now();
    // 使用缓存的健康状态
    if (now - lastHealthCheck < HEALTH_CHECK_INTERVAL) {
        return neo4jHealthy;
    }
    try {
        neo4jHealthy = await (0, neo4j_1.healthCheck)();
        lastHealthCheck = now;
    }
    catch (error) {
        console.error('[Neo4j Fallback] Health check failed:', error);
        neo4jHealthy = false;
        lastHealthCheck = now;
    }
    return neo4jHealthy;
}
/**
 * Neo4j 降级中间件
 * 在 Neo4j 不可用时返回降级响应
 */
async function neo4jFallbackMiddleware(req, res, next) {
    const isHealthy = await checkNeo4jHealth();
    if (!isHealthy) {
        // 对于 GET 请求，返回空数据
        if (req.method === 'GET') {
            res.json({
                success: true,
                data: null,
                fallback: true,
                message: '知识图谱服务暂时不可用，请稍后重试'
            });
            return;
        }
        // 对于写入请求，返回错误
        res.status(503).json({
            success: false,
            error: '知识图谱服务暂时不可用',
            fallback: true
        });
        return;
    }
    next();
}
/**
 * Neo4j 错误处理中间件
 */
function neo4jErrorHandler(error, req, res, next) {
    // 检查是否是 Neo4j 相关错误
    const isNeo4jError = error.message.includes('Neo4j') ||
        error.message.includes('neo4j') ||
        error.message.includes('ServiceUnavailable') ||
        error.message.includes('ConnectionError');
    if (isNeo4jError) {
        console.error('[Neo4j Error]', error.message);
        // 标记 Neo4j 为不健康
        neo4jHealthy = false;
        lastHealthCheck = Date.now();
        res.status(503).json({
            success: false,
            error: '知识图谱服务暂时不可用',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
        return;
    }
    next(error);
}
/**
 * 获取 Neo4j 健康状态
 */
function getNeo4jHealthStatus() {
    return {
        healthy: neo4jHealthy,
        lastCheck: lastHealthCheck > 0 ? new Date(lastHealthCheck) : null
    };
}
/**
 * 重置 Neo4j 健康状态（用于测试）
 */
function resetNeo4jHealthStatus() {
    neo4jHealthy = true;
    lastHealthCheck = 0;
}
//# sourceMappingURL=neo4j-fallback.js.map