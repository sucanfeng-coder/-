/**
 * Neo4j 连接管理模块
 * 支持 Neo4j Aura 云服务和本地 Neo4j 实例
 */
import neo4j, { Driver, Session } from 'neo4j-driver';
/**
 * 初始化 Neo4j 驱动
 */
export declare function initNeo4jDriver(): Driver;
/**
 * 获取 Neo4j 驱动实例
 */
export declare function getDriver(): Driver;
/**
 * 获取 Neo4j 会话
 * @param mode 会话模式：READ 或 WRITE
 */
export declare function getSession(mode?: 'READ' | 'WRITE'): Session;
/**
 * 关闭 Neo4j 连接
 */
export declare function closeNeo4j(): Promise<void>;
/**
 * 健康检查 - 验证 Neo4j 连接是否正常
 */
export declare function healthCheck(): Promise<boolean>;
/**
 * 执行 Cypher 查询的辅助函数
 * @param cypher Cypher 查询语句
 * @param params 查询参数
 * @param mode 会话模式
 */
export declare function runQuery<T = any>(cypher: string, params?: Record<string, any>, mode?: 'READ' | 'WRITE'): Promise<T[]>;
/**
 * 执行写入事务
 * @param work 事务工作函数
 */
export declare function writeTransaction<T>(work: (tx: any) => Promise<T>): Promise<T>;
/**
 * 执行读取事务
 * @param work 事务工作函数
 */
export declare function readTransaction<T>(work: (tx: any) => Promise<T>): Promise<T>;
export { neo4j };
//# sourceMappingURL=neo4j.d.ts.map