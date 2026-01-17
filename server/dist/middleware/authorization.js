"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = exports.requireStudent = exports.requireTeacher = exports.ResourceType = exports.Role = void 0;
exports.requireRole = requireRole;
exports.requireOwnership = requireOwnership;
exports.requireStudentOwnership = requireStudentOwnership;
exports.requireTeacherOrStudentOwner = requireTeacherOrStudentOwner;
exports.requireClassOwnership = requireClassOwnership;
const errors_1 = require("../utils/errors");
/**
 * 用户角色枚举
 */
var Role;
(function (Role) {
    Role["STUDENT"] = "STUDENT";
    Role["TEACHER"] = "TEACHER";
    Role["ADMIN"] = "ADMIN";
})(Role || (exports.Role = Role = {}));
/**
 * 资源类型枚举
 */
var ResourceType;
(function (ResourceType) {
    ResourceType["STUDENT_DATA"] = "student_data";
    ResourceType["TEACHER_DATA"] = "teacher_data";
    ResourceType["CLASS_DATA"] = "class_data";
    ResourceType["ANALYSIS"] = "analysis";
    ResourceType["PORTFOLIO"] = "portfolio";
    ResourceType["PROGRESS"] = "progress";
})(ResourceType || (exports.ResourceType = ResourceType = {}));
/**
 * 权限检查：要求用户具有指定角色之一
 * @param roles 允许的角色列表
 */
function requireRole(roles) {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
        }
        const userRole = req.user.role;
        const hasPermission = allowedRoles.some(role => role === userRole);
        if (!hasPermission) {
            return next(new errors_1.AppError(`Access denied. Required role: ${allowedRoles.join(' or ')}`, 403, 'AUTHORIZATION_ERROR'));
        }
        next();
    };
}
/**
 * 权限检查：要求用户是资源的所有者
 * @param resourceType 资源类型
 * @param getResourceOwnerId 从请求中获取资源所有者ID的函数
 */
function requireOwnership(resourceType, getResourceOwnerId) {
    return (req, res, next) => {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
        }
        const resourceOwnerId = getResourceOwnerId(req);
        const userId = req.user.id;
        // 管理员可以访问所有资源
        if (req.user.role === Role.ADMIN) {
            return next();
        }
        // 教师可以访问其班级学生的数据
        if (req.user.role === Role.TEACHER && resourceType === ResourceType.STUDENT_DATA) {
            // 这里需要额外的数据库查询来验证学生是否在教师的班级中
            // 暂时允许，后续可以添加更严格的检查
            return next();
        }
        // 检查所有权
        if (userId !== resourceOwnerId) {
            return next(new errors_1.AppError('Access denied. You can only access your own resources', 403, 'AUTHORIZATION_ERROR'));
        }
        next();
    };
}
/**
 * 权限检查：要求用户是学生且访问自己的数据
 */
function requireStudentOwnership() {
    return [
        requireRole(Role.STUDENT),
        requireOwnership(ResourceType.STUDENT_DATA, (req) => req.params.studentId || req.params.id)
    ];
}
/**
 * 权限检查：要求用户是教师
 */
exports.requireTeacher = requireRole(Role.TEACHER);
/**
 * 权限检查：要求用户是学生
 */
exports.requireStudent = requireRole(Role.STUDENT);
/**
 * 权限检查：要求用户是管理员
 */
exports.requireAdmin = requireRole(Role.ADMIN);
/**
 * 权限检查：允许教师或学生本人访问学生数据
 */
function requireTeacherOrStudentOwner() {
    return (req, res, next) => {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
        }
        const studentId = req.params.studentId || req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role;
        // 管理员可以访问
        if (userRole === Role.ADMIN) {
            return next();
        }
        // 教师可以访问（后续可以添加班级验证）
        if (userRole === Role.TEACHER) {
            return next();
        }
        // 学生只能访问自己的数据
        if (userRole === Role.STUDENT && userId === studentId) {
            return next();
        }
        return next(new errors_1.AppError('Access denied. Insufficient permissions', 403, 'AUTHORIZATION_ERROR'));
    };
}
/**
 * 权限检查：验证班级访问权限
 * 教师只能访问自己的班级
 */
function requireClassOwnership() {
    return async (req, res, next) => {
        if (!req.user) {
            return next(new errors_1.AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
        }
        // 管理员可以访问所有班级
        if (req.user.role === Role.ADMIN) {
            return next();
        }
        // 教师需要验证班级所有权
        if (req.user.role === Role.TEACHER) {
            const classId = req.params.classId;
            // TODO: 添加数据库查询验证教师是否拥有该班级
            // const class = await prisma.class.findFirst({
            //   where: { id: classId, teacherId: req.user.id }
            // })
            // if (!class) {
            //   return next(new AppError('Access denied. Class not found or not owned by you', 403, 'AUTHORIZATION_ERROR'))
            // }
            return next();
        }
        return next(new errors_1.AppError('Access denied. Only teachers can access class data', 403, 'AUTHORIZATION_ERROR'));
    };
}
//# sourceMappingURL=authorization.js.map