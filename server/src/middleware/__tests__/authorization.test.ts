import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth'
import {
  Role,
  ResourceType,
  requireRole,
  requireOwnership,
  requireStudentOwnership,
  requireTeacher,
  requireStudent,
  requireAdmin,
  requireTeacherOrStudentOwner,
  requireClassOwnership,
} from '../authorization'
import { AppError } from '../../utils/errors'

describe('Authorization Middleware', () => {
  let mockReq: Partial<AuthenticatedRequest>
  let mockRes: Partial<Response>
  let mockNext: NextFunction

  beforeEach(() => {
    mockReq = {
      user: {
        id: 'user123',
        username: 'testuser',
        role: 'STUDENT',
        email: 'test@example.com',
      },
      params: {},
    }
    mockRes = {}
    mockNext = jest.fn()
  })

  describe('requireRole', () => {
    it('should allow access when user has required role', () => {
      const middleware = requireRole(Role.STUDENT)
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access when user does not have required role', () => {
      const middleware = requireRole(Role.TEACHER)
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
    })

    it('should allow access when user has one of multiple required roles', () => {
      const middleware = requireRole([Role.STUDENT, Role.TEACHER])
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access when user is not authenticated', () => {
      mockReq.user = undefined
      const middleware = requireRole(Role.STUDENT)
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(401)
    })
  })

  describe('requireOwnership', () => {
    it('should allow access when user owns the resource', () => {
      mockReq.params = { studentId: 'user123' }
      const middleware = requireOwnership(
        ResourceType.STUDENT_DATA,
        (req) => req.params!.studentId!
      )
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access when user does not own the resource', () => {
      mockReq.params = { studentId: 'other456' }
      const middleware = requireOwnership(
        ResourceType.STUDENT_DATA,
        (req) => req.params!.studentId!
      )
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
    })

    it('should allow admin to access any resource', () => {
      mockReq.user!.role = 'ADMIN'
      mockReq.params = { studentId: 'other456' }
      const middleware = requireOwnership(
        ResourceType.STUDENT_DATA,
        (req) => req.params!.studentId!
      )
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should allow teacher to access student data', () => {
      mockReq.user!.role = 'TEACHER'
      mockReq.params = { studentId: 'other456' }
      const middleware = requireOwnership(
        ResourceType.STUDENT_DATA,
        (req) => req.params!.studentId!
      )
      middleware(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })
  })

  describe('requireTeacher', () => {
    it('should allow access for teachers', () => {
      mockReq.user!.role = 'TEACHER'
      requireTeacher(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access for non-teachers', () => {
      requireTeacher(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
    })
  })

  describe('requireStudent', () => {
    it('should allow access for students', () => {
      requireStudent(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access for non-students', () => {
      mockReq.user!.role = 'TEACHER'
      requireStudent(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
    })
  })

  describe('requireAdmin', () => {
    it('should allow access for admins', () => {
      mockReq.user!.role = 'ADMIN'
      requireAdmin(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny access for non-admins', () => {
      requireAdmin(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
    })
  })

  describe('requireTeacherOrStudentOwner', () => {
    it('should allow teacher to access any student data', () => {
      mockReq.user!.role = 'TEACHER'
      mockReq.params = { studentId: 'other456' }
      requireTeacherOrStudentOwner()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should allow student to access their own data', () => {
      mockReq.params = { studentId: 'user123' }
      requireTeacherOrStudentOwner()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny student access to other student data', () => {
      mockReq.params = { studentId: 'other456' }
      requireTeacherOrStudentOwner()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
    })

    it('should allow admin to access any student data', () => {
      mockReq.user!.role = 'ADMIN'
      mockReq.params = { studentId: 'other456' }
      requireTeacherOrStudentOwner()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })
  })

  describe('requireClassOwnership', () => {
    it('should allow admin to access any class', async () => {
      mockReq.user!.role = 'ADMIN'
      mockReq.params = { classId: 'class123' }
      await requireClassOwnership()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should allow teacher to access class', async () => {
      mockReq.user!.role = 'TEACHER'
      mockReq.params = { classId: 'class123' }
      await requireClassOwnership()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should deny non-teacher access to class', async () => {
      mockReq.params = { classId: 'class123' }
      await requireClassOwnership()(mockReq as AuthenticatedRequest, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
    })
  })
})
