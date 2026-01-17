import { Response } from 'express';
/**
 * Standard API response wrapper
 */
export interface APIResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    meta?: {
        timestamp: string;
        requestId?: string;
        pagination?: {
            page: number;
            pageSize: number;
            total: number;
            totalPages: number;
        };
    };
}
/**
 * Send successful response
 */
export declare function sendSuccess<T>(res: Response, data: T, statusCode?: number, meta?: APIResponse['meta']): Response;
/**
 * Send error response
 */
export declare function sendError(res: Response, code: string, message: string, statusCode?: number, details?: any): Response;
/**
 * Send paginated response
 */
export declare function sendPaginated<T>(res: Response, data: T[], page: number, pageSize: number, total: number): Response;
//# sourceMappingURL=api-response.d.ts.map