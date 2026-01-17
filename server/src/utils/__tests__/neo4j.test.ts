/**
 * Neo4j 连接管理模块单元测试
 */

// Mock neo4j-driver before importing the module
const mockSessionClose = jest.fn().mockResolvedValue(undefined)
const mockSessionRun = jest.fn()
const mockSessionExecuteRead = jest.fn()
const mockSessionExecuteWrite = jest.fn()

const mockSession = {
  run: mockSessionRun,
  close: mockSessionClose,
  executeRead: mockSessionExecuteRead,
  executeWrite: mockSessionExecuteWrite
}

const mockDriverClose = jest.fn().mockResolvedValue(undefined)
const mockDriverSession = jest.fn().mockReturnValue(mockSession)

const mockDriver = {
  session: mockDriverSession,
  close: mockDriverClose,
  verifyConnectivity: jest.fn().mockResolvedValue(undefined)
}

jest.mock('neo4j-driver', () => ({
  driver: jest.fn().mockReturnValue(mockDriver),
  auth: {
    basic: jest.fn().mockReturnValue({ scheme: 'basic' })
  },
  session: {
    READ: 'READ',
    WRITE: 'WRITE'
  },
  isInt: jest.fn().mockReturnValue(false)
}))

describe('Neo4j Connection Module', () => {
  const originalEnv = process.env
  let neo4jModule: any

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks()
    mockSessionRun.mockReset()
    mockSessionClose.mockReset().mockResolvedValue(undefined)
    mockDriverClose.mockReset().mockResolvedValue(undefined)
    mockDriverSession.mockReset().mockReturnValue(mockSession)
    
    // Reset module cache to get fresh instance
    jest.resetModules()
    
    // Set test environment variables
    process.env = {
      ...originalEnv,
      NEO4J_URI: 'neo4j+s://test.databases.neo4j.io',
      NEO4J_USER: 'neo4j',
      NEO4J_PASSWORD: 'testpassword',
      NEO4J_DATABASE: 'neo4j',
      NODE_ENV: 'test'
    }
    
    // Re-import module after resetting
    neo4jModule = require('../neo4j')
  })

  afterEach(async () => {
    process.env = originalEnv
    if (neo4jModule) {
      await neo4jModule.closeNeo4j()
    }
  })

  describe('initNeo4jDriver', () => {
    it('should initialize driver with correct configuration', () => {
      const neo4j = require('neo4j-driver')
      const driver = neo4jModule.initNeo4jDriver()
      
      expect(neo4j.driver).toHaveBeenCalledWith(
        'neo4j+s://test.databases.neo4j.io',
        expect.any(Object),
        expect.objectContaining({
          maxConnectionPoolSize: 50,
          connectionAcquisitionTimeout: 30000
        })
      )
      expect(driver).toBeDefined()
    })

    it('should return same driver instance on multiple calls', () => {
      const driver1 = neo4jModule.initNeo4jDriver()
      const driver2 = neo4jModule.initNeo4jDriver()
      
      expect(driver1).toBe(driver2)
    })
  })

  describe('getDriver', () => {
    it('should return driver instance', () => {
      const driver = neo4jModule.getDriver()
      expect(driver).toBeDefined()
    })

    it('should initialize driver if not already initialized', () => {
      const neo4j = require('neo4j-driver')
      neo4jModule.getDriver()
      
      expect(neo4j.driver).toHaveBeenCalled()
    })
  })

  describe('getSession', () => {
    it('should create READ session by default', () => {
      neo4jModule.getDriver()
      neo4jModule.getSession()
      
      expect(mockDriverSession).toHaveBeenCalledWith(
        expect.objectContaining({
          database: 'neo4j',
          defaultAccessMode: 'READ'
        })
      )
    })

    it('should create WRITE session when specified', () => {
      neo4jModule.getDriver()
      neo4jModule.getSession('WRITE')
      
      expect(mockDriverSession).toHaveBeenCalledWith(
        expect.objectContaining({
          defaultAccessMode: 'WRITE'
        })
      )
    })
  })

  describe('closeNeo4j', () => {
    it('should close driver connection', async () => {
      neo4jModule.getDriver()
      await neo4jModule.closeNeo4j()
      
      expect(mockDriverClose).toHaveBeenCalled()
    })

    it('should handle multiple close calls gracefully', async () => {
      neo4jModule.getDriver()
      await neo4jModule.closeNeo4j()
      await neo4jModule.closeNeo4j() // Should not throw
    })
  })

  describe('healthCheck', () => {
    it('should return true when connection is healthy', async () => {
      mockSessionRun.mockResolvedValue({
        records: [{
          get: jest.fn().mockReturnValue({ toNumber: () => 1 })
        }]
      })
      
      const result = await neo4jModule.healthCheck()
      
      expect(result).toBe(true)
      expect(mockSessionRun).toHaveBeenCalledWith('RETURN 1 as health')
      expect(mockSessionClose).toHaveBeenCalled()
    })

    it('should return false when connection fails', async () => {
      mockSessionRun.mockRejectedValue(new Error('Connection failed'))
      
      const result = await neo4jModule.healthCheck()
      
      expect(result).toBe(false)
    })

    it('should close session even on error', async () => {
      mockSessionRun.mockRejectedValue(new Error('Connection failed'))
      
      await neo4jModule.healthCheck()
      
      expect(mockSessionClose).toHaveBeenCalled()
    })
  })

  describe('runQuery', () => {
    it('should execute query and return results', async () => {
      mockSessionRun.mockResolvedValue({
        records: [{
          keys: ['name', 'age'],
          get: jest.fn()
            .mockReturnValueOnce('Alice')
            .mockReturnValueOnce(30)
        }]
      })
      
      const results = await neo4jModule.runQuery('MATCH (n) RETURN n.name as name, n.age as age')
      
      expect(results).toHaveLength(1)
      expect(mockSessionClose).toHaveBeenCalled()
    })

    it('should pass parameters to query', async () => {
      mockSessionRun.mockResolvedValue({ records: [] })
      
      await neo4jModule.runQuery('MATCH (n {id: $id}) RETURN n', { id: '123' })
      
      expect(mockSessionRun).toHaveBeenCalledWith(
        'MATCH (n {id: $id}) RETURN n',
        { id: '123' }
      )
    })

    it('should use WRITE mode when specified', async () => {
      mockSessionRun.mockResolvedValue({ records: [] })
      
      await neo4jModule.runQuery('CREATE (n:Test)', {}, 'WRITE')
      
      expect(mockDriverSession).toHaveBeenCalledWith(
        expect.objectContaining({
          defaultAccessMode: 'WRITE'
        })
      )
    })
  })
})

