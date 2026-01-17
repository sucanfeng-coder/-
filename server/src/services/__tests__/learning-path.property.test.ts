/**
 * 学习路径推荐服务属性测试
 * 
 * Feature: neo4j-knowledge-graph-integration
 * Property 1: 学习路径推荐正确性
 * Validates: Requirements 1.1, 1.2, 1.3
 * 
 * 对于任意技能图谱和学生掌握数据，生成的学习路径中的每个推荐技能都应该满足：
 * (1) 该技能未被学生掌握
 * (2) 该技能的所有前置技能都已被学生掌握（mastery > 阈值）
 */
import * as fc from 'fast-check'
import * as learningPathService from '../learning-path.service'
import { runQuery, closeNeo4j } from '../../utils/neo4j'
import { prisma } from '../../utils/database'

// Mock Neo4j
jest.mock('../../utils/neo4j', () => ({
  runQuery: jest.fn(),
  readTransaction: jest.fn(),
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
const mockedPrismaSkillMastery = prisma.skillMastery as jest.Mocked<typeof prisma.skillMastery>

// 掌握度阈值
const MASTERY_THRESHOLD = 0.6

// ============ 数据生成器 ============

/**
 * 技能生成器
 */
const skillArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 30 }),
  level: fc.constantFrom('初级', '中级', '高级') as fc.Arbitrary<'初级' | '中级' | '高级'>,
  description: fc.string({ maxLength: 100 })
})

/**
 * 技能图谱生成器（包含技能和前置依赖关系）
 */
const skillGraphArbitrary = fc.array(skillArbitrary, { minLength: 3, maxLength: 10 })
  .chain(skills => {
    // 生成前置依赖关系（确保无环）
    const prereqArbitrary = fc.array(
      fc.tuple(
        fc.integer({ min: 1, max: skills.length - 1 }), // 技能索引（排除第一个）
        fc.integer({ min: 0, max: skills.length - 2 })  // 前置技能索引（必须小于当前）
      ).filter(([skillIdx, prereqIdx]) => prereqIdx < skillIdx),
      { maxLength: skills.length }
    )
    
    return prereqArbitrary.map(prereqs => {
      const prereqMap = new Map<string, string[]>()
      
      for (const [skillIdx, prereqIdx] of prereqs) {
        const skillId = skills[skillIdx].id
        const prereqId = skills[prereqIdx].id
        
        if (!prereqMap.has(skillId)) {
          prereqMap.set(skillId, [])
        }
        prereqMap.get(skillId)!.push(prereqId)
      }
      
      return { skills, prereqMap }
    })
  })

/**
 * 学生掌握数据生成器
 */
const masteryDataArbitrary = (skillIds: string[]) => 
  fc.array(
    fc.record({
      skillId: fc.constantFrom(...skillIds),
      mastery: fc.float({ min: 0, max: 1, noNaN: true })
    }),
    { maxLength: skillIds.length }
  ).map(masteries => {
    // 去重，保留最后一个
    const masteryMap = new Map<string, number>()
    for (const m of masteries) {
      masteryMap.set(m.skillId, m.mastery)
    }
    return masteryMap
  })

// ============ 纯函数实现（用于测试） ============

interface Skill {
  id: string
  name: string
  level: '初级' | '中级' | '高级'
  description: string
}

interface SkillGraph {
  skills: Skill[]
  prereqMap: Map<string, string[]>
}

/**
 * 获取推荐的下一步学习技能（纯函数实现）
 */
function getRecommendedNextSkills(
  graph: SkillGraph,
  masteryMap: Map<string, number>
): Skill[] {
  const { skills, prereqMap } = graph
  
  // 获取已掌握的技能ID
  const masteredSkillIds = new Set<string>()
  masteryMap.forEach((mastery, skillId) => {
    if (mastery >= MASTERY_THRESHOLD) {
      masteredSkillIds.add(skillId)
    }
  })
  
  // 筛选推荐技能
  const recommended: Skill[] = []
  
  for (const skill of skills) {
    // 跳过已掌握的技能
    if (masteredSkillIds.has(skill.id)) {
      continue
    }
    
    // 检查前置条件
    const prereqs = prereqMap.get(skill.id) || []
    const allPrereqsMet = prereqs.every(prereqId => masteredSkillIds.has(prereqId))
    
    if (allPrereqsMet) {
      recommended.push(skill)
    }
  }
  
  return recommended
}

/**
 * 检查技能是否已被掌握
 */
function isSkillMastered(skillId: string, masteryMap: Map<string, number>): boolean {
  const mastery = masteryMap.get(skillId) || 0
  return mastery >= MASTERY_THRESHOLD
}

/**
 * 检查技能的所有前置条件是否满足
 */
function arePrerequisitesMet(
  skillId: string,
  prereqMap: Map<string, string[]>,
  masteryMap: Map<string, number>
): boolean {
  const prereqs = prereqMap.get(skillId) || []
  return prereqs.every(prereqId => isSkillMastered(prereqId, masteryMap))
}

