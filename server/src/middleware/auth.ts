import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
// UserRole 现在包含三种角色
type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN'
import { AppError } from '@/utils/errors'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    username: string
    role: UserRole
    email: string
  }
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication token required', 401, 'AUTHENTICATION_ERROR')
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    
    if (!process.env.JWT_SECRET) {
      throw new AppError('JWT secret not configured', 500, 'INTERNAL_SERVER_ERROR')
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any
    
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
      email: decoded.email,
    }

    next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid authentication token', 401, 'AUTHENTICATION_ERROR'))
    } else {
      next(error)
    }
  }
}

export const requireRole = (role: UserRole) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'))
    }

    if (req.user.role !== role) {
      return next(new AppError('Insufficient permissions', 403, 'AUTHORIZATION_ERROR'))
    }

    next()
  }
}

export const requireTeacher = requireRole('TEACHER')
export const requireStudent = requireRole('STUDENT')