import { Request, Response, NextFunction } from 'express'
import { logger } from '@/utils/logger'

/**
 * API Gateway middleware for routing and logging
 */
export const apiGatewayMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now()
  
  // Log incoming request
  logger.info('Incoming request', {
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    requestId: res.locals.requestId,
  })

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      requestId: res.locals.requestId,
    })
  })

  next()
}

/**
 * Service routing helper
 * Maps request paths to backend services
 */
export enum BackendService {
  KNOWLEDGE_GRAPH = 'knowledge-graph',
  AI_AGENT = 'ai-agent',
  STUDENT_ANALYTICS = 'student-analytics',
  COURSE_RESOURCE = 'course-resource',
}

export function getServiceForRoute(path: string): BackendService {
  if (path.startsWith('/api/knowledge-graph') || path.startsWith('/api/course-learning/structure')) {
    return BackendService.KNOWLEDGE_GRAPH
  }
  
  if (path.startsWith('/api/ai-coach') || path.startsWith('/api/ai')) {
    return BackendService.AI_AGENT
  }
  
  if (
    path.startsWith('/api/gamified-learning') ||
    path.startsWith('/api/growth-portfolio') ||
    path.startsWith('/api/teaching-cockpit')
  ) {
    return BackendService.STUDENT_ANALYTICS
  }
  
  if (path.startsWith('/api/course-learning') || path.startsWith('/api/resources')) {
    return BackendService.COURSE_RESOURCE
  }
  
  return BackendService.STUDENT_ANALYTICS // default
}
