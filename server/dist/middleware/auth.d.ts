import { Request, Response, NextFunction } from 'express';
type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        username: string;
        role: UserRole;
        email: string;
    };
}
export declare const authMiddleware: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireRole: (role: UserRole) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireTeacher: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireStudent: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=auth.d.ts.map