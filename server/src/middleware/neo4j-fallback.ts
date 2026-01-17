/**
 * Neo4j 降级中间件
 * 当 Neo4j 连接失败时提供降级方案
 */
import { Request, Response, NextFunction } from 'express'
import { healthCheck } from '../utils/neo4j'

// Neo4j 健康状态缓存
let neo4jHealthy = true
let lastHealthCheck = 0
const HEALTH_CHECK_INTERVAL = 30000 // 30秒

/**
 * 检查 Neo4j 健康状态
 */
async function checkNeo4jHealth(): Promise<boolean> {
  const now = Date.now()
  
  // 使用缓存的健康状态
  if (now - lastHealthCheck < HEALTH_CHECK_INTERVAL) {
    return neo4jHealthy
  }
  
  try {
    neo4jHealthy = await healthCheck()
    lastHealthCheck = now
  } catch (error) {
    console.error('[Neo4j Fallback] Health check failed:', error)
    neo4jHealthy = false
    lastHealthCheck = now
  }
  
  return neo4jHealthy
}

/**
 * Neo4j 降级中间件
 * 在 Neo4j 不可用时返回降级响应
 */
export async function neo4jFallbackMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const isHealthy = await checkNeo4jHealth()
  
  if (!isHealthy) {
    // 对于 GET 请求，返回空数据
    if (req.method === 'GET') {
      res.json({
        success: true,
        data: null,
        fallback: true,
        message: '知识图谱服务暂时不可用，请稍后重试'
      })
      return
    }
    
    // 对于写入请求，返回错误
    res.status(503).json({
      success: false,
      error: '知识图谱服务暂时不可用',
      fallback: true
    })
    return
  }
  
  next()
}

/**
 * Neo4j 错误处理中间件
 */
export function neo4jErrorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // 检查是否是 Neo4j 相关错误
  const isNeo4jError = 
    error.message.includes('Neo4j') ||
    error.message.includes('neo4j') ||
    error.message.includes('ServiceUnavailable') ||
    error.message.includes('ConnectionError')
  
  if (isNeo4jError) {
    console.error('[Neo4j Error]', error.message)
    
    // 标记 Neo4j 为不健康
    neo4jHealthy = false
    lastHealthCheck = Date.now()
    
    res.status(503).json({
      success: false,
      error: '知识图谱服务暂时不可用',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    })
    return
  }
  
  next(error)
}

/**
 * 获取 Neo4j 健康状态
 */
export function getNeo4jHealthStatus(): {
  healthy: boolean
  lastCheck: Date | null
} {
  return {
    healthy: neo4jHealthy,
    lastCheck: lastHealthCheck > 0 ? new Date(lastHealthCheck) : null
  }
}

/**
 * 重置 Neo4j 健康状态（用于测试）
 */
export function resetNeo4jHealthStatus(): void {
  neo4jHealthy = true
  lastHealthCheck = 0
}
