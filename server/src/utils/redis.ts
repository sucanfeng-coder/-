import { createClient, RedisClientType } from 'redis'
import { logger } from './logger'

let redisClient: RedisClientType | null = null

export async function connectRedis(): Promise<RedisClientType> {
  if (redisClient) {
    return redisClient
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            logger.error('Redis reconnection failed after 10 attempts')
            return false
          }
          return Math.min(retries * 100, 3000)
        }
      }
    })

    redisClient.on('error', (error) => {
      logger.error('Redis error:', error)
    })

    redisClient.on('connect', () => {
      logger.info('Redis connected')
    })

    redisClient.on('reconnecting', () => {
      logger.info('Redis reconnecting...')
    })

    redisClient.on('ready', () => {
      logger.info('Redis ready')
    })

    await redisClient.connect()
    return redisClient
  } catch (error) {
    logger.error('Failed to connect to Redis:', error)
    throw error
  }
}

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.')
  }
  return redisClient
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit()
      redisClient = null
      logger.info('Redis connection closed')
    } catch (error) {
      logger.error('Error closing Redis connection:', error)
    }
  }
}

// Cache utilities
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const client = getRedisClient()
      const value = await client.get(key)
      return value ? JSON.parse(value) : null
    } catch (error) {
      logger.error('Cache get error:', error)
      return null
    }
  },

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const client = getRedisClient()
      const serialized = JSON.stringify(value)
      
      if (ttlSeconds) {
        await client.setEx(key, ttlSeconds, serialized)
      } else {
        await client.set(key, serialized)
      }
    } catch (error) {
      logger.error('Cache set error:', error)
    }
  },

  async del(key: string): Promise<void> {
    try {
      const client = getRedisClient()
      await client.del(key)
    } catch (error) {
      logger.error('Cache delete error:', error)
    }
  },

  async exists(key: string): Promise<boolean> {
    try {
      const client = getRedisClient()
      const result = await client.exists(key)
      return result === 1
    } catch (error) {
      logger.error('Cache exists error:', error)
      return false
    }
  }
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await disconnectRedis()
})