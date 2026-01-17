import { Request, Response, NextFunction } from 'express';
/**
 * 速率限制配置
 */
export interface RateLimitConfig {
    windowMs: number;
    max: number;
    message?: string;
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
    keyGenerator?: (req: Request) => string;
}
/**
 * 创建速率限制中间件
 */
export declare function createRateLimit(config: RateLimitConfig): (req: Request, res: Response, next: NextFunction) => void;
/**
 * 全局速率限制：100 请求 / 15分钟
 */
export declare const globalRateLimit: (req: Request, res: Response, next: NextFunction) => void;
/**
 * API 速率限制：50 请求 / 15分钟
 */
export declare const apiRateLimit: (req: Request, res: Response, next: NextFunction) => void;
/**
 * 登录速率限制：5 请求 / 15分钟
 */
export declare const loginRateLimit: (req: Request, res: Response, next: NextFunction) => void;
/**
 * 文件上传速率限制：10 请求 / 小时
 */
export declare const uploadRateLimit: (req: Request, res: Response, next: NextFunction) => void;
/**
 * 敏感操作速率限制：3 请求 / 小时
 */
export declare const sensitiveOperationRateLimit: (req: Request, res: Response, next: NextFunction) => void;
/**
 * IP 黑名单中间件
 */
export declare function ipBlacklist(req: Request, res: Response, next: NextFunction): void;
/**
 * 添加 IP 到黑名单
 */
export declare function addToBlacklist(ip: string): void;
/**
 * 从黑名单移除 IP
 */
export declare function removeFromBlacklist(ip: string): void;
/**
 * 获取黑名单
 */
export declare function getBlacklist(): string[];
//# sourceMappingURL=rate-limit.d.ts.map