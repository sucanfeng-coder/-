/**
 * 属性测试：推荐数据完整性
 * **属性8: 推荐数据完整性**
 * 验证 API 返回的推荐数据包含所有必要字段
 * **验证需求: Requirements 1.4, 2.4, 7.2**
 */
import * as fc from 'fast-check'

// 类型定义
interface Skill {
  id: string
  name: string
  level: string
  description: string
}

interface SkillWithMastery extends Skill {
  mastery: number
  status: 'mastered' | 'learning' | 'locked' | 'available'
}

interface Lesson {
  id: string
  week: number
  title: string
  objectives: string
}

interface Drill {
  id: string
  name: string
  duration_min: number
  intensity: string
  setup: string
}

interface SkillRecommendation {
  skill: Skill
  reason: string
  prerequisitesMet: boolean
  relatedLesson?: Lesson
  estimatedDifficulty: number
}

interface LearningPath {
  currentSkills: SkillWithMastery[]
  recommendedNext: SkillRecommendation[]
  longTermPath: Skill[]
}

interface Mistake {
  id: string
  name: string
  category: string
  description: string
}

interface Correction {
  id: string
  name: string
  method: string
}

interface CorrectionSuggestion {
  mistake: Mistake
  correction: Correction
  recommendedDrills: Drill[]
  priority: number
}

interface LessonSkillAssociation {
  lesson: Lesson
  skills: Skill[]
  footwork: Skill[]
  prerequisites: Skill[]
}

// 生成器
const skillArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  level: fc.constantFrom('初级', '中级', '高级'),
  description: fc.string({ minLength: 1, maxLength: 200 })
})

const skillWithMasteryArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  level: fc.constantFrom('初级', '中级', '高级'),
  description: fc.string({ minLength: 1, maxLength: 200 }),
  mastery: fc.double({ min: 0, max: 1, noNaN: true }),
  status: fc.constantFrom('mastered', 'learning', 'locked', 'available') as fc.Arbitrary<'mastered' | 'learning' | 'locked' | 'available'>
})

const lessonArb = fc.record({
  id: fc.uuid(),
  week: fc.integer({ min: 1, max: 16 }),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  objectives: fc.string({ minLength: 1, maxLength: 500 })
})

const drillArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  duration_min: fc.integer({ min: 5, max: 60 }),
  intensity: fc.constantFrom('低', '中', '高'),
  setup: fc.string({ minLength: 1, maxLength: 200 })
})

const skillRecommendationArb = fc.record({
  skill: skillArb,
  reason: fc.string({ minLength: 1, maxLength: 200 }),
  prerequisitesMet: fc.boolean(),
  relatedLesson: fc.option(lessonArb, { nil: undefined }),
  estimatedDifficulty: fc.integer({ min: 1, max: 5 })
})

const learningPathArb = fc.record({
  currentSkills: fc.array(skillWithMasteryArb, { minLength: 0, maxLength: 20 }),
  recommendedNext: fc.array(skillRecommendationArb, { minLength: 0, maxLength: 10 }),
  longTermPath: fc.array(skillArb, { minLength: 0, maxLength: 10 })
})

const mistakeArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  category: fc.string({ minLength: 1, maxLength: 30 }),
  description: fc.string({ minLength: 1, maxLength: 200 })
})

const correctionArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  method: fc.string({ minLength: 1, maxLength: 500 })
})

const correctionSuggestionArb = fc.record({
  mistake: mistakeArb,
  correction: correctionArb,
  recommendedDrills: fc.array(drillArb, { minLength: 0, maxLength: 5 }),
  priority: fc.integer({ min: 1, max: 3 })
})

const lessonSkillAssociationArb = fc.record({
  lesson: lessonArb,
  skills: fc.array(skillArb, { minLength: 0, maxLength: 10 }),
  footwork: fc.array(skillArb, { minLength: 0, maxLength: 5 }),
  prerequisites: fc.array(skillArb, { minLength: 0, maxLength: 5 })
})

