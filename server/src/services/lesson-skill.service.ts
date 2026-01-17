/**
 * 课时-技能关联服务
 * 实现 COVERED_IN 关系查询和课程顺序依赖验证
 * 
 * 数据来源：
 * - 课时、技能、关系：Neo4j 知识图谱
 * - 学生掌握度：SQLite 数据库
 */
import { runQuery } from '../utils/neo4j'
import { prisma } from '../utils/database'
import { Skill, Lesson, Drill } from '../types/knowledge-graph'

// 掌握度阈值
const MASTERY_THRESHOLD = 0.6

/**
 * 获取课时覆盖的技能
 */
export async function getLessonSkills(lessonId: string): Promise<{
  lesson: Lesson
  skills: Skill[]
  drills: Drill[]
  prerequisites: Skill[]
}> {
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (lesson:Lesson {id: $lessonId})
    
    // 获取课时覆盖的技能
    OPTIONAL MATCH (skill:Skill)-[:COVERED_IN]->(lesson)
    
    // 获取技能的前置依赖
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    // 获取推荐练习
    OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
    
    RETURN lesson,
           collect(DISTINCT skill) as skills,
           collect(DISTINCT prereq) as prerequisites,
           collect(DISTINCT drill) as drills
  `

  const results = await runQuery<{
    lesson: Lesson
    skills: Skill[]
    prerequisites: Skill[]
    drills: Drill[]
  }>(cypher, { lessonId })

  if (results.length === 0 || !results[0].lesson) {
    throw new Error(`Lesson not found: ${lessonId}`)
  }

  const r = results[0]
  return {
    lesson: r.lesson,
    skills: (r.skills || []).filter(s => s !== null),
    prerequisites: (r.prerequisites || []).filter(p => p !== null),
    drills: (r.drills || []).filter(d => d !== null)
  }
}

/**
 * 获取技能关联的课时
 */
export async function getSkillLessons(skillId: string): Promise<{
  skill: Skill
  lessons: Lesson[]
}> {
  const cypher = `
    MATCH (skill:Skill {id: $skillId})
    OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
    
    RETURN skill,
           collect(DISTINCT lesson) as lessons
    ORDER BY lesson.week ASC
  `

  const results = await runQuery<{
    skill: Skill
    lessons: Lesson[]
  }>(cypher, { skillId })

  if (results.length === 0 || !results[0].skill) {
    throw new Error(`Skill not found: ${skillId}`)
  }

  const r = results[0]
  return {
    skill: r.skill,
    lessons: (r.lessons || []).filter(l => l !== null)
  }
}

/**
 * 验证课程顺序是否满足 PREREQ 依赖
 */
export async function validateCourseOrder(lessonIds: string[]): Promise<{
  isValid: boolean
  violations: Array<{
    lessonId: string
    lessonTitle: string
    skillId: string
    skillName: string
    missingPrereqId: string
    missingPrereqName: string
    requiredBeforeLesson: string
  }>
  warnings: string[]
}> {
  if (lessonIds.length === 0) {
    return { isValid: true, violations: [], warnings: [] }
  }

  // 获取每个课时覆盖的技能及其前置依赖
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    UNWIND $lessonIds as lessonId
    MATCH (lesson:Lesson {id: lessonId})
    
    OPTIONAL MATCH (skill:Skill)-[:COVERED_IN]->(lesson)
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    OPTIONAL MATCH (prereq)-[:COVERED_IN]->(prereqLesson:Lesson)
    
    RETURN lesson,
           collect(DISTINCT {
             skill: skill,
             prereq: prereq,
             prereqLesson: prereqLesson
           }) as skillData
  `

  const results = await runQuery<{
    lesson: Lesson
    skillData: Array<{
      skill: Skill | null
      prereq: Skill | null
      prereqLesson: Lesson | null
    }>
  }>(cypher, { lessonIds })

  // 创建课时顺序映射
  const lessonOrderMap = new Map<string, number>()
  lessonIds.forEach((id, index) => lessonOrderMap.set(id, index))

  const violations: Array<{
    lessonId: string
    lessonTitle: string
    skillId: string
    skillName: string
    missingPrereqId: string
    missingPrereqName: string
    requiredBeforeLesson: string
  }> = []
  const warnings: string[] = []

  for (const r of results) {
    if (!r.lesson) continue

    const lessonOrder = lessonOrderMap.get(r.lesson.id)
    if (lessonOrder === undefined) continue

    for (const sd of r.skillData || []) {
      if (!sd.skill || !sd.prereq) continue

      // 检查前置技能是否在当前课时之前被覆盖
      if (sd.prereqLesson) {
        const prereqLessonOrder = lessonOrderMap.get(sd.prereqLesson.id)
        
        if (prereqLessonOrder !== undefined && prereqLessonOrder >= lessonOrder) {
          // 前置技能的课时在当前课时之后或同时
          violations.push({
            lessonId: r.lesson.id,
            lessonTitle: r.lesson.title || '',
            skillId: sd.skill.id,
            skillName: sd.skill.name,
            missingPrereqId: sd.prereq.id,
            missingPrereqName: sd.prereq.name,
            requiredBeforeLesson: sd.prereqLesson.id
          })
        }
      } else {
        // 前置技能没有关联的课时
        warnings.push(
          `技能 "${sd.skill.name}" 的前置技能 "${sd.prereq.name}" 没有关联的课时`
        )
      }
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
    warnings
  }
}

/**
 * 获取课程计划（按周排序的课时列表）
 */
export async function getCoursePlan(courseId: string): Promise<{
  courseId: string
  lessons: Array<{
    lesson: Lesson
    skills: Skill[]
    prerequisites: Skill[]
  }>
  validationResult: {
    isValid: boolean
    violations: number
    warnings: number
  }
}> {
  // 查询课程下的所有课时及其关联技能
  const cypher = `
    MATCH (course:Course {id: $courseId})-[:HAS_LESSON]->(lesson:Lesson)
    
    OPTIONAL MATCH (lesson)-[:TEACHES]->(skill:Skill)
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    RETURN lesson,
           collect(DISTINCT skill) as skills,
           collect(DISTINCT prereq) as prerequisites
    ORDER BY lesson.week ASC
  `

  const results = await runQuery<{
    lesson: Lesson
    skills: Skill[]
    prerequisites: Skill[]
  }>(cypher, { courseId })

  const lessons = results
    .filter(r => r.lesson !== null)
    .map(r => ({
      lesson: r.lesson,
      skills: (r.skills || []).filter(s => s !== null),
      prerequisites: (r.prerequisites || []).filter(p => p !== null)
    }))

  // 验证课程顺序
  const lessonIds = lessons.map(l => l.lesson.id)
  const validation = await validateCourseOrder(lessonIds)

  return {
    courseId,
    lessons,
    validationResult: {
      isValid: validation.isValid,
      violations: validation.violations.length,
      warnings: validation.warnings.length
    }
  }
}


/**
 * 获取学生在课时中的技能掌握情况
 * 掌握度从 SQLite 获取，技能关系从 Neo4j 获取
 */
export async function getStudentLessonProgress(
  studentId: string,
  lessonId: string
): Promise<{
  lesson: Lesson
  skills: Array<Skill & { mastery: number; status: string }>
  overallProgress: number
  readyToLearn: boolean
}> {
  // 1. 从 SQLite 获取学生技能掌握度
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { userId: studentId },
  })
  const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]))

  // 2. 从 Neo4j 获取课时和技能关系
  const cypher = `
    MATCH (lesson:Lesson {id: $lessonId})
    
    // 获取课时覆盖的技能
    OPTIONAL MATCH (skill:Skill)-[:COVERED_IN]->(lesson)
    
    // 获取前置技能
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    WITH lesson, skill, collect(DISTINCT prereq.id) as prereqIds
    
    RETURN lesson,
           collect({
             skill: skill,
             prereqIds: prereqIds
           }) as skillData
  `

  const results = await runQuery<{
    lesson: Lesson
    skillData: Array<{
      skill: Skill | null
      prereqIds: string[]
    }>
  }>(cypher, { lessonId })

  if (results.length === 0 || !results[0].lesson) {
    throw new Error(`Lesson not found: ${lessonId}`)
  }

  const r = results[0]
  const skills: Array<Skill & { mastery: number; status: string }> = []
  let totalMastery = 0
  let readyToLearn = true

  for (const sd of r.skillData || []) {
    if (!sd.skill) continue

    const mastery = masteryMap.get(sd.skill.id) ?? 0
    const prereqIds = sd.prereqIds || []

    // 检查前置条件是否满足（从 SQLite 掌握度判断）
    const prereqsMet = prereqIds
      .filter(id => id !== null)
      .every(prereqId => {
        const prereqMastery = masteryMap.get(prereqId) ?? 0
        return prereqMastery >= MASTERY_THRESHOLD
      })

    let status: string
    if (mastery >= MASTERY_THRESHOLD) {
      status = 'mastered'
    } else if (mastery > 0) {
      status = 'learning'
    } else if (prereqsMet || prereqIds.length === 0) {
      status = 'available'
    } else {
      status = 'locked'
      readyToLearn = false
    }

    skills.push({
      ...sd.skill,
      mastery,
      status
    })

    totalMastery += mastery
  }

  const overallProgress = skills.length > 0 ? totalMastery / skills.length : 0

  return {
    lesson: r.lesson,
    skills,
    overallProgress,
    readyToLearn
  }
}

