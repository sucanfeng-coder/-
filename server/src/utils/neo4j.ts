/**
 * Neo4j 连接管理模块
 * 支持 Neo4j Aura 云服务和本地 Neo4j 实例
 */
import neo4j, { Driver, Session, SessionMode } from 'neo4j-driver'

// Neo4j 配置接口
interface Neo4jConfig {
  uri: string
  username: string
  password: string
  database?: string
}

// 单例驱动实例
let driver: Driver | null = null

/**
 * 获取 Neo4j 配置
 */
function getConfig(): Neo4jConfig {
  const uri = process.env.NEO4J_URI
  const username = process.env.NEO4J_USER
  const password = process.env.NEO4J_PASSWORD
  const database = process.env.NEO4J_DATABASE || 'neo4j'

  if (!uri || !username || !password) {
    throw new Error(
      'Neo4j configuration missing. Please set NEO4J_URI, NEO4J_USER, and NEO4J_PASSWORD environment variables.'
    )
  }

  return { uri, username, password, database }
}

/**
 * 初始化 Neo4j 驱动
 */
export function initNeo4jDriver(): Driver {
  if (driver) {
    return driver
  }

  const config = getConfig()
  
  driver = neo4j.driver(
    config.uri,
    neo4j.auth.basic(config.username, config.password),
    {
      maxConnectionPoolSize: 50,
      connectionAcquisitionTimeout: 30000,
      connectionTimeout: 30000,
      maxTransactionRetryTime: 30000,
      logging: {
        level: process.env.NODE_ENV === 'development' ? 'info' : 'warn',
        logger: (level, message) => {
          if (level === 'error') {
            console.error(`[Neo4j] ${message}`)
          } else if (level === 'warn') {
            console.warn(`[Neo4j] ${message}`)
          } else if (process.env.NODE_ENV === 'development') {
            console.log(`[Neo4j] ${message}`)
          }
        }
      }
    }
  )

  console.log('[Neo4j] Driver initialized')
  return driver
}

/**
 * 获取 Neo4j 驱动实例
 */
export function getDriver(): Driver {
  if (!driver) {
    return initNeo4jDriver()
  }
  return driver
}

/**
 * 获取 Neo4j 会话
 * @param mode 会话模式：READ 或 WRITE
 */
export function getSession(mode: 'READ' | 'WRITE' = 'READ'): Session {
  const d = getDriver()
  const config = getConfig()
  
  return d.session({
    database: config.database,
    defaultAccessMode: mode === 'READ' ? neo4j.session.READ : neo4j.session.WRITE
  })
}

/**
 * 关闭 Neo4j 连接
 */
export async function closeNeo4j(): Promise<void> {
  if (driver) {
    await driver.close()
    driver = null
    console.log('[Neo4j] Connection closed')
  }
}

/**
 * 健康检查 - 验证 Neo4j 连接是否正常
 */
export async function healthCheck(): Promise<boolean> {
  const session = getSession('READ')
  try {
    const result = await session.run('RETURN 1 as health')
    return result.records.length > 0 && result.records[0].get('health').toNumber() === 1
  } catch (error) {
    console.error('[Neo4j] Health check failed:', error)
    return false
  } finally {
    await session.close()
  }
}

/**
 * 执行 Cypher 查询的辅助函数
 * @param cypher Cypher 查询语句
 * @param params 查询参数
 * @param mode 会话模式
 */
export async function runQuery<T = any>(
  cypher: string,
  params: Record<string, any> = {},
  mode: 'READ' | 'WRITE' = 'READ'
): Promise<T[]> {
  const session = getSession(mode)
  try {
    const result = await session.run(cypher, params)
    return result.records.map(record => {
      const obj: any = {}
      record.keys.forEach(key => {
        const value = record.get(key)
        // 处理 Neo4j Integer 类型
        if (neo4j.isInt(value)) {
          obj[key] = value.toNumber()
        } else if (value && typeof value === 'object' && value.properties) {
          // 处理节点对象
          obj[key] = convertNeo4jNode(value)
        } else {
          obj[key] = value
        }
      })
      return obj as T
    })
  } finally {
    await session.close()
  }
}

/**
 * 转换 Neo4j 节点为普通对象
 */
function convertNeo4jNode(node: any): any {
  if (!node || !node.properties) {
    return node
  }
  
  const result: any = { ...node.properties }
  
  // 转换所有 Integer 类型
  Object.keys(result).forEach(key => {
    if (neo4j.isInt(result[key])) {
      result[key] = result[key].toNumber()
    }
  })
  
  // 添加节点标签
  if (node.labels) {
    result._labels = node.labels
  }
  
  return result
}

/**
 * 执行写入事务
 * @param work 事务工作函数
 */
export async function writeTransaction<T>(
  work: (tx: any) => Promise<T>
): Promise<T> {
  const session = getSession('WRITE')
  try {
    return await session.executeWrite(work)
  } finally {
    await session.close()
  }
}

/**
 * 执行读取事务
 * @param work 事务工作函数
 */
export async function readTransaction<T>(
  work: (tx: any) => Promise<T>
): Promise<T> {
  const session = getSession('READ')
  try {
    return await session.executeRead(work)
  } finally {
    await session.close()
  }
}

// 导出 neo4j 模块以便使用其类型和工具函数
export { neo4j }
