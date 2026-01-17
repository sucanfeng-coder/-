import { Request, Response, NextFunction } from 'express'
import {
  generateCsrfToken,
  csrfProtection,
  sanitizeInput,
  sqlInjectionProtection,
  securityHeaders,
} from '../security'
import { AppError } from '../../utils/errors'

describe('Security Middleware', () => {
  let mockReq: any // 使用 any 类型避免只读属性问题
  let mockRes: Partial<Response>
  let mockNext: NextFunction

  beforeEach(() => {
    mockReq = {
      method: 'POST',
      path: '/api/test',
      headers: {},
      body: {},
      query: {},
    }
    mockRes = {
      setHeader: jest.fn(),
      removeHeader: jest.fn(),
    }
    mockNext = jest.fn()
  })

  describe('generateCsrfToken', () => {
    it('should generate a valid CSRF token', () => {
      const token = generateCsrfToken()
      
      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      expect(token.length).toBe(64) // 32 bytes = 64 hex characters
    })

    it('should generate unique tokens', () => {
      const token1 = generateCsrfToken()
      const token2 = generateCsrfToken()
      
      expect(token1).not.toBe(token2)
    })
  })

  describe('csrfProtection', () => {
    it('should skip CSRF check for GET requests', () => {
      mockReq.method = 'GET'
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should skip CSRF check for HEAD requests', () => {
      mockReq.method = 'HEAD'
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should skip CSRF check for OPTIONS requests', () => {
      mockReq.method = 'OPTIONS'
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should skip CSRF check for auth endpoints', () => {
      mockReq.path = '/api/auth/login'
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should require CSRF token for POST requests', () => {
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
      expect(error.code).toBe('CSRF_ERROR')
    })

    it('should accept CSRF token in header', () => {
      mockReq.headers = { 'x-csrf-token': 'valid-token' }
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should accept CSRF token in body', () => {
      mockReq.body = { _csrf: 'valid-token' }
      csrfProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })
  })

  describe('sanitizeInput', () => {
    it('should remove script tags from body', () => {
      mockReq.body = {
        name: 'Test<script>alert("xss")</script>',
        description: 'Normal text',
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.body.name).toBe('Test')
      expect(mockReq.body.description).toBe('Normal text')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should remove iframe tags from body', () => {
      mockReq.body = {
        content: 'Text<iframe src="evil.com"></iframe>More text',
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.body.content).toBe('TextMore text')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should remove event handlers from body', () => {
      mockReq.body = {
        html: '<div onclick="alert(1)">Click me</div>',
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.body.html).not.toContain('onclick')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should sanitize nested objects', () => {
      mockReq.body = {
        user: {
          name: 'Test<script>alert(1)</script>',
          profile: {
            bio: 'Bio<iframe></iframe>',
          },
        },
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.body.user.name).toBe('Test')
      expect(mockReq.body.user.profile.bio).toBe('Bio')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should sanitize arrays', () => {
      mockReq.body = {
        items: ['Normal', '<script>alert(1)</script>', 'Text'],
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.body.items[0]).toBe('Normal')
      expect(mockReq.body.items[1]).toBe('')
      expect(mockReq.body.items[2]).toBe('Text')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should sanitize query parameters', () => {
      mockReq.query = {
        search: '<script>alert(1)</script>',
      }
      
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockReq.query.search).toBe('')
      expect(mockNext).toHaveBeenCalledWith()
    })
  })

  describe('sqlInjectionProtection', () => {
    it('should detect SQL injection in query parameters', () => {
      mockReq.query = {
        id: "1 OR 1=1; DROP TABLE users--",
      }
      
      sqlInjectionProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(400)
      expect(error.code).toBe('INVALID_INPUT')
    })

    it('should detect SQL injection in body', () => {
      mockReq.body = {
        username: "admin'--",
      }
      
      sqlInjectionProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
    })

    it('should allow normal input', () => {
      mockReq.query = {
        name: 'John Doe',
        age: '25',
      }
      mockReq.body = {
        email: 'john@example.com',
      }
      
      sqlInjectionProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should detect SQL keywords', () => {
      mockReq.body = {
        query: 'SELECT * FROM users',
      }
      
      sqlInjectionProtection(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
    })
  })

  describe('securityHeaders', () => {
    it('should remove X-Powered-By header', () => {
      securityHeaders(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockRes.removeHeader).toHaveBeenCalledWith('X-Powered-By')
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should set security headers', () => {
      securityHeaders(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockRes.setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff')
      expect(mockRes.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY')
      expect(mockRes.setHeader).toHaveBeenCalledWith('X-XSS-Protection', '1; mode=block')
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      )
      expect(mockNext).toHaveBeenCalledWith()
    })
  })
})
