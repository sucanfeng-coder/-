/**
 * 向后兼容性中间件
 *
 * 功能：将旧 API 端点映射到新的模块化 API 端点
 * 用途：确保旧版客户端在迁移期间仍能正常工作
 *
 * @author 开发者 D
 * @since 2026-01-16
 */
import { Request, Response, NextFunction } from 'express';
/**
 * API 映射配置接口
 */
interface ApiMapping {
    oldPattern: string;
    newPattern: string;
    logUsage?: boolean;
}
/**
 * 向后兼容性中间件
 *
 * 拦截旧 API 请求，透明地将其重定向到新的模块化 API 端点
 * 同时添加废弃警告响应头，提醒客户端更新
 */
export declare function backwardCompatibilityMiddleware(req: Request, res: Response, next: NextFunction): void;
/**
 * 获取所有 API 映射（用于文档生成或调试）
 */
export declare function getApiMappings(): ApiMapping[];
/**
 * 添加自定义 API 映射（用于扩展或测试）
 */
export declare function addApiMapping(mapping: ApiMapping): void;
export default backwardCompatibilityMiddleware;
//# sourceMappingURL=backward-compatibility.d.ts.map