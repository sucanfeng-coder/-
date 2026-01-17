import { Request, Response, NextFunction } from 'express';
/**
 * Helmet 安全头配置
 */
export declare const helmetConfig: (req: import("http").IncomingMessage, res: import("http").ServerResponse, next: (err?: unknown) => void) => void;
/**
 * CSRF 令牌生成
 * 简化版本，生产环境建议使用 csurf 包
 */
export declare function generateCsrfToken(): string;
/**
 * CSRF 保护中间件
 * 验证请求中的 CSRF 令牌
 */
export declare function csrfProtection(req: Request, res: Response, next: NextFunction): void;
/**
 * XSS 防护：清理用户输入
 */
export declare function sanitizeInput(req: Request, res: Response, next: NextFunction): void;
/**
 * SQL 注入防护提示
 * 注意：主要防护应该通过 Prisma ORM 的参数化查询实现
 */
export declare function sqlInjectionProtection(req: Request, res: Response, next: NextFunction): void;
/**
 * 请求大小限制
 */
export declare const requestSizeLimit = "10mb";
/**
 * 安全响应头
 */
export declare function securityHeaders(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=security.d.ts.map