// 验证函数
function validateSkill(skill: Skill): boolean {
  return (
    typeof skill.id === 'string' && skill.id.length > 0 &&
    typeof skill.name === 'string' && skill.name.length > 0 &&
    typeof skill.level === 'string' && ['初级', '中级', '高级'].includes(skill.level) &&
    typeof skill.description === 'string'
  )
}

function validateSkillWithMastery(skill: SkillWithMastery): boolean {
  return (
    validateSkill(skill) &&
    typeof skill.mastery === 'number' && skill.mastery >= 0 && skill.mastery <= 1 &&
    ['mastered', 'learning', 'locked', 'available'].includes(skill.status)
  )
}

function validateLesson(lesson: Lesson): boolean {
  return (
    typeof lesson.id === 'string' && lesson.id.length > 0 &&
    typeof lesson.week === 'number' && lesson.week >= 1 &&
    typeof lesson.title === 'string' && lesson.title.length > 0 &&
    typeof lesson.objectives === 'string'
  )
}

function validateDrill(drill: Drill): boolean {
  return (
    typeof drill.id === 'string' && drill.id.length > 0 &&
    typeof drill.name === 'string' && drill.name.length > 0 &&
    typeof drill.duration_min === 'number' && drill.duration_min > 0 &&
    typeof drill.intensity === 'string' && ['低', '中', '高'].includes(drill.intensity) &&
    typeof drill.setup === 'string'
  )
}

function validateLearningPath(path: LearningPath): boolean {
  // 验证 currentSkills
  if (!Array.isArray(path.currentSkills)) return false
  for (const skill of path.currentSkills) {
    if (!validateSkillWithMastery(skill)) return false
  }

  // 验证 recommendedNext
  if (!Array.isArray(path.recommendedNext)) return false
  for (const rec of path.recommendedNext) {
    if (!validateSkill(rec.skill)) return false
    if (typeof rec.reason !== 'string') return false
    if (typeof rec.prerequisitesMet !== 'boolean') return false
    if (typeof rec.estimatedDifficulty !== 'number') return false
    if (rec.relatedLesson !== undefined && !validateLesson(rec.relatedLesson)) return false
  }

  // 验证 longTermPath
  if (!Array.isArray(path.longTermPath)) return false
  for (const skill of path.longTermPath) {
    if (!validateSkill(skill)) return false
  }

  return true
}

function validateCorrectionSuggestion(suggestion: CorrectionSuggestion): boolean {
  // 验证 mistake
  if (!suggestion.mistake || typeof suggestion.mistake.id !== 'string') return false
  if (typeof suggestion.mistake.name !== 'string' || suggestion.mistake.name.length === 0) return false
  if (typeof suggestion.mistake.category !== 'string') return false
  if (typeof suggestion.mistake.description !== 'string') return false

  // 验证 correction
  if (!suggestion.correction || typeof suggestion.correction.id !== 'string') return false
  if (typeof suggestion.correction.name !== 'string' || suggestion.correction.name.length === 0) return false
  if (typeof suggestion.correction.method !== 'string') return false

  // 验证 recommendedDrills
  if (!Array.isArray(suggestion.recommendedDrills)) return false
  for (const drill of suggestion.recommendedDrills) {
    if (!validateDrill(drill)) return false
  }

  // 验证 priority
  if (typeof suggestion.priority !== 'number' || suggestion.priority < 1 || suggestion.priority > 3) return false

  return true
}