/**
 * 获取推荐的下一课时
 * 掌握度从 SQLite 获取，课时信息从 Neo4j 获取
 */
export async function getRecommendedNextLesson(
  studentId: string,
  courseId?: string
): Promise<{
  recommendedLesson: Lesson | null
  reason: string
  alternativeLessons: Lesson[]
}> {
  // 1. 从 SQLite 获取学生已掌握的技能
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { 
      userId: studentId,
      mastery: { gte: MASTERY_THRESHOLD }
    },
  })
  const masteredSkillIds = masteryRecords.map(r => r.skillId)

  // 2. 从 Neo4j 获取课时和技能关系
  const cypher = `
    // 查找所有课时
    MATCH (lesson:Lesson)
    ${courseId ? 'WHERE lesson.courseId = $courseId' : ''}
    
    // 获取课时覆盖的技能
    OPTIONAL MATCH (skill:Skill)-[:COVERED_IN]->(lesson)
    
    // 获取技能的前置依赖
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    WITH lesson,
         collect(DISTINCT skill.id) as skillIds,
         collect(DISTINCT prereq.id) as prereqIds
    
    RETURN lesson, skillIds, prereqIds
    ORDER BY lesson.week ASC
  `

  const results = await runQuery<{
    lesson: Lesson
    skillIds: string[]
    prereqIds: string[]
  }>(cypher, { courseId: courseId || null })

  // 3. 筛选和排序课时
  const masteredSet = new Set(masteredSkillIds)
  const candidates: Array<{ lesson: Lesson; progress: number }> = []

  for (const r of results) {
    if (!r.lesson) continue

    const skillIds = (r.skillIds || []).filter(id => id !== null)
    const prereqIds = (r.prereqIds || []).filter(id => id !== null)

    // 检查前置条件是否满足
    const prereqsMet = prereqIds.length === 0 || prereqIds.every(id => masteredSet.has(id))
    if (!prereqsMet) continue

    // 计算已掌握的技能数量
    const masteredSkills = skillIds.filter(id => masteredSet.has(id)).length
    const totalSkills = skillIds.length

    // 排除已完全掌握的课时
    if (totalSkills > 0 && masteredSkills >= totalSkills) continue

    const progress = totalSkills > 0 ? masteredSkills / totalSkills : 0
    candidates.push({ lesson: r.lesson, progress })
  }

  // 按周数和进度排序
  candidates.sort((a, b) => {
    if (a.lesson.week !== b.lesson.week) {
      return a.lesson.week - b.lesson.week
    }
    return b.progress - a.progress
  })

  if (candidates.length === 0) {
    return {
      recommendedLesson: null,
      reason: '没有找到合适的课时，可能所有课时都已完成或前置条件未满足',
      alternativeLessons: []
    }
  }

  const recommended = candidates[0]
  const alternatives = candidates.slice(1, 5).map(c => c.lesson)

  let reason: string
  if (recommended.progress === 0) {
    reason = `推荐学习 "${recommended.lesson.title}"，这是您可以开始的新课时`
  } else {
    reason = `推荐继续学习 "${recommended.lesson.title}"，当前进度 ${Math.round(recommended.progress * 100)}%`
  }

  return {
    recommendedLesson: recommended.lesson,
    reason,
    alternativeLessons: alternatives
  }
}
