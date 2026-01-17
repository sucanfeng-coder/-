"use strict";
/**
 * 缓存服务 - 增强的 Redis 缓存功能
 * 提供更高级的缓存操作，包括键生成、TTL 管理和批量操作
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceCacheKeys = exports.DashboardCacheKeys = exports.CourseCacheKeys = exports.ClassCacheKeys = exports.StudentCacheKeys = exports.CacheService = exports.CachePrefix = exports.CacheTTL = void 0;
exports.cacheKey = cacheKey;
const redis_1 = require("./redis");
const logger_1 = require("./logger");
/**
 * 缓存 TTL 配置（单位：秒）
 */
exports.CacheTTL = {
    /** 学生档案数据 - 1小时 */
    STUDENT_PROFILE: 3600,
    /** 班级概览数据 - 30分钟 */
    CLASS_OVERVIEW: 1800,
    /** 课程结构数据 - 24小时 */
    COURSE_STRUCTURE: 86400,
    /** 学习进度数据 - 5分钟 */
    LEARNING_PROGRESS: 300,
    /** 热力图数据 - 10分钟 */
    HEATMAP: 600,
    /** 统计数据 - 15分钟 */
    STATS: 900,
    /** 资源列表 - 1小时 */
    RESOURCES: 3600,
};
/**
 * 缓存键前缀
 */
exports.CachePrefix = {
    STUDENT: 'student',
    CLASS: 'class',
    COURSE: 'course',
    PROGRESS: 'progress',
    HEATMAP: 'heatmap',
    STATS: 'stats',
    RESOURCES: 'resources',
    DASHBOARD: 'dashboard',
};
/**
 * 生成缓存键
 * @param prefix 前缀
 * @param parts 键的组成部分
 * @returns 格式化的缓存键
 */
function cacheKey(prefix, ...parts) {
    return [prefix, ...parts.map(String)].join(':');
}
/**
 * 缓存服务类 - 提供高级缓存操作
 */
class CacheService {
    /**
     * 获取缓存，如果不存在则执行 fetcher 获取数据并缓存
     * @param key 缓存键
     * @param fetcher 数据获取函数
     * @param ttl 过期时间（秒）
     * @returns 缓存或新获取的数据
     */
    static async getOrSet(key, fetcher, ttl = exports.CacheTTL.STATS) {
        try {
            // 尝试从缓存获取
            const cached = await redis_1.cache.get(key);
            if (cached !== null) {
                logger_1.logger.debug(`Cache hit: ${key}`);
                return cached;
            }
            // 缓存未命中，获取新数据
            logger_1.logger.debug(`Cache miss: ${key}`);
            const data = await fetcher();
            // 存储到缓存
            await redis_1.cache.set(key, data, ttl);
            return data;
        }
        catch (error) {
            // 缓存出错时直接返回 fetcher 结果
            logger_1.logger.warn(`Cache error for key ${key}:`, error);
            return fetcher();
        }
    }
    /**
     * 使特定键的缓存失效
     * @param key 缓存键
     */
    static async invalidate(key) {
        try {
            await redis_1.cache.del(key);
            logger_1.logger.debug(`Cache invalidated: ${key}`);
        }
        catch (error) {
            logger_1.logger.warn(`Failed to invalidate cache key ${key}:`, error);
        }
    }
    /**
     * 使匹配模式的所有缓存失效
     * 注意：这是一个简化实现，实际生产环境可能需要 SCAN 命令
     * @param prefix 键前缀
     */
    static async invalidateByPrefix(prefix) {
        logger_1.logger.debug(`Invalidating cache with prefix: ${prefix}`);
        // 由于 SQLite 环境可能没有 Redis，这里只记录日志
        // 在有 Redis 的环境中，应该使用 SCAN + DEL 命令
    }
    /**
     * 批量获取缓存
     * @param keys 缓存键数组
     * @returns 对应值的数组（不存在的键返回 null）
     */
    static async mget(keys) {
        const results = [];
        for (const key of keys) {
            results.push(await redis_1.cache.get(key));
        }
        return results;
    }
    /**
     * 批量设置缓存
     * @param items 要缓存的项目数组
     */
    static async mset(items) {
        await Promise.all(items.map((item) => redis_1.cache.set(item.key, item.value, item.ttl)));
    }
    /**
     * 检查缓存是否存在
     * @param key 缓存键
     * @returns 是否存在
     */
    static async exists(key) {
        return redis_1.cache.exists(key);
    }
    /**
     * 获取带有统计信息的缓存
     * 用于调试和监控
     */
    static async getWithStats(key) {
        const data = await redis_1.cache.get(key);
        return {
            data,
            fromCache: data !== null,
        };
    }
}
exports.CacheService = CacheService;
// ============================================
// 预定义的缓存键生成器
// ============================================
/**
 * 学生相关缓存键
 */
exports.StudentCacheKeys = {
    profile: (studentId) => cacheKey(exports.CachePrefix.STUDENT, 'profile', studentId),
    progress: (studentId) => cacheKey(exports.CachePrefix.STUDENT, 'progress', studentId),
    skills: (studentId) => cacheKey(exports.CachePrefix.STUDENT, 'skills', studentId),
    achievements: (studentId) => cacheKey(exports.CachePrefix.STUDENT, 'achievements', studentId),
};
/**
 * 班级相关缓存键
 */
exports.ClassCacheKeys = {
    overview: (classId) => cacheKey(exports.CachePrefix.CLASS, 'overview', classId),
    students: (classId) => cacheKey(exports.CachePrefix.CLASS, 'students', classId),
    heatmap: (classId, metric) => cacheKey(exports.CachePrefix.HEATMAP, classId, metric),
};
/**
 * 课程相关缓存键
 */
exports.CourseCacheKeys = {
    structure: () => cacheKey(exports.CachePrefix.COURSE, 'structure'),
    topic: (topicId) => cacheKey(exports.CachePrefix.COURSE, 'topic', topicId),
    recommendations: (studentId) => cacheKey(exports.CachePrefix.COURSE, 'recommendations', studentId),
};
/**
 * 仪表板相关缓存键
 */
exports.DashboardCacheKeys = {
    overview: () => cacheKey(exports.CachePrefix.DASHBOARD, 'overview'),
    knowledgeGraph: () => cacheKey(exports.CachePrefix.DASHBOARD, 'knowledge-graph'),
    studentStats: () => cacheKey(exports.CachePrefix.DASHBOARD, 'student-stats'),
    resourceStats: () => cacheKey(exports.CachePrefix.DASHBOARD, 'resource-stats'),
};
/**
 * 资源相关缓存键
 */
exports.ResourceCacheKeys = {
    list: (category, search) => cacheKey(exports.CachePrefix.RESOURCES, 'list', category || 'all', search || ''),
};
exports.default = CacheService;
//# sourceMappingURL=cache.js.map