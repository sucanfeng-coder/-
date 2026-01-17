/**
 * 技能图谱服务属性测试
 * 验证技能图谱数据完整性和班级热力图计算准确性
 */
import * as fc from 'fast-check'
import * as skillGraphService from '../skill-graph.service'
import { runQuery, closeNeo4j } from '../../utils/neo4j'
import { prisma } from '../../utils/database'

// Mock Neo4j
jest.mock('../../utils/neo4j', () => ({
  runQuery: jest.fn(),
  closeNeo4j: jest.fn()
}))

// Mock Prisma
jest.mock('../../utils/database', () => ({
  prisma: {
    skillMastery: {
      findMany: jest.fn()
    }
  }
}))

const mockedRunQuery = runQuery as jest.MockedFunction<typeof runQuery>
const mockedPrismaFindMany = prisma.skillMastery.findMany as jest.Mock

describe('Skill Graph Service Property Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterAll(async () => {
    await closeNeo4j()
  })

  // 生成随机技能数据
  const skillArbitrary = fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    level: fc.constantFrom('beginner', 'intermediate', 'advanced'),
    description: fc.string({ maxLength: 200 })
  })

  // 生成随机掌握度 (0-1)
  const masteryArbitrary = fc.float({ min: 0, max: 1, noNaN: true })

  // 生成随机学生ID
  const studentIdArbitrary = fc.uuid()

  // 生成随机技能图谱数据（用于 Neo4j mock）
  const skillGraphNeo4jDataArbitrary = fc.array(
    fc.record({
      skill: skillArbitrary,
      prereqIds: fc.array(fc.uuid(), { maxLength: 3 }),
      contributesToIds: fc.array(fc.uuid(), { maxLength: 3 }),
      relatedIds: fc.array(fc.uuid(), { maxLength: 3 })
    }),
    { minLength: 1, maxLength: 20 }
  )

  // 生成随机掌握度记录（用于 SQLite mock）
  const masteryRecordArbitrary = (skillIds: string[]) => fc.array(
    fc.record({
      userId: fc.uuid(),
      skillId: fc.constantFrom(...skillIds),
      mastery: masteryArbitrary
    }),
    { minLength: 0, maxLength: skillIds.length * 2 }
  )

  /**
   * 属性3: 技能图谱数据完整性
   * 验证返回的图谱包含所有 MASTERS 关系
   */
  describe('Property 3: Skill Graph Data Completeness', () => {
    it('should include all skills in the graph nodes', async () => {
      await fc.assert(
        fc.asyncProperty(
          studentIdArbitrary,
          skillGraphNeo4jDataArbitrary,
          async (studentId, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // Mock SQLite 返回空掌握度
            mockedPrismaFindMany.mockResolvedValueOnce([])
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const graph = await skillGraphService.getStudentSkillGraph(studentId)

            // 验证所有技能都在节点中
            const nodeIds = new Set(graph.nodes.map(n => n.id))
            for (const data of neo4jData) {
              expect(nodeIds.has(data.skill.id)).toBe(true)
            }

            // 验证节点数量与技能数量一致
            expect(graph.nodes.length).toBe(neo4jData.length)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should correctly set mastery values for all nodes', async () => {
      await fc.assert(
        fc.asyncProperty(
          studentIdArbitrary,
          skillGraphNeo4jDataArbitrary,
          async (studentId, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // 生成随机掌握度记录
            const masteryRecords = skillIds.map(skillId => ({
              userId: studentId,
              skillId,
              mastery: Math.random()
            }))
            
            // Mock SQLite 返回掌握度
            mockedPrismaFindMany.mockResolvedValueOnce(masteryRecords)
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const graph = await skillGraphService.getStudentSkillGraph(studentId)

            // 创建技能ID到掌握度的映射
            const masteryMap = new Map(
              masteryRecords.map(r => [r.skillId, r.mastery])
            )

            // 验证每个节点的掌握度正确
            for (const node of graph.nodes) {
              const expectedMastery = masteryMap.get(node.id) ?? 0
              expect(node.mastery).toBeCloseTo(expectedMastery, 5)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should correctly determine skill status based on mastery and prerequisites', async () => {
      await fc.assert(
        fc.asyncProperty(
          studentIdArbitrary,
          skillGraphNeo4jDataArbitrary,
          async (studentId, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // 生成随机掌握度记录
            const masteryRecords = skillIds.map(skillId => ({
              userId: studentId,
              skillId,
              mastery: Math.random()
            }))
            
            // Mock SQLite 返回掌握度
            mockedPrismaFindMany.mockResolvedValueOnce(masteryRecords)
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const graph = await skillGraphService.getStudentSkillGraph(studentId)

            // 创建掌握度映射
            const masteryMap = new Map(
              masteryRecords.map(r => [r.skillId, r.mastery])
            )

            for (const node of graph.nodes) {
              const mastery = masteryMap.get(node.id) || 0
              const skillDataItem = neo4jData.find(d => d.skill.id === node.id)
              const prereqIds = skillDataItem?.prereqIds || []

              if (mastery >= 0.6) {
                expect(node.status).toBe('mastered')
              } else if (mastery > 0) {
                expect(node.status).toBe('learning')
              } else {
                // 检查前置条件
                const prereqsMet = prereqIds.every(prereqId => {
                  const prereqMastery = masteryMap.get(prereqId) || 0
                  return prereqMastery >= 0.6
                })
                
                if (prereqsMet || prereqIds.length === 0) {
                  expect(node.status).toBe('available')
                } else {
                  expect(node.status).toBe('locked')
                }
              }
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should include all prerequisite edges', async () => {
      await fc.assert(
        fc.asyncProperty(
          studentIdArbitrary,
          skillGraphNeo4jDataArbitrary,
          async (studentId, neo4jData) => {
            // Mock SQLite 返回空掌握度
            mockedPrismaFindMany.mockResolvedValueOnce([])
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const graph = await skillGraphService.getStudentSkillGraph(studentId)

            // 收集所有预期的前置依赖边
            const expectedPrereqEdges = new Set<string>()
            for (const data of neo4jData) {
              for (const prereqId of data.prereqIds || []) {
                expectedPrereqEdges.add(`${prereqId}->${data.skill.id}`)
              }
            }

            // 收集实际的前置依赖边
            const actualPrereqEdges = new Set(
              graph.edges
                .filter(e => e.type === 'prereq')
                .map(e => `${e.source}->${e.target}`)
            )

            // 验证所有预期的边都存在
            for (const edge of expectedPrereqEdges) {
              expect(actualPrereqEdges.has(edge)).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })


  /**
   * 属性4: 班级热力图计算准确性
   * 验证平均掌握度计算正确，薄弱技能识别正确
   */
  describe('Property 4: Class Heatmap Calculation Accuracy', () => {
    // 生成班级热力图测试数据（Neo4j 返回的技能和错误）
    const heatmapNeo4jDataArbitrary = fc.array(
      fc.record({
        skill: skillArbitrary,
        commonMistakes: fc.array(
          fc.record({
            id: fc.uuid(),
            name: fc.string({ minLength: 1, maxLength: 50 }),
            category: fc.string({ maxLength: 30 }),
            description: fc.string({ maxLength: 200 })
          }),
          { maxLength: 3 }
        )
      }),
      { minLength: 1, maxLength: 15 }
    )

    it('should include all skills in the heatmap', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(fc.uuid(), { minLength: 1, maxLength: 10 }),
          heatmapNeo4jDataArbitrary,
          async (classId, studentIds, neo4jData) => {
            // Mock SQLite 返回空掌握度
            mockedPrismaFindMany.mockResolvedValueOnce([])
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds)

            // 验证所有技能都在热力图中
            expect(heatmap.skills.length).toBe(neo4jData.length)
            
            const skillSet = new Set(heatmap.skills)
            for (const data of neo4jData) {
              expect(skillSet.has(data.skill.id)).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should correctly identify weak skills (avgMastery < 0.6)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(fc.uuid(), { minLength: 1, maxLength: 10 }),
          heatmapNeo4jDataArbitrary,
          async (classId, studentIds, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // 生成随机掌握度记录
            const masteryRecords: Array<{ userId: string; skillId: string; mastery: number }> = []
            for (const studentId of studentIds) {
              for (const skillId of skillIds) {
                masteryRecords.push({
                  userId: studentId,
                  skillId,
                  mastery: Math.random()
                })
              }
            }
            
            // Mock SQLite 返回掌握度
            mockedPrismaFindMany.mockResolvedValueOnce(masteryRecords)
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds)

            // 计算预期的薄弱技能（基于实际平均掌握度）
            const expectedWeakSkills: string[] = []
            for (const skillId of skillIds) {
              const skillMasteries = masteryRecords.filter(r => r.skillId === skillId)
              const avgMastery = skillMasteries.length > 0
                ? skillMasteries.reduce((sum, r) => sum + r.mastery, 0) / studentIds.length
                : 0
              if (avgMastery < 0.6) {
                expectedWeakSkills.push(skillId)
              }
            }

            // 验证薄弱技能识别正确
            expect(new Set(heatmap.weakSkills)).toEqual(new Set(expectedWeakSkills))
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should store correct skill details', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(fc.uuid(), { minLength: 1, maxLength: 10 }),
          heatmapNeo4jDataArbitrary,
          async (classId, studentIds, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // 生成随机掌握度记录
            const masteryRecords: Array<{ userId: string; skillId: string; mastery: number }> = []
            for (const studentId of studentIds) {
              for (const skillId of skillIds) {
                masteryRecords.push({
                  userId: studentId,
                  skillId,
                  mastery: Math.random()
                })
              }
            }
            
            // Mock SQLite 返回掌握度
            mockedPrismaFindMany.mockResolvedValueOnce(masteryRecords)
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds)

            // 验证每个技能的详情正确存储
            for (const skillId of skillIds) {
              const details = heatmap.skillDetails.get(skillId)
              expect(details).toBeDefined()
              
              // 计算预期的平均掌握度
              const skillMasteries = masteryRecords.filter(r => r.skillId === skillId)
              const expectedAvgMastery = skillMasteries.length > 0
                ? skillMasteries.reduce((sum, r) => sum + r.mastery, 0) / studentIds.length
                : 0
              
              expect(details!.avgMastery).toBeCloseTo(expectedAvgMastery, 5)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return correct data matrix dimensions', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(fc.uuid(), { minLength: 1, maxLength: 10 }),
          heatmapNeo4jDataArbitrary,
          async (classId, studentIds, neo4jData) => {
            // Mock SQLite 返回空掌握度
            mockedPrismaFindMany.mockResolvedValueOnce([])
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds)

            // 验证数据矩阵维度正确
            expect(heatmap.data.length).toBe(neo4jData.length) // 行数 = 技能数
            
            // 每行的列数应该等于学生数
            for (const row of heatmap.data) {
              expect(row.length).toBe(heatmap.students.length)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return empty heatmap for empty student list', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (classId) => {
            const heatmap = await skillGraphService.getClassHeatmap(classId, [])

            expect(heatmap.skills).toEqual([])
            expect(heatmap.students).toEqual([])
            expect(heatmap.data).toEqual([])
            expect(heatmap.weakSkills).toEqual([])
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle mastery values at boundary conditions', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.array(fc.uuid(), { minLength: 1, maxLength: 5 }),
          fc.array(
            fc.record({
              skill: skillArbitrary,
              commonMistakes: fc.constant([])
            }),
            { minLength: 1, maxLength: 10 }
          ),
          async (classId, studentIds, neo4jData) => {
            const skillIds = neo4jData.map(d => d.skill.id)
            
            // 生成边界值掌握度记录
            const boundaryValues = [0, 0.3, 0.59, 0.6, 0.8, 1]
            const masteryRecords: Array<{ userId: string; skillId: string; mastery: number }> = []
            for (const studentId of studentIds) {
              for (const skillId of skillIds) {
                masteryRecords.push({
                  userId: studentId,
                  skillId,
                  mastery: boundaryValues[Math.floor(Math.random() * boundaryValues.length)]
                })
              }
            }
            
            // Mock SQLite 返回掌握度
            mockedPrismaFindMany.mockResolvedValueOnce(masteryRecords)
            // Mock Neo4j 返回技能数据
            mockedRunQuery.mockResolvedValueOnce(neo4jData)

            const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds)

            // 验证边界值处理正确
            for (const skillId of skillIds) {
              const skillMasteries = masteryRecords.filter(r => r.skillId === skillId)
              const avgMastery = skillMasteries.length > 0
                ? skillMasteries.reduce((sum, r) => sum + r.mastery, 0) / studentIds.length
                : 0
              
              const isWeak = avgMastery < 0.6
              const inWeakList = heatmap.weakSkills.includes(skillId)
              expect(inWeakList).toBe(isWeak)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
