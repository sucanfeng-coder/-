import { PrismaClient, Prisma } from '@prisma/client'
import { logger } from './logger'

declare global {
  var __prisma: PrismaClient | undefined
}

export const prisma = globalThis.__prisma || new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'event' },
    { level: 'info', emit: 'event' },
    { level: 'warn', emit: 'event' },
  ],
})

// Log database queries in development
if (process.env.NODE_ENV === 'development') {
  (prisma.$on as any)('query', (e: Prisma.QueryEvent) => {
    logger.debug('Database query:', {
      query: e.query,
      params: e.params,
      duration: `${e.duration}ms`,
    })
  })
}

(prisma.$on as any)('error', (e: any) => {
  logger.error('Database error:', e)
})

if (process.env.NODE_ENV === 'development') {
  globalThis.__prisma = prisma
}

export async function connectDatabase() {
  try {
    await prisma.$connect()
    logger.info('Database connection established')
  } catch (error) {
    logger.error('Failed to connect to database:', error)
    throw error
  }
}

export async function disconnectDatabase() {
  try {
    await prisma.$disconnect()
    logger.info('Database connection closed')
  } catch (error) {
    logger.error('Error closing database connection:', error)
  }
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await disconnectDatabase()
})