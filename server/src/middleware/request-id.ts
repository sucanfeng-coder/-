import { Request, Response, NextFunction } from 'express'
import { randomUUID } from 'crypto'

/**
 * Middleware to generate unique request ID for tracking
 */
export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = req.headers['x-request-id'] as string || randomUUID()
  res.locals.requestId = requestId
  res.setHeader('X-Request-ID', requestId)
  next()
}
