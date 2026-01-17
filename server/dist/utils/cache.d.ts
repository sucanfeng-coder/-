/**
 * 缓存服务 - 增强的 Redis 缓存功能
 * 提供更高级的缓存操作，包括键生成、TTL 管理和批量操作
 */
/**
 * 缓存 TTL 配置（单位：秒）
 */
export declare const CacheTTL: {
    /** 学生档案数据 - 1小时 */
    readonly STUDENT_PROFILE: 3600;
    /** 班级概览数据 - 30分钟 */
    readonly CLASS_OVERVIEW: 1800;
    /** 课程结构数据 - 24小时 */
    readonly COURSE_STRUCTURE: 86400;
    /** 学习进度数据 - 5分钟 */
    readonly LEARNING_PROGRESS: 300;
    /** 热力图数据 - 10分钟 */
    readonly HEATMAP: 600;
    /** 统计数据 - 15分钟 */
    readonly STATS: 900;
    /** 资源列表 - 1小时 */
    readonly RESOURCES: 3600;
};
/**
 * 缓存键前缀
 */
export declare const CachePrefix: {
    readonly STUDENT: "student";
    readonly CLASS: "class";
    readonly COURSE: "course";
    readonly PROGRESS: "progress";
    readonly HEATMAP: "heatmap";
    readonly STATS: "stats";
    readonly RESOURCES: "resources";
    readonly DASHBOARD: "dashboard";
};
/**
 * 生成缓存键
 * @param prefix 前缀
 * @param parts 键的组成部分
 * @returns 格式化的缓存键
 */
export declare function cacheKey(prefix: string, ...parts: (string | number)[]): string;
/**
 * 缓存服务类 - 提供高级缓存操作
 */
export declare class CacheService {
    /**
     * 获取缓存，如果不存在则执行 fetcher 获取数据并缓存
     * @param key 缓存键
     * @param fetcher 数据获取函数
     * @param ttl 过期时间（秒）
     * @returns 缓存或新获取的数据
     */
    static getOrSet<T>(key: string, fetcher: () => Promise<T>, ttl?: number): Promise<T>;
    /**
     * 使特定键的缓存失效
     * @param key 缓存键
     */
    static invalidate(key: string): Promise<void>;
    /**
     * 使匹配模式的所有缓存失效
     * 注意：这是一个简化实现，实际生产环境可能需要 SCAN 命令
     * @param prefix 键前缀
     */
    static invalidateByPrefix(prefix: string): Promise<void>;
    /**
     * 批量获取缓存
     * @param keys 缓存键数组
     * @returns 对应值的数组（不存在的键返回 null）
     */
    static mget<T>(keys: string[]): Promise<(T | null)[]>;
    /**
     * 批量设置缓存
     * @param items 要缓存的项目数组
     */
    static mset(items: Array<{
        key: string;
        value: unknown;
        ttl?: number;
    }>): Promise<void>;
    /**
     * 检查缓存是否存在
     * @param key 缓存键
     * @returns 是否存在
     */
    static exists(key: string): Promise<boolean>;
    /**
     * 获取带有统计信息的缓存
     * 用于调试和监控
     */
    static getWithStats<T>(key: string): Promise<{
        data: T | null;
        fromCache: boolean;
    }>;
}
/**
 * 学生相关缓存键
 */
export declare const StudentCacheKeys: {
    profile: (studentId: string) => string;
    progress: (studentId: string) => string;
    skills: (studentId: string) => string;
    achievements: (studentId: string) => string;
};
/**
 * 班级相关缓存键
 */
export declare const ClassCacheKeys: {
    overview: (classId: string) => string;
    students: (classId: string) => string;
    heatmap: (classId: string, metric: string) => string;
};
/**
 * 课程相关缓存键
 */
export declare const CourseCacheKeys: {
    structure: () => string;
    topic: (topicId: string) => string;
    recommendations: (studentId: string) => string;
};
/**
 * 仪表板相关缓存键
 */
export declare const DashboardCacheKeys: {
    overview: () => string;
    knowledgeGraph: () => string;
    studentStats: () => string;
    resourceStats: () => string;
};
/**
 * 资源相关缓存键
 */
export declare const ResourceCacheKeys: {
    list: (category?: string, search?: string) => string;
};
export default CacheService;
//# sourceMappingURL=cache.d.ts.map