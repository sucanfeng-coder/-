/**
 * Neo4j 降级中间件
 * 当 Neo4j 连接失败时提供降级方案
 */
import { Request, Response, NextFunction } from 'express';
/**
 * Neo4j 降级中间件
 * 在 Neo4j 不可用时返回降级响应
 */
export declare function neo4jFallbackMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
/**
 * Neo4j 错误处理中间件
 */
export declare function neo4jErrorHandler(error: Error, req: Request, res: Response, next: NextFunction): void;
/**
 * 获取 Neo4j 健康状态
 */
export declare function getNeo4jHealthStatus(): {
    healthy: boolean;
    lastCheck: Date | null;
};
/**
 * 重置 Neo4j 健康状态（用于测试）
 */
export declare function resetNeo4jHealthStatus(): void;
//# sourceMappingURL=neo4j-fallback.d.ts.map