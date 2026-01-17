import { RedisClientType } from 'redis';
export declare function connectRedis(): Promise<RedisClientType>;
export declare function getRedisClient(): RedisClientType;
export declare function disconnectRedis(): Promise<void>;
export declare const cache: {
    get<T>(key: string): Promise<T | null>;
    set(key: string, value: any, ttlSeconds?: number): Promise<void>;
    del(key: string): Promise<void>;
    exists(key: string): Promise<boolean>;
};
//# sourceMappingURL=redis.d.ts.map