describe('Neo4j Configuration Validation', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.resetModules()
    jest.clearAllMocks()
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('should throw error when NEO4J_URI is missing', () => {
    process.env.NEO4J_USER = 'neo4j'
    process.env.NEO4J_PASSWORD = 'password'
    delete process.env.NEO4J_URI
    
    const { initNeo4jDriver } = require('../neo4j')
    expect(() => initNeo4jDriver()).toThrow('Neo4j configuration missing')
  })

  it('should throw error when NEO4J_USER is missing', () => {
    process.env.NEO4J_URI = 'neo4j+s://test.neo4j.io'
    process.env.NEO4J_PASSWORD = 'password'
    delete process.env.NEO4J_USER
    
    const { initNeo4jDriver } = require('../neo4j')
    expect(() => initNeo4jDriver()).toThrow('Neo4j configuration missing')
  })

  it('should throw error when NEO4J_PASSWORD is missing', () => {
    process.env.NEO4J_URI = 'neo4j+s://test.neo4j.io'
    process.env.NEO4J_USER = 'neo4j'
    delete process.env.NEO4J_PASSWORD
    
    const { initNeo4jDriver } = require('../neo4j')
    expect(() => initNeo4jDriver()).toThrow('Neo4j configuration missing')
  })

  it('should use default database when NEO4J_DATABASE is not set', () => {
    process.env.NEO4J_URI = 'neo4j+s://test.neo4j.io'
    process.env.NEO4J_USER = 'neo4j'
    process.env.NEO4J_PASSWORD = 'password'
    delete process.env.NEO4J_DATABASE
    
    const { getSession } = require('../neo4j')
    
    getSession()
    
    expect(mockDriverSession).toHaveBeenCalledWith(
      expect.objectContaining({
        database: 'neo4j'
      })
    )
  })
})