// ============ 属性测试 ============

describe('Learning Path Recommendation Properties', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterAll(async () => {
    await closeNeo4j()
  })

  /**
   * Property 1: 学习路径推荐正确性
   */
  it('Property 1: 推荐的技能应该未被掌握且前置条件满足', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary.chain(graph => 
          masteryDataArbitrary(graph.skills.map(s => s.id)).map(masteryMap => ({
            graph,
            masteryMap
          }))
        ),
        ({ graph, masteryMap }) => {
          const recommended = getRecommendedNextSkills(graph, masteryMap)
          
          for (const skill of recommended) {
            const isMastered = isSkillMastered(skill.id, masteryMap)
            if (isMastered) return false
            
            const prereqsMet = arePrerequisitesMet(skill.id, graph.prereqMap, masteryMap)
            if (!prereqsMet) return false
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 1.1: 已掌握的技能不应该出现在推荐列表中', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary.chain(graph => 
          masteryDataArbitrary(graph.skills.map(s => s.id)).map(masteryMap => ({
            graph,
            masteryMap
          }))
        ),
        ({ graph, masteryMap }) => {
          const recommended = getRecommendedNextSkills(graph, masteryMap)
          const recommendedIds = new Set(recommended.map(s => s.id))
          
          let valid = true
          masteryMap.forEach((mastery, skillId) => {
            if (mastery >= MASTERY_THRESHOLD && recommendedIds.has(skillId)) {
              valid = false
            }
          })
          
          return valid
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 1.2: 前置条件未满足的技能不应该出现在推荐列表中', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary.chain(graph => 
          masteryDataArbitrary(graph.skills.map(s => s.id)).map(masteryMap => ({
            graph,
            masteryMap
          }))
        ),
        ({ graph, masteryMap }) => {
          const recommended = getRecommendedNextSkills(graph, masteryMap)
          
          for (const skill of recommended) {
            const prereqs = graph.prereqMap.get(skill.id) || []
            
            for (const prereqId of prereqs) {
              const prereqMastery = masteryMap.get(prereqId) || 0
              if (prereqMastery < MASTERY_THRESHOLD) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 1.3: 没有前置依赖的未掌握技能应该可以被推荐', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary.chain(graph => 
          masteryDataArbitrary(graph.skills.map(s => s.id)).map(masteryMap => ({
            graph,
            masteryMap
          }))
        ),
        ({ graph, masteryMap }) => {
          const recommended = getRecommendedNextSkills(graph, masteryMap)
          const recommendedIds = new Set(recommended.map(s => s.id))
          
          for (const skill of graph.skills) {
            const prereqs = graph.prereqMap.get(skill.id) || []
            const isMastered = isSkillMastered(skill.id, masteryMap)
            
            if (prereqs.length === 0 && !isMastered) {
              if (!recommendedIds.has(skill.id)) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 1.4: 所有满足条件的技能都应该被推荐', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary.chain(graph => 
          masteryDataArbitrary(graph.skills.map(s => s.id)).map(masteryMap => ({
            graph,
            masteryMap
          }))
        ),
        ({ graph, masteryMap }) => {
          const recommended = getRecommendedNextSkills(graph, masteryMap)
          const recommendedIds = new Set(recommended.map(s => s.id))
          
          for (const skill of graph.skills) {
            const isMastered = isSkillMastered(skill.id, masteryMap)
            const prereqsMet = arePrerequisitesMet(skill.id, graph.prereqMap, masteryMap)
            
            if (!isMastered && prereqsMet) {
              if (!recommendedIds.has(skill.id)) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})


describe('Prerequisite Chain Properties', () => {
  it('前置依赖链应该包含所有传递依赖', () => {
    fc.assert(
      fc.property(
        skillGraphArbitrary,
        (graph) => {
          for (const skill of graph.skills) {
            const allPrereqs = getAllPrerequisites(skill.id, graph.prereqMap)
            const directPrereqs = graph.prereqMap.get(skill.id) || []
            
            for (const prereqId of directPrereqs) {
              if (!allPrereqs.has(prereqId)) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})

function getAllPrerequisites(
  skillId: string,
  prereqMap: Map<string, string[]>,
  visited: Set<string> = new Set()
): Set<string> {
  const result = new Set<string>()
  
  if (visited.has(skillId)) {
    return result
  }
  visited.add(skillId)
  
  const directPrereqs = prereqMap.get(skillId) || []
  
  for (const prereqId of directPrereqs) {
    result.add(prereqId)
    
    const transitivePrereqs = getAllPrerequisites(prereqId, prereqMap, visited)
    transitivePrereqs.forEach(id => result.add(id))
  }
  
  return result
}

/**
 * 属性6: 能力-练习推荐正确性
 */
describe('Property 6: Ability-Drill Recommendation Correctness', () => {
  const abilityArbitrary = fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    description: fc.string({ maxLength: 200 })
  })

  const drillArbitrary = fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    duration_min: fc.integer({ min: 5, max: 60 }),
    intensity: fc.constantFrom('低', '中', '高'),
    setup: fc.string({ maxLength: 200 })
  })

  it('should return ability drills with correct structure', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        abilityArbitrary,
        fc.array(skillArbitrary, { minLength: 0, maxLength: 5 }),
        fc.array(
          fc.record({
            drill: drillArbitrary,
            skillCount: fc.integer({ min: 1, max: 5 })
          }),
          { minLength: 0, maxLength: 5 }
        ),
        async (abilityId, ability, skills, drillData) => {
          mockedRunQuery.mockClear()
          
          mockedRunQuery.mockResolvedValueOnce([{
            ability: { ...ability, id: abilityId },
            skills,
            drillData
          }])

          const result = await learningPathService.getAbilityDrills(abilityId)

          expect(result.ability).toBeDefined()
          expect(result.ability.id).toBe(abilityId)
          expect(Array.isArray(result.relatedSkills)).toBe(true)
          expect(Array.isArray(result.recommendedDrills)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should calculate relevance scores correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        abilityArbitrary,
        fc.array(skillArbitrary, { minLength: 1, maxLength: 5 }),
        fc.array(
          fc.record({
            drill: drillArbitrary,
            skillCount: fc.integer({ min: 1, max: 5 })
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (abilityId, ability, skills, drillData) => {
          mockedRunQuery.mockClear()
          
          mockedRunQuery.mockResolvedValueOnce([{
            ability: { ...ability, id: abilityId },
            skills,
            drillData
          }])

          const result = await learningPathService.getAbilityDrills(abilityId)

          for (const drill of result.recommendedDrills) {
            expect(drill.relevanceScore).toBeGreaterThanOrEqual(0)
            expect(drill.relevanceScore).toBeLessThanOrEqual(1)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should sort drills by relevance score descending', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        abilityArbitrary,
        fc.array(skillArbitrary, { minLength: 2, maxLength: 5 }),
        fc.array(
          fc.record({
            drill: drillArbitrary,
            skillCount: fc.integer({ min: 1, max: 5 })
          }),
          { minLength: 2, maxLength: 5 }
        ),
        async (abilityId, ability, skills, drillData) => {
          mockedRunQuery.mockClear()
          
          mockedRunQuery.mockResolvedValueOnce([{
            ability: { ...ability, id: abilityId },
            skills,
            drillData
          }])

          const result = await learningPathService.getAbilityDrills(abilityId)

          for (let i = 1; i < result.recommendedDrills.length; i++) {
            expect(result.recommendedDrills[i - 1].relevanceScore)
              .toBeGreaterThanOrEqual(result.recommendedDrills[i].relevanceScore)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should throw error when ability not found', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (abilityId) => {
          mockedRunQuery.mockClear()
          mockedRunQuery.mockResolvedValueOnce([])

          await expect(learningPathService.getAbilityDrills(abilityId))
            .rejects.toThrow(`Ability not found: ${abilityId}`)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should calculate student ability progress correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.uuid(),
        abilityArbitrary,
        fc.array(skillArbitrary, { minLength: 1, maxLength: 5 }),
        async (studentId, abilityId, ability, skills) => {
          mockedRunQuery.mockClear()
          ;(mockedPrismaSkillMastery.findMany as jest.Mock).mockClear()

          // Mock Prisma 返回空数组（学生没有掌握度记录）
          ;(mockedPrismaSkillMastery.findMany as jest.Mock).mockResolvedValueOnce([])

          // Mock Neo4j 返回的数据结构（与 getAbilityProgress 期望的一致）
          mockedRunQuery.mockResolvedValueOnce([{
            ability: { ...ability, id: abilityId },
            skills,  // 服务期望的是 skills 数组
            drills: []
          }])

          const result = await learningPathService.getAbilityProgress(studentId, abilityId)

          // 由于 Prisma mock 返回空数组，所有技能的 mastery 都是 0
          // 所以 overallProgress 应该是 0
          expect(result.overallProgress).toBe(0)
          expect(result.relatedSkills.length).toBe(skills.length)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should return all abilities with skill counts', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            ability: abilityArbitrary,
            skillCount: fc.integer({ min: 0, max: 10 })
          }),
          { minLength: 0, maxLength: 10 }
        ),
        async (abilitiesData) => {
          mockedRunQuery.mockClear()
          mockedRunQuery.mockResolvedValueOnce(abilitiesData)

          const result = await learningPathService.getAllAbilities()

          expect(result.length).toBe(abilitiesData.length)
          
          for (const ability of result) {
            expect(typeof ability.skillCount).toBe('number')
            expect(ability.skillCount).toBeGreaterThanOrEqual(0)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})
