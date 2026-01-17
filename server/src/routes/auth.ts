import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { logger } from '@/utils/logger'

const router = Router()

// Validation schemas
const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
})

const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100),
  role: z.enum(['STUDENT', 'TEACHER']),
})

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = loginSchema.parse(req.body)

    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        email: true,
        passwordHash: true,
        role: true,
        name: true,
        avatarUrl: true,
      },
    })

    if (!user) {
      throw createError.unauthorized('Invalid username or password')
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash)
    if (!isValidPassword) {
      throw createError.unauthorized('Invalid username or password')
    }

    // Generate JWT token
    if (!process.env.JWT_SECRET) {
      throw createError.internal('JWT secret not configured')
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    logger.info('User logged in:', { userId: user.id, username: user.username })

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatarUrl,
        },
        token,
        refreshToken,
      },
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password, name, role } = registerSchema.parse(req.body)

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email },
        ],
      },
    })

    if (existingUser) {
      throw createError.conflict('Username or email already exists')
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        name,
        role,
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    })

    logger.info('User registered:', { userId: user.id, username: user.username })

    res.status(201).json({
      success: true,
      data: { user },
      message: 'User registered successfully',
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = z.object({
      refreshToken: z.string(),
    }).parse(req.body)

    if (!process.env.JWT_SECRET) {
      throw createError.internal('JWT secret not configured')
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET) as any
    
    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
      },
    })

    if (!user) {
      throw createError.unauthorized('Invalid refresh token')
    }

    // Generate new tokens
    const newToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    const newRefreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
      },
    })
  } catch (error) {
    next(error)
  }
})

export default router