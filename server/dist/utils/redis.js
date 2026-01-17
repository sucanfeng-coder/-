"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cache = void 0;
exports.connectRedis = connectRedis;
exports.getRedisClient = getRedisClient;
exports.disconnectRedis = disconnectRedis;
const redis_1 = require("redis");
const logger_1 = require("./logger");
let redisClient = null;
async function connectRedis() {
    if (redisClient) {
        return redisClient;
    }
    try {
        redisClient = (0, redis_1.createClient)({
            url: process.env.REDIS_URL || 'redis://localhost:6379',
            socket: {
                reconnectStrategy: (retries) => {
                    if (retries > 10) {
                        logger_1.logger.error('Redis reconnection failed after 10 attempts');
                        return false;
                    }
                    return Math.min(retries * 100, 3000);
                }
            }
        });
        redisClient.on('error', (error) => {
            logger_1.logger.error('Redis error:', error);
        });
        redisClient.on('connect', () => {
            logger_1.logger.info('Redis connected');
        });
        redisClient.on('reconnecting', () => {
            logger_1.logger.info('Redis reconnecting...');
        });
        redisClient.on('ready', () => {
            logger_1.logger.info('Redis ready');
        });
        await redisClient.connect();
        return redisClient;
    }
    catch (error) {
        logger_1.logger.error('Failed to connect to Redis:', error);
        throw error;
    }
}
function getRedisClient() {
    if (!redisClient) {
        throw new Error('Redis client not initialized. Call connectRedis() first.');
    }
    return redisClient;
}
async function disconnectRedis() {
    if (redisClient) {
        try {
            await redisClient.quit();
            redisClient = null;
            logger_1.logger.info('Redis connection closed');
        }
        catch (error) {
            logger_1.logger.error('Error closing Redis connection:', error);
        }
    }
}
// Cache utilities
exports.cache = {
    async get(key) {
        try {
            const client = getRedisClient();
            const value = await client.get(key);
            return value ? JSON.parse(value) : null;
        }
        catch (error) {
            logger_1.logger.error('Cache get error:', error);
            return null;
        }
    },
    async set(key, value, ttlSeconds) {
        try {
            const client = getRedisClient();
            const serialized = JSON.stringify(value);
            if (ttlSeconds) {
                await client.setEx(key, ttlSeconds, serialized);
            }
            else {
                await client.set(key, serialized);
            }
        }
        catch (error) {
            logger_1.logger.error('Cache set error:', error);
        }
    },
    async del(key) {
        try {
            const client = getRedisClient();
            await client.del(key);
        }
        catch (error) {
            logger_1.logger.error('Cache delete error:', error);
        }
    },
    async exists(key) {
        try {
            const client = getRedisClient();
            const result = await client.exists(key);
            return result === 1;
        }
        catch (error) {
            logger_1.logger.error('Cache exists error:', error);
            return false;
        }
    }
};
// Graceful shutdown
process.on('beforeExit', async () => {
    await disconnectRedis();
});
//# sourceMappingURL=redis.js.map