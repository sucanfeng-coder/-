/**
 * 课时-技能关联服务属性测试
 * 验证课时-技能依赖验证正确性
 */
import * as fc from 'fast-check'
import * as lessonSkillService from '../lesson-skill.service'
import { runQuery, closeNeo4j } from '../../utils/neo4j'

// Mock Neo4j
jest.mock('../../utils/neo4j', () => ({
  runQuery: jest.fn(),
  closeNeo4j: jest.fn()
}))

const mockedRunQuery = runQuery as jest.MockedFunction<typeof runQuery>

describe('Lesson-Skill Service Property Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterAll(async () => {
    await closeNeo4j()
  })

  // 生成随机课时数据
  const lessonArbitrary = fc.record({
    id: fc.uuid(),
    title: fc.string({ minLength: 1, maxLength: 50 }),
    week: fc.integer({ min: 1, max: 20 }),
    objectives: fc.string({ maxLength: 200 })
  })

  // 生成随机技能数据
  const skillArbitrary = fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    level: fc.constantFrom('初级', '中级', '高级'),
    description: fc.string({ maxLength: 200 })
  })

  /**
   * 属性7: 课时-技能依赖验证正确性
   */
  describe('Property 7: Lesson-Skill Dependency Validation Correctness', () => {
    it('should return lesson skills with correct structure', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          lessonArbitrary,
          fc.array(skillArbitrary, { minLength: 0, maxLength: 5 }),
          fc.array(skillArbitrary, { minLength: 0, maxLength: 3 }),
          async (lessonId, lesson, skills, prerequisites) => {
            mockedRunQuery.mockClear()
            
            mockedRunQuery.mockResolvedValueOnce([{
              lesson: { ...lesson, id: lessonId },
              skills,
              prerequisites,
              drills: []
            }])

            const result = await lessonSkillService.getLessonSkills(lessonId)

            expect(result.lesson).toBeDefined()
            expect(result.lesson.id).toBe(lessonId)
            expect(Array.isArray(result.skills)).toBe(true)
            expect(Array.isArray(result.prerequisites)).toBe(true)
            expect(Array.isArray(result.drills)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should throw error when lesson not found', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (lessonId) => {
            mockedRunQuery.mockClear()
            mockedRunQuery.mockResolvedValueOnce([])

            await expect(lessonSkillService.getLessonSkills(lessonId))
              .rejects.toThrow(`Lesson not found: ${lessonId}`)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should validate empty course order as valid', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constant([]),
          async (lessonIds) => {
            const result = await lessonSkillService.validateCourseOrder(lessonIds)

            expect(result.isValid).toBe(true)
            expect(result.violations).toEqual([])
            expect(result.warnings).toEqual([])
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should detect violations when prereq lesson comes after skill lesson', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(fc.uuid(), { minLength: 2, maxLength: 5 }),
          async (lessonIds) => {
            mockedRunQuery.mockClear()
            
            // 创建一个违规场景：第一个课时的技能依赖第二个课时的技能
            const lesson1 = { id: lessonIds[0], title: 'Lesson 1', week: 1 }
            const lesson2 = { id: lessonIds[1], title: 'Lesson 2', week: 2 }
            const skill1 = { id: 'skill1', name: 'Skill 1' }
            const prereqSkill = { id: 'prereq1', name: 'Prereq Skill' }

            mockedRunQuery.mockResolvedValueOnce([
              {
                lesson: lesson1,
                skillData: [{
                  skill: skill1,
                  prereq: prereqSkill,
                  prereqLesson: lesson2  // 前置技能在后面的课时
                }]
              },
              {
                lesson: lesson2,
                skillData: [{
                  skill: prereqSkill,
                  prereq: null,
                  prereqLesson: null
                }]
              }
            ])

            const result = await lessonSkillService.validateCourseOrder(lessonIds)

            // 应该检测到违规
            expect(result.violations.length).toBeGreaterThan(0)
            expect(result.isValid).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should pass validation when prereq lesson comes before skill lesson', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(fc.uuid(), { minLength: 2, maxLength: 5 }),
          async (lessonIds) => {
            mockedRunQuery.mockClear()
            
            // 创建一个正确场景：前置技能的课时在当前技能的课时之前
            const lesson1 = { id: lessonIds[0], title: 'Lesson 1', week: 1 }
            const lesson2 = { id: lessonIds[1], title: 'Lesson 2', week: 2 }
            const prereqSkill = { id: 'prereq1', name: 'Prereq Skill' }
            const skill2 = { id: 'skill2', name: 'Skill 2' }

            mockedRunQuery.mockResolvedValueOnce([
              {
                lesson: lesson1,
                skillData: [{
                  skill: prereqSkill,
                  prereq: null,
                  prereqLesson: null
                }]
              },
              {
                lesson: lesson2,
                skillData: [{
                  skill: skill2,
                  prereq: prereqSkill,
                  prereqLesson: lesson1  // 前置技能在前面的课时
                }]
              }
            ])

            const result = await lessonSkillService.validateCourseOrder(lessonIds)

            // 应该通过验证
            expect(result.violations.length).toBe(0)
            expect(result.isValid).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should add warning when prereq skill has no associated lesson', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(fc.uuid(), { minLength: 1, maxLength: 3 }),
          async (lessonIds) => {
            mockedRunQuery.mockClear()
            
            const lesson = { id: lessonIds[0], title: 'Lesson 1', week: 1 }
            const skill = { id: 'skill1', name: 'Skill 1' }
            const prereqSkill = { id: 'prereq1', name: 'Prereq Skill' }

            mockedRunQuery.mockResolvedValueOnce([{
              lesson,
              skillData: [{
                skill,
                prereq: prereqSkill,
                prereqLesson: null  // 前置技能没有关联课时
              }]
            }])

            const result = await lessonSkillService.validateCourseOrder(lessonIds)

            // 应该有警告
            expect(result.warnings.length).toBeGreaterThan(0)
            expect(result.warnings[0]).toContain('没有关联的课时')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return skill lessons with correct structure', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          skillArbitrary,
          fc.array(lessonArbitrary, { minLength: 0, maxLength: 5 }),
          async (skillId, skill, lessons) => {
            mockedRunQuery.mockClear()
            
            mockedRunQuery.mockResolvedValueOnce([{
              skill: { ...skill, id: skillId },
              lessons
            }])

            const result = await lessonSkillService.getSkillLessons(skillId)

            expect(result.skill).toBeDefined()
            expect(result.skill.id).toBe(skillId)
            expect(Array.isArray(result.lessons)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
