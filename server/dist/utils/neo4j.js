"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.neo4j = void 0;
exports.initNeo4jDriver = initNeo4jDriver;
exports.getDriver = getDriver;
exports.getSession = getSession;
exports.closeNeo4j = closeNeo4j;
exports.healthCheck = healthCheck;
exports.runQuery = runQuery;
exports.writeTransaction = writeTransaction;
exports.readTransaction = readTransaction;
/**
 * Neo4j 连接管理模块
 * 支持 Neo4j Aura 云服务和本地 Neo4j 实例
 */
const neo4j_driver_1 = __importDefault(require("neo4j-driver"));
exports.neo4j = neo4j_driver_1.default;
// 单例驱动实例
let driver = null;
/**
 * 获取 Neo4j 配置
 */
function getConfig() {
    const uri = process.env.NEO4J_URI;
    const username = process.env.NEO4J_USER;
    const password = process.env.NEO4J_PASSWORD;
    const database = process.env.NEO4J_DATABASE || 'neo4j';
    if (!uri || !username || !password) {
        throw new Error('Neo4j configuration missing. Please set NEO4J_URI, NEO4J_USER, and NEO4J_PASSWORD environment variables.');
    }
    return { uri, username, password, database };
}
/**
 * 初始化 Neo4j 驱动
 */
function initNeo4jDriver() {
    if (driver) {
        return driver;
    }
    const config = getConfig();
    driver = neo4j_driver_1.default.driver(config.uri, neo4j_driver_1.default.auth.basic(config.username, config.password), {
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 30000,
        connectionTimeout: 30000,
        maxTransactionRetryTime: 30000,
        logging: {
            level: process.env.NODE_ENV === 'development' ? 'info' : 'warn',
            logger: (level, message) => {
                if (level === 'error') {
                    console.error(`[Neo4j] ${message}`);
                }
                else if (level === 'warn') {
                    console.warn(`[Neo4j] ${message}`);
                }
                else if (process.env.NODE_ENV === 'development') {
                    console.log(`[Neo4j] ${message}`);
                }
            }
        }
    });
    console.log('[Neo4j] Driver initialized');
    return driver;
}
/**
 * 获取 Neo4j 驱动实例
 */
function getDriver() {
    if (!driver) {
        return initNeo4jDriver();
    }
    return driver;
}
/**
 * 获取 Neo4j 会话
 * @param mode 会话模式：READ 或 WRITE
 */
function getSession(mode = 'READ') {
    const d = getDriver();
    const config = getConfig();
    return d.session({
        database: config.database,
        defaultAccessMode: mode === 'READ' ? neo4j_driver_1.default.session.READ : neo4j_driver_1.default.session.WRITE
    });
}
/**
 * 关闭 Neo4j 连接
 */
async function closeNeo4j() {
    if (driver) {
        await driver.close();
        driver = null;
        console.log('[Neo4j] Connection closed');
    }
}
/**
 * 健康检查 - 验证 Neo4j 连接是否正常
 */
async function healthCheck() {
    const session = getSession('READ');
    try {
        const result = await session.run('RETURN 1 as health');
        return result.records.length > 0 && result.records[0].get('health').toNumber() === 1;
    }
    catch (error) {
        console.error('[Neo4j] Health check failed:', error);
        return false;
    }
    finally {
        await session.close();
    }
}
/**
 * 执行 Cypher 查询的辅助函数
 * @param cypher Cypher 查询语句
 * @param params 查询参数
 * @param mode 会话模式
 */
async function runQuery(cypher, params = {}, mode = 'READ') {
    const session = getSession(mode);
    try {
        const result = await session.run(cypher, params);
        return result.records.map(record => {
            const obj = {};
            record.keys.forEach(key => {
                const value = record.get(key);
                // 处理 Neo4j Integer 类型
                if (neo4j_driver_1.default.isInt(value)) {
                    obj[key] = value.toNumber();
                }
                else if (value && typeof value === 'object' && value.properties) {
                    // 处理节点对象
                    obj[key] = convertNeo4jNode(value);
                }
                else {
                    obj[key] = value;
                }
            });
            return obj;
        });
    }
    finally {
        await session.close();
    }
}
/**
 * 转换 Neo4j 节点为普通对象
 */
function convertNeo4jNode(node) {
    if (!node || !node.properties) {
        return node;
    }
    const result = { ...node.properties };
    // 转换所有 Integer 类型
    Object.keys(result).forEach(key => {
        if (neo4j_driver_1.default.isInt(result[key])) {
            result[key] = result[key].toNumber();
        }
    });
    // 添加节点标签
    if (node.labels) {
        result._labels = node.labels;
    }
    return result;
}
/**
 * 执行写入事务
 * @param work 事务工作函数
 */
async function writeTransaction(work) {
    const session = getSession('WRITE');
    try {
        return await session.executeWrite(work);
    }
    finally {
        await session.close();
    }
}
/**
 * 执行读取事务
 * @param work 事务工作函数
 */
async function readTransaction(work) {
    const session = getSession('READ');
    try {
        return await session.executeRead(work);
    }
    finally {
        await session.close();
    }
}
//# sourceMappingURL=neo4j.js.map