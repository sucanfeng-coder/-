import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
/**
 * 用户角色枚举
 */
export declare enum Role {
    STUDENT = "STUDENT",
    TEACHER = "TEACHER",
    ADMIN = "ADMIN"
}
/**
 * 资源类型枚举
 */
export declare enum ResourceType {
    STUDENT_DATA = "student_data",
    TEACHER_DATA = "teacher_data",
    CLASS_DATA = "class_data",
    ANALYSIS = "analysis",
    PORTFOLIO = "portfolio",
    PROGRESS = "progress"
}
/**
 * 权限检查：要求用户具有指定角色之一
 * @param roles 允许的角色列表
 */
export declare function requireRole(roles: Role | Role[]): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：要求用户是资源的所有者
 * @param resourceType 资源类型
 * @param getResourceOwnerId 从请求中获取资源所有者ID的函数
 */
export declare function requireOwnership(resourceType: ResourceType, getResourceOwnerId: (req: AuthenticatedRequest) => string): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：要求用户是学生且访问自己的数据
 */
export declare function requireStudentOwnership(): ((req: AuthenticatedRequest, res: Response, next: NextFunction) => void)[];
/**
 * 权限检查：要求用户是教师
 */
export declare const requireTeacher: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：要求用户是学生
 */
export declare const requireStudent: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：要求用户是管理员
 */
export declare const requireAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：允许教师或学生本人访问学生数据
 */
export declare function requireTeacherOrStudentOwner(): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * 权限检查：验证班级访问权限
 * 教师只能访问自己的班级
 */
export declare function requireClassOwnership(): (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=authorization.d.ts.map