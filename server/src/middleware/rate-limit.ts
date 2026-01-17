import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/errors'

/**
 * 速率限制存储
 * 生产环境建议使用 Redis
 */
interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const store: RateLimitStore = {}

/**
 * 清理过期的速率限制记录
 */
const cleanupInterval = setInterval(() => {
  const now = Date.now()
  Object.keys(store).forEach(key => {
    if (store[key].resetTime < now) {
      delete store[key]
    }
  })
}, 60000) // 每分钟清理一次

/**
 * 停止清理定时器（用于测试环境）
 */
export function stopCleanup(): void {
  clearInterval(cleanupInterval)
}

/**
 * 清空存储（用于测试环境）
 */
export function clearStore(): void {
  Object.keys(store).forEach(key => delete store[key])
}

/**
 * 速率限制配置
 */
export interface RateLimitConfig {
  windowMs: number // 时间窗口（毫秒）
  max: number // 最大请求数
  message?: string // 自定义错误消息
  skipSuccessfulRequests?: boolean // 是否跳过成功的请求
  skipFailedRequests?: boolean // 是否跳过失败的请求
  keyGenerator?: (req: Request) => string // 自定义键生成器
}

/**
 * 创建速率限制中间件
 */
export function createRateLimit(config: RateLimitConfig) {
  const {
    windowMs,
    max,
    message = 'Too many requests, please try again later',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = (req) => req.ip || 'unknown'
  } = config

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req)
    const now = Date.now()

    // 初始化或重置计数器
    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs
      }
    }

    // 增加计数
    store[key].count++

    // 设置响应头
    res.setHeader('X-RateLimit-Limit', max.toString())
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - store[key].count).toString())
    res.setHeader('X-RateLimit-Reset', new Date(store[key].resetTime).toISOString())

    // 检查是否超过限制
    if (store[key].count > max) {
      const retryAfter = Math.ceil((store[key].resetTime - now) / 1000)
      res.setHeader('Retry-After', retryAfter.toString())
      
      return next(new AppError(
        message,
        429,
        'RATE_LIMIT_EXCEEDED'
      ))
    }

    // 如果需要，在响应后调整计数
    if (skipSuccessfulRequests || skipFailedRequests) {
      const originalSend = res.send
      res.send = function(data) {
        const statusCode = res.statusCode
        
        if (
          (skipSuccessfulRequests && statusCode < 400) ||
          (skipFailedRequests && statusCode >= 400)
        ) {
          store[key].count--
        }
        
        return originalSend.call(this, data)
      }
    }

    next()
  }
}

/**
 * 全局速率限制：100 请求 / 15分钟
 */
export const globalRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later'
})

/**
 * API 速率限制：50 请求 / 15分钟
 */
export const apiRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  message: 'Too many API requests, please try again later'
})

/**
 * 登录速率限制：5 请求 / 15分钟
 */
export const loginRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many login attempts, please try again later',
  skipSuccessfulRequests: true, // 成功登录不计入限制
  keyGenerator: (req) => {
    // 使用 IP + username 作为键
    const username = req.body?.username || 'unknown'
    return `${req.ip}-${username}`
  }
})

/**
 * 文件上传速率限制：10 请求 / 小时
 */
export const uploadRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Too many file uploads, please try again later'
})

/**
 * 敏感操作速率限制：3 请求 / 小时
 */
export const sensitiveOperationRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many sensitive operations, please try again later'
})

/**
 * IP 黑名单
 */
const blacklistedIPs = new Set<string>([
  // 添加需要屏蔽的 IP
])

/**
 * IP 黑名单中间件
 */
export function ipBlacklist(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || 'unknown'
  
  if (blacklistedIPs.has(ip)) {
    return next(new AppError(
      'Access denied',
      403,
      'IP_BLACKLISTED'
    ))
  }
  
  next()
}

/**
 * 添加 IP 到黑名单
 */
export function addToBlacklist(ip: string): void {
  blacklistedIPs.add(ip)
}

/**
 * 从黑名单移除 IP
 */
export function removeFromBlacklist(ip: string): void {
  blacklistedIPs.delete(ip)
}

/**
 * 获取黑名单
 */
export function getBlacklist(): string[] {
  return Array.from(blacklistedIPs)
}
