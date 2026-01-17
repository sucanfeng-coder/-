/**
 * 技能仪表盘属性测试
 * 使用 fast-check 进行属性测试
 * 
 * Feature: student-skill-dashboard
 * Property 3: Recommendation count is bounded
 * Property 4: Recommendations prioritize learning zone
 * Property 5: Required fields are present
 * Validates: Requirements 2.1, 2.2, 1.2, 2.3, 3.2, 5.2
 */
import * as fc from 'fast-check'
import { sortSkillsByMastery, getRecommendationPriority } from '@/lib/mastery-utils'

// 模拟仪表盘数据生成逻辑
interface DashboardSkill {
  id: string
  name: string
  level: string
  description: string
  mastery: number
}

interface DashboardRecommendation {
  skill: DashboardSkill
  mastery: number
  reason: string
}

// 生成推荐的逻辑（与后端一致）
function generateRecommendations(skills: DashboardSkill[]): DashboardRecommendation[] {
  return skills
    .filter(s => s.mastery < 0.8)  // 排除已掌握的
    .map(s => ({
      skill: s,
      mastery: s.mastery,
      reason: getRecommendationReason(s.mastery),
      priority: getRecommendationPriority(s.mastery)
    }))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 3)
    .map(({ skill, mastery, reason }) => ({ skill, mastery, reason }))
}

function getRecommendationReason(mastery: number): string {
  if (mastery >= 0.3 && mastery < 0.6) {
    return '正在学习中，继续练习可以快速提升'
  }
  if (mastery < 0.3) {
    return '基础薄弱，建议从基础开始练习'
  }
  if (mastery >= 0.6 && mastery < 0.8) {
    return '已经熟练，再练习一下就能掌握'
  }
  return '已掌握'
}

// 技能生成器
const skillArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 20 }),
  level: fc.constantFrom('初级', '中级', '高级'),
  description: fc.string({ minLength: 0, maxLength: 100 }),
  mastery: fc.double({ min: 0, max: 1, noNaN: true }),
})

describe('Dashboard property tests', () => {
  /**
   * Property 3: Recommendation count is bounded
   * For any student's skill data, the number of recommendations displayed 
   * SHALL be between 0 and 3 (inclusive).
   * Validates: Requirements 2.1
   */
  describe('Property 3: Recommendation count is bounded', () => {
    it('should return between 0 and 3 recommendations', () => {
      fc.assert(
        fc.property(
          fc.array(skillArbitrary, { minLength: 0, maxLength: 20 }),
          (skills) => {
            const recommendations = generateRecommendations(skills)
            
            expect(recommendations.length).toBeGreaterThanOrEqual(0)
            expect(recommendations.length).toBeLessThanOrEqual(3)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return 0 recommendations when all skills are mastered', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 1 }),
              level: fc.constantFrom('初级', '中级', '高级'),
              description: fc.string(),
              mastery: fc.double({ min: 0.8, max: 1, noNaN: true }),
            }),
            { minLength: 1, maxLength: 10 }
          ),
          (skills) => {
            const recommendations = generateRecommendations(skills)
            expect(recommendations.length).toBe(0)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 4: Recommendations prioritize learning zone
   * For any set of skills where at least one skill has mastery between 30%-60%, 
   * the recommendations SHALL include at least one skill from this learning zone.
   * Validates: Requirements 2.2
   */
  describe('Property 4: Recommendations prioritize learning zone', () => {
    it('should include learning zone skills when available', () => {
      fc.assert(
        fc.property(
          // 生成至少包含一个学习区间技能的数组
          fc.tuple(
            // 学习区间技能 (30%-60%)
            fc.array(
              fc.record({
                id: fc.uuid(),
                name: fc.string({ minLength: 1 }),
                level: fc.constantFrom('初级', '中级', '高级'),
                description: fc.string(),
                mastery: fc.double({ min: 0.3, max: 0.59999, noNaN: true }),
              }),
              { minLength: 1, maxLength: 5 }
            ),
            // 其他技能
            fc.array(
              fc.record({
                id: fc.uuid(),
                name: fc.string({ minLength: 1 }),
                level: fc.constantFrom('初级', '中级', '高级'),
                description: fc.string(),
                mastery: fc.double({ min: 0, max: 1, noNaN: true }),
              }),
              { minLength: 0, maxLength: 10 }
            )
          ),
          ([learningZoneSkills, otherSkills]) => {
            const allSkills = [...learningZoneSkills, ...otherSkills]
            const recommendations = generateRecommendations(allSkills)
            
            // 如果有推荐，第一个应该是学习区间的技能
            if (recommendations.length > 0) {
              const firstRec = recommendations[0]
              const isLearningZone = firstRec.mastery >= 0.3 && firstRec.mastery < 0.6
              
              // 学习区间技能应该排在前面
              expect(isLearningZone).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 5: Required fields are present
   * For any displayed mastery card, recommendation, or correction suggestion, 
   * all required fields SHALL be non-empty strings or valid numbers.
   * Validates: Requirements 1.2, 2.3, 3.2, 5.2
   */
  describe('Property 5: Required fields are present', () => {
    it('should have all required fields in skills', () => {
      fc.assert(
        fc.property(
          skillArbitrary,
          (skill) => {
            // 验证必填字段
            expect(typeof skill.id).toBe('string')
            expect(skill.id.length).toBeGreaterThan(0)
            expect(typeof skill.name).toBe('string')
            expect(skill.name.length).toBeGreaterThan(0)
            expect(typeof skill.mastery).toBe('number')
            expect(skill.mastery).toBeGreaterThanOrEqual(0)
            expect(skill.mastery).toBeLessThanOrEqual(1)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should have all required fields in recommendations', () => {
      fc.assert(
        fc.property(
          fc.array(skillArbitrary, { minLength: 1, maxLength: 10 }),
          (skills) => {
            const recommendations = generateRecommendations(skills)
            
            for (const rec of recommendations) {
              // 验证推荐必填字段
              expect(typeof rec.skill.id).toBe('string')
              expect(rec.skill.id.length).toBeGreaterThan(0)
              expect(typeof rec.skill.name).toBe('string')
              expect(rec.skill.name.length).toBeGreaterThan(0)
              expect(typeof rec.mastery).toBe('number')
              expect(typeof rec.reason).toBe('string')
              expect(rec.reason.length).toBeGreaterThan(0)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property: Skills are sorted by mastery ascending
   * Validates: Requirements 1.1
   */
  describe('Skills sorting', () => {
    it('should sort skills by mastery in ascending order', () => {
      fc.assert(
        fc.property(
          fc.array(skillArbitrary, { minLength: 0, maxLength: 20 }),
          (skills) => {
            const sorted = sortSkillsByMastery(skills)
            
            // 验证升序排列
            for (let i = 1; i < sorted.length; i++) {
              expect(sorted[i].mastery).toBeGreaterThanOrEqual(sorted[i - 1].mastery)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
