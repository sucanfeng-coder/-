export class AppError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly details?: any

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_SERVER_ERROR', details?: any) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
    this.name = 'AppError'

    Error.captureStackTrace(this, this.constructor)
  }
}

export const createError = {
  badRequest: (message: string, details?: any) => 
    new AppError(message, 400, 'BAD_REQUEST', details),
  
  unauthorized: (message: string = 'Authentication required') => 
    new AppError(message, 401, 'AUTHENTICATION_ERROR'),
  
  forbidden: (message: string = 'Insufficient permissions') => 
    new AppError(message, 403, 'AUTHORIZATION_ERROR'),
  
  notFound: (message: string = 'Resource not found') => 
    new AppError(message, 404, 'RESOURCE_NOT_FOUND'),
  
  conflict: (message: string, details?: any) => 
    new AppError(message, 409, 'CONFLICT', details),
  
  validation: (message: string, details?: any) => 
    new AppError(message, 422, 'VALIDATION_ERROR', details),
  
  internal: (message: string = 'Internal server error') => 
    new AppError(message, 500, 'INTERNAL_SERVER_ERROR'),
  
  external: (message: string, details?: any) => 
    new AppError(message, 502, 'EXTERNAL_SERVICE_ERROR', details),
}