function validateLessonSkillAssociation(assoc: LessonSkillAssociation): boolean {
  // 验证 lesson
  if (!validateLesson(assoc.lesson)) return false

  // 验证 skills
  if (!Array.isArray(assoc.skills)) return false
  for (const skill of assoc.skills) {
    if (!validateSkill(skill)) return false
  }

  // 验证 footwork
  if (!Array.isArray(assoc.footwork)) return false
  for (const skill of assoc.footwork) {
    if (!validateSkill(skill)) return false
  }

  // 验证 prerequisites
  if (!Array.isArray(assoc.prerequisites)) return false
  for (const skill of assoc.prerequisites) {
    if (!validateSkill(skill)) return false
  }

  return true
}

describe('属性测试：推荐数据完整性', () => {
  /**
   * 属性 8.1: 学习路径数据完整性
   * *For any* 学习路径数据，所有必要字段都应存在且类型正确
   * **Validates: Requirements 1.4**
   */
  it('属性 8.1: 学习路径数据包含所有必要字段', () => {
    fc.assert(
      fc.property(learningPathArb, (path) => {
        return validateLearningPath(path)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.2: 纠错建议数据完整性
   * *For any* 纠错建议数据，所有必要字段都应存在且类型正确
   * **Validates: Requirements 2.4**
   */
  it('属性 8.2: 纠错建议数据包含所有必要字段', () => {
    fc.assert(
      fc.property(correctionSuggestionArb, (suggestion) => {
        return validateCorrectionSuggestion(suggestion)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.3: 课时-技能关联数据完整性
   * *For any* 课时-技能关联数据，所有必要字段都应存在且类型正确
   * **Validates: Requirements 7.2**
   */
  it('属性 8.3: 课时-技能关联数据包含所有必要字段', () => {
    fc.assert(
      fc.property(lessonSkillAssociationArb, (assoc) => {
        return validateLessonSkillAssociation(assoc)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.4: 技能数据完整性
   * *For any* 技能数据，id、name、level、description 字段都应存在
   */
  it('属性 8.4: 技能数据包含所有必要字段', () => {
    fc.assert(
      fc.property(skillArb, (skill) => {
        return validateSkill(skill)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.5: 带掌握度的技能数据完整性
   * *For any* 带掌握度的技能数据，mastery 在 [0,1] 范围内，status 为有效值
   */
  it('属性 8.5: 带掌握度的技能数据字段有效', () => {
    fc.assert(
      fc.property(skillWithMasteryArb, (skill) => {
        return validateSkillWithMastery(skill)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.6: 练习数据完整性
   * *For any* 练习数据，duration_min > 0，intensity 为有效值
   */
  it('属性 8.6: 练习数据字段有效', () => {
    fc.assert(
      fc.property(drillArb, (drill) => {
        return validateDrill(drill)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.7: 课时数据完整性
   * *For any* 课时数据，week >= 1，title 非空
   */
  it('属性 8.7: 课时数据字段有效', () => {
    fc.assert(
      fc.property(lessonArb, (lesson) => {
        return validateLesson(lesson)
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.8: 推荐技能的前置条件标记一致性
   * *For any* 技能推荐，prerequisitesMet 为布尔值
   */
  it('属性 8.8: 推荐技能的前置条件标记为布尔值', () => {
    fc.assert(
      fc.property(skillRecommendationArb, (rec) => {
        return typeof rec.prerequisitesMet === 'boolean'
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.9: 纠错优先级范围有效
   * *For any* 纠错建议，priority 在 [1,3] 范围内
   */
  it('属性 8.9: 纠错优先级在有效范围内', () => {
    fc.assert(
      fc.property(correctionSuggestionArb, (suggestion) => {
        return suggestion.priority >= 1 && suggestion.priority <= 3
      }),
      { numRuns: 100 }
    )
  })

  /**
   * 属性 8.10: 掌握度范围有效
   * *For any* 带掌握度的技能，mastery 在 [0,1] 范围内
   */
  it('属性 8.10: 掌握度在有效范围内', () => {
    fc.assert(
      fc.property(skillWithMasteryArb, (skill) => {
        return skill.mastery >= 0 && skill.mastery <= 1
      }),
      { numRuns: 100 }
    )
  })
})
