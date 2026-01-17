/**
 * mastery-utils 属性测试
 * 使用 fast-check 进行属性测试
 * 
 * Feature: student-skill-dashboard
 * Property 1: Skills sorted by mastery ascending
 * Property 2: Mastery color mapping is deterministic
 * Validates: Requirements 1.1, 1.3, 1.4
 */
import * as fc from 'fast-check'
import {
  getMasteryColor,
  getMasteryLabel,
  getRecommendationPriority,
  sortSkillsByMastery,
  needsImprovement,
  MASTERY_THRESHOLDS,
} from '../mastery-utils'

// 使用 double 而不是 float，避免 32-bit float 限制
const masteryArbitrary = fc.double({ min: 0, max: 1, noNaN: true })

describe('mastery-utils property tests', () => {
  /**
   * Property 1: Skills sorted by mastery ascending
   * For any list of skills with mastery values, the displayed skills SHALL be 
   * sorted in ascending order by mastery value (lowest mastery first).
   * Validates: Requirements 1.1
   */
  describe('Property 1: sortSkillsByMastery', () => {
    it('should sort skills in ascending order by mastery', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.string({ minLength: 1 }),
              name: fc.string({ minLength: 1 }),
              mastery: masteryArbitrary,
            }),
            { minLength: 0, maxLength: 50 }
          ),
          (skills) => {
            const sorted = sortSkillsByMastery(skills)
            
            // 验证长度不变
            expect(sorted.length).toBe(skills.length)
            
            // 验证升序排列
            for (let i = 1; i < sorted.length; i++) {
              expect(sorted[i].mastery).toBeGreaterThanOrEqual(sorted[i - 1].mastery)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should not mutate the original array', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              id: fc.string({ minLength: 1 }),
              name: fc.string({ minLength: 1 }),
              mastery: masteryArbitrary,
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (skills) => {
            const original = [...skills]
            sortSkillsByMastery(skills)
            
            // 原数组应该不变
            expect(skills).toEqual(original)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 2: Mastery color mapping is deterministic
   * For any mastery value between 0 and 1, the color mapping function SHALL return:
   * - 'green' if mastery >= 0.8
   * - 'blue' if mastery >= 0.6 and < 0.8
   * - 'yellow' if mastery >= 0.3 and < 0.6
   * - 'gray' if mastery < 0.3
   * Validates: Requirements 1.3, 1.4
   */
  describe('Property 2: getMasteryColor', () => {
    it('should return green for mastery >= 0.8', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.8, max: 1, noNaN: true }),
          (mastery) => {
            expect(getMasteryColor(mastery)).toBe('green')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return blue for mastery >= 0.6 and < 0.8', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.6, max: 0.79999, noNaN: true }),
          (mastery) => {
            expect(getMasteryColor(mastery)).toBe('blue')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return yellow for mastery >= 0.3 and < 0.6', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.3, max: 0.59999, noNaN: true }),
          (mastery) => {
            expect(getMasteryColor(mastery)).toBe('yellow')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return gray for mastery < 0.3', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 0.29999, noNaN: true }),
          (mastery) => {
            expect(getMasteryColor(mastery)).toBe('gray')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should be deterministic - same input always gives same output', () => {
      fc.assert(
        fc.property(
          masteryArbitrary,
          (mastery) => {
            const result1 = getMasteryColor(mastery)
            const result2 = getMasteryColor(mastery)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property: getMasteryLabel is consistent with getMasteryColor
   * Validates: Requirements 1.4
   */
  describe('getMasteryLabel', () => {
    it('should return consistent labels with color mapping', () => {
      fc.assert(
        fc.property(
          masteryArbitrary,
          (mastery) => {
            const color = getMasteryColor(mastery)
            const label = getMasteryLabel(mastery)
            
            // 颜色和标签应该一致
            if (color === 'green') expect(label).toBe('已掌握')
            if (color === 'blue') expect(label).toBe('熟练')
            if (color === 'yellow') expect(label).toBe('学习中')
            if (color === 'gray') expect(label).toBe('需要加强')
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property: needsImprovement is consistent with threshold
   * Validates: Requirements 1.4
   */
  describe('needsImprovement', () => {
    it('should return true for mastery < 0.6', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 0.59999, noNaN: true }),
          (mastery) => {
            expect(needsImprovement(mastery)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return false for mastery >= 0.6', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.6, max: 1, noNaN: true }),
          (mastery) => {
            expect(needsImprovement(mastery)).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property: getRecommendationPriority returns valid priority
   * Validates: Requirements 2.2
   */
  describe('getRecommendationPriority', () => {
    it('should return priority 1 for learning zone (30%-60%)', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.3, max: 0.59999, noNaN: true }),
          (mastery) => {
            expect(getRecommendationPriority(mastery)).toBe(1)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return priority 2 for weak skills (<30%)', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 0.29999, noNaN: true }),
          (mastery) => {
            expect(getRecommendationPriority(mastery)).toBe(2)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return priority 3 for near-mastery (60%-80%)', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.6, max: 0.79999, noNaN: true }),
          (mastery) => {
            expect(getRecommendationPriority(mastery)).toBe(3)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should return priority 4 for mastered skills (>=80%)', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.8, max: 1, noNaN: true }),
          (mastery) => {
            expect(getRecommendationPriority(mastery)).toBe(4)
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should always return a value between 1 and 4', () => {
      fc.assert(
        fc.property(
          masteryArbitrary,
          (mastery) => {
            const priority = getRecommendationPriority(mastery)
            expect(priority).toBeGreaterThanOrEqual(1)
            expect(priority).toBeLessThanOrEqual(4)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
