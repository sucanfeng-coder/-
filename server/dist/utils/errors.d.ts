export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: any;
    constructor(message: string, statusCode?: number, code?: string, details?: any);
}
export declare const createError: {
    badRequest: (message: string, details?: any) => AppError;
    unauthorized: (message?: string) => AppError;
    forbidden: (message?: string) => AppError;
    notFound: (message?: string) => AppError;
    conflict: (message: string, details?: any) => AppError;
    validation: (message: string, details?: any) => AppError;
    internal: (message?: string) => AppError;
    external: (message: string, details?: any) => AppError;
};
//# sourceMappingURL=errors.d.ts.map