import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import dotenv from 'dotenv'
import path from 'path'

import { errorHandler } from '@/middleware/error-handler'
import { authMiddleware } from '@/middleware/auth'
import { apiGatewayMiddleware } from '@/middleware/api-gateway'
import { requestIdMiddleware } from '@/middleware/request-id'
import { logger } from '@/utils/logger'
import { connectDatabase } from '@/utils/database'
import { connectRedis } from '@/utils/redis'

// Security middleware
import { helmetConfig, securityHeaders, sanitizeInput, sqlInjectionProtection } from '@/middleware/security'
import { globalRateLimit, apiRateLimit, loginRateLimit, ipBlacklist } from '@/middleware/rate-limit'

// Backward compatibility middleware（向后兼容中间件）
import { backwardCompatibilityMiddleware } from '@/middleware/backward-compatibility'

// Routes
import authRoutes from '@/routes/auth'
import userRoutes from '@/routes/users'
import courseRoutes from '@/routes/courses'
import lessonRoutes from '@/routes/lessons'
import assessmentRoutes from '@/routes/assessments'
import aiRoutes from '@/routes/ai'
import analyticsRoutes from '@/routes/analytics'
import classRoutes from '@/routes/classes'
import resourceRoutes from '@/routes/resources'
import uploadRoutes from '@/routes/upload'
import gamificationRoutes from '@/routes/gamification'
import videoRoutes from '@/routes/videos'
import shopRoutes from '@/routes/shop'
import knowledgeGraphRoutes from '@/routes/knowledge-graph'
import practiceRoutes from '@/routes/practice'
import batchImportRoutes from '@/routes/batch-import'
import dashboardRoutes from '@/routes/dashboard'

// New modular routes
import aiCoachRoutes from '@/routes/ai-coach'
import gamifiedLearningRoutes from '@/routes/gamified-learning'
import growthPortfolioRoutes from '@/routes/growth-portfolio'
import courseLearningRoutes from '@/routes/course-learning'
import teachingCockpitRoutes from '@/routes/teaching-cockpit'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(helmetConfig) // 使用增强的 Helmet 配置
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(compression())
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Security middleware
app.use(securityHeaders) // 自定义安全头
app.use(ipBlacklist) // IP 黑名单
app.use(globalRateLimit) // 全局速率限制
app.use(sanitizeInput) // XSS 防护
app.use(sqlInjectionProtection) // SQL 注入防护

// API Gateway middleware
app.use(requestIdMiddleware)
app.use(apiGatewayMiddleware)

// Backward compatibility middleware（向后兼容中间件）
// 在路由之前处理，将旧 API 端点透明映射到新端点
app.use(backwardCompatibilityMiddleware)

// 静态文件服务 - 上传的文件（允许跨域访问）
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  next()
}, express.static(path.join(process.cwd(), 'uploads')))

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  })
})

// API Routes - Legacy (preserved for backward compatibility)
app.use('/api/auth', loginRateLimit, authRoutes) // 登录速率限制
app.use('/api/users', authMiddleware, apiRateLimit, userRoutes)
app.use('/api/courses', authMiddleware, apiRateLimit, courseRoutes)
app.use('/api/lessons', authMiddleware, apiRateLimit, lessonRoutes)
app.use('/api/learning', authMiddleware, apiRateLimit, lessonRoutes)  // 学习进度API
app.use('/api/assessments', authMiddleware, apiRateLimit, assessmentRoutes)
app.use('/api/ai', authMiddleware, apiRateLimit, aiRoutes)
app.use('/api/analytics', authMiddleware, apiRateLimit, analyticsRoutes)
app.use('/api/classes', authMiddleware, apiRateLimit, classRoutes)
app.use('/api/resources', authMiddleware, apiRateLimit, resourceRoutes)
app.use('/api/upload', authMiddleware, apiRateLimit, uploadRoutes)
app.use('/api/gamification', authMiddleware, apiRateLimit, gamificationRoutes)
app.use('/api/videos', authMiddleware, apiRateLimit, videoRoutes)
app.use('/api/shop', authMiddleware, apiRateLimit, shopRoutes)
app.use('/api/knowledge-graph', apiRateLimit, knowledgeGraphRoutes)
app.use('/api/practice', apiRateLimit, practiceRoutes)
app.use('/api/batch-import', apiRateLimit, batchImportRoutes)
app.use('/api/dashboard', apiRateLimit, dashboardRoutes)

// New Modular API Routes (Architecture Optimization)
app.use('/api/ai-coach', apiRateLimit, aiCoachRoutes)
app.use('/api/gamified-learning', apiRateLimit, gamifiedLearningRoutes)
app.use('/api/growth-portfolio', apiRateLimit, growthPortfolioRoutes)
app.use('/api/course-learning', apiRateLimit, courseLearningRoutes)
app.use('/api/teaching-cockpit', apiRateLimit, teachingCockpitRoutes)

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  })
})

// Error handling middleware
app.use(errorHandler)

// Start server
async function startServer() {
  try {
    // Connect to database
    await connectDatabase()
    logger.info('Database connected successfully')

    // Try to connect to Redis (optional)
    try {
      await connectRedis()
      logger.info('Redis connected successfully')
    } catch (redisError: any) {
      logger.warn('Redis connection failed, continuing without cache:', redisError?.message)
    }

    // Start HTTP server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`)
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully')
  process.exit(0)
})

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully')
  process.exit(0)
})

startServer()