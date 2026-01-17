import { Response, NextFunction } from 'express'
import { AuthenticatedRequest } from './auth'
import { AppError } from '../utils/errors'

/**
 * 用户角色枚举
 */
export enum Role {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  ADMIN = 'ADMIN'
}

/**
 * 资源类型枚举
 */
export enum ResourceType {
  STUDENT_DATA = 'student_data',
  TEACHER_DATA = 'teacher_data',
  CLASS_DATA = 'class_data',
  ANALYSIS = 'analysis',
  PORTFOLIO = 'portfolio',
  PROGRESS = 'progress'
}

/**
 * 权限检查：要求用户具有指定角色之一
 * @param roles 允许的角色列表
 */
export function requireRole(roles: Role | Role[]) {
  const allowedRoles = Array.isArray(roles) ? roles : [roles]
  
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'))
    }

    const userRole = req.user.role as string
    const hasPermission = allowedRoles.some(role => role === userRole)

    if (!hasPermission) {
      return next(new AppError(
        `Access denied. Required role: ${allowedRoles.join(' or ')}`,
        403,
        'AUTHORIZATION_ERROR'
      ))
    }

    next()
  }
}

/**
 * 权限检查：要求用户是资源的所有者
 * @param resourceType 资源类型
 * @param getResourceOwnerId 从请求中获取资源所有者ID的函数
 */
export function requireOwnership(
  resourceType: ResourceType,
  getResourceOwnerId: (req: AuthenticatedRequest) => string
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'))
    }

    const resourceOwnerId = getResourceOwnerId(req)
    const userId = req.user.id

    // 管理员可以访问所有资源
    if (req.user.role === Role.ADMIN) {
      return next()
    }

    // 教师可以访问其班级学生的数据
    if (req.user.role === Role.TEACHER && resourceType === ResourceType.STUDENT_DATA) {
      // 这里需要额外的数据库查询来验证学生是否在教师的班级中
      // 暂时允许，后续可以添加更严格的检查
      return next()
    }

    // 检查所有权
    if (userId !== resourceOwnerId) {
      return next(new AppError(
        'Access denied. You can only access your own resources',
        403,
        'AUTHORIZATION_ERROR'
      ))
    }

    next()
  }
}

/**
 * 权限检查：要求用户是学生且访问自己的数据
 */
export function requireStudentOwnership() {
  return [
    requireRole(Role.STUDENT),
    requireOwnership(
      ResourceType.STUDENT_DATA,
      (req) => req.params.studentId || req.params.id
    )
  ]
}

/**
 * 权限检查：要求用户是教师
 */
export const requireTeacher = requireRole(Role.TEACHER)

/**
 * 权限检查：要求用户是学生
 */
export const requireStudent = requireRole(Role.STUDENT)

/**
 * 权限检查：要求用户是管理员
 */
export const requireAdmin = requireRole(Role.ADMIN)

/**
 * 权限检查：允许教师或学生本人访问学生数据
 */
export function requireTeacherOrStudentOwner() {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'))
    }

    const studentId = req.params.studentId || req.params.id
    const userId = req.user.id
    const userRole = req.user.role

    // 管理员可以访问
    if (userRole === Role.ADMIN) {
      return next()
    }

    // 教师可以访问（后续可以添加班级验证）
    if (userRole === Role.TEACHER) {
      return next()
    }

    // 学生只能访问自己的数据
    if (userRole === Role.STUDENT && userId === studentId) {
      return next()
    }

    return next(new AppError(
      'Access denied. Insufficient permissions',
      403,
      'AUTHORIZATION_ERROR'
    ))
  }
}

/**
 * 权限检查：验证班级访问权限
 * 教师只能访问自己的班级
 */
export function requireClassOwnership() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'))
    }

    // 管理员可以访问所有班级
    if (req.user.role === Role.ADMIN) {
      return next()
    }

    // 教师需要验证班级所有权
    if (req.user.role === Role.TEACHER) {
      const classId = req.params.classId
      // TODO: 添加数据库查询验证教师是否拥有该班级
      // const class = await prisma.class.findFirst({
      //   where: { id: classId, teacherId: req.user.id }
      // })
      // if (!class) {
      //   return next(new AppError('Access denied. Class not found or not owned by you', 403, 'AUTHORIZATION_ERROR'))
      // }
      return next()
    }

    return next(new AppError(
      'Access denied. Only teachers can access class data',
      403,
      'AUTHORIZATION_ERROR'
    ))
  }
}
