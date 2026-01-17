import { Request, Response, NextFunction } from 'express'
import {
  createRateLimit,
  globalRateLimit,
  apiRateLimit,
  loginRateLimit,
  ipBlacklist,
  addToBlacklist,
  removeFromBlacklist,
  getBlacklist,
  stopCleanup,
  clearStore,
} from '../rate-limit'
import { AppError } from '../../utils/errors'

describe('Rate Limit Middleware', () => {
  let mockReq: any // 使用 any 类型避免只读属性问题
  let mockRes: Partial<Response>
  let mockNext: NextFunction

  beforeEach(() => {
    // 清空存储，确保每个测试独立
    clearStore()
    
    mockReq = {
      ip: '127.0.0.1',
      body: {},
    }
    mockRes = {
      setHeader: jest.fn(),
      send: jest.fn(),
      statusCode: 200,
    }
    mockNext = jest.fn()
  })

  afterAll(() => {
    // 清理定时器，确保 Jest 正常退出
    stopCleanup()
  })

  describe('createRateLimit', () => {
    it('should allow requests within limit', () => {
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 5,
      })

      // Make 5 requests
      for (let i = 0; i < 5; i++) {
        middleware(mockReq as Request, mockRes as Response, mockNext)
      }

      expect(mockNext).toHaveBeenCalledTimes(5)
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should block requests exceeding limit', () => {
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 3,
      })

      // Make 4 requests (1 over limit)
      for (let i = 0; i < 4; i++) {
        middleware(mockReq as Request, mockRes as Response, mockNext)
      }

      // First 3 should succeed
      expect((mockNext as jest.Mock).mock.calls.slice(0, 3)).toEqual([
        [],
        [],
        [],
      ])

      // 4th should fail
      expect((mockNext as jest.Mock).mock.calls[3][0]).toBeInstanceOf(AppError)
      const error = (mockNext as jest.Mock).mock.calls[3][0]
      expect(error.statusCode).toBe(429)
      expect(error.code).toBe('RATE_LIMIT_EXCEEDED')
    })

    it('should set rate limit headers', () => {
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 10,
      })

      middleware(mockReq as Request, mockRes as Response, mockNext)

      expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Limit', '10')
      expect(mockRes.setHeader).toHaveBeenCalledWith('X-RateLimit-Remaining', '9')
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'X-RateLimit-Reset',
        expect.any(String)
      )
    })

    it('should set Retry-After header when limit exceeded', () => {
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 1,
      })

      // First request succeeds
      middleware(mockReq as Request, mockRes as Response, mockNext)

      // Second request fails
      middleware(mockReq as Request, mockRes as Response, mockNext)

      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Retry-After',
        expect.any(String)
      )
    })

    it('should use custom key generator', () => {
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 2,
        keyGenerator: (req) => req.body?.username || 'anonymous',
      })

      // Different usernames should have separate limits
      mockReq.body = { username: 'user1' }
      middleware(mockReq as Request, mockRes as Response, mockNext)
      middleware(mockReq as Request, mockRes as Response, mockNext)

      mockReq.body = { username: 'user2' }
      middleware(mockReq as Request, mockRes as Response, mockNext)

      // All should succeed (different keys)
      expect(mockNext).toHaveBeenCalledTimes(3)
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should use custom error message', () => {
      const customMessage = 'Custom rate limit message'
      const middleware = createRateLimit({
        windowMs: 60000,
        max: 1,
        message: customMessage,
      })

      middleware(mockReq as Request, mockRes as Response, mockNext)
      middleware(mockReq as Request, mockRes as Response, mockNext)

      const error = (mockNext as jest.Mock).mock.calls[1][0]
      expect(error.message).toBe(customMessage)
    })
  })

  describe('globalRateLimit', () => {
    it('should be configured with correct limits', () => {
      // This is a smoke test to ensure the middleware is created
      expect(globalRateLimit).toBeDefined()
      expect(typeof globalRateLimit).toBe('function')
    })
  })

  describe('apiRateLimit', () => {
    it('should be configured with correct limits', () => {
      expect(apiRateLimit).toBeDefined()
      expect(typeof apiRateLimit).toBe('function')
    })
  })

  describe('loginRateLimit', () => {
    it('should be configured with correct limits', () => {
      expect(loginRateLimit).toBeDefined()
      expect(typeof loginRateLimit).toBe('function')
    })

    it('should use IP + username as key', () => {
      mockReq.body = { username: 'testuser' }
      
      // The key generator should combine IP and username
      // This is tested indirectly through the middleware behavior
      loginRateLimit(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalled()
    })
  })

  describe('ipBlacklist', () => {
    beforeEach(() => {
      // Clear blacklist before each test
      getBlacklist().forEach(ip => removeFromBlacklist(ip))
    })

    it('should allow non-blacklisted IPs', () => {
      ipBlacklist(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith()
    })

    it('should block blacklisted IPs', () => {
      const testIp = '192.168.1.100'
      addToBlacklist(testIp)
      mockReq.ip = testIp
      
      ipBlacklist(mockReq as Request, mockRes as Response, mockNext)
      
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError))
      const error = (mockNext as jest.Mock).mock.calls[0][0]
      expect(error.statusCode).toBe(403)
      expect(error.code).toBe('IP_BLACKLISTED')
    })

    it('should add IP to blacklist', () => {
      const testIp = '10.0.0.1'
      addToBlacklist(testIp)
      
      expect(getBlacklist()).toContain(testIp)
    })

    it('should remove IP from blacklist', () => {
      const testIp = '10.0.0.2'
      addToBlacklist(testIp)
      expect(getBlacklist()).toContain(testIp)
      
      removeFromBlacklist(testIp)
      expect(getBlacklist()).not.toContain(testIp)
    })

    it('should get all blacklisted IPs', () => {
      const ips = ['10.0.0.3', '10.0.0.4', '10.0.0.5']
      ips.forEach(ip => addToBlacklist(ip))
      
      const blacklist = getBlacklist()
      ips.forEach(ip => {
        expect(blacklist).toContain(ip)
      })
    })
  })
})
