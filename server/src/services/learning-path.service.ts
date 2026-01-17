/**
 * 学习路径推荐服务
 * 基于 Neo4j 知识图谱提供个性化学习路径推荐
 * 学生掌握度从 SQLite 读取
 */
import { runQuery, readTransaction } from '../utils/neo4j'
import { prisma } from '../utils/database'
import {
  Skill,
  Lesson,
  Drill,
  SkillWithMastery,
  SkillRecommendation,
  LearningPath,
  PrereqCheckResult,
  AvailableSkill,
  RelationType
} from '../types/knowledge-graph'

// 掌握度阈值
const MASTERY_THRESHOLD = 0.6

/**
 * 获取学生的推荐学习路径
 */
export async function getRecommendedPath(studentId: string): Promise<LearningPath> {
  try {
    // 1. 获取学生当前已掌握的技能
    const currentSkills = await getStudentMasteredSkills(studentId)
    
    // 2. 获取推荐的下一步学习技能
    const recommendedNext = await getRecommendedNextSkills(studentId, currentSkills)
    
    // 3. 获取长期学习路径
    const longTermPath = await getLongTermPath(studentId, currentSkills)
    
    return {
      currentSkills,
      recommendedNext,
      longTermPath
    }
  } catch (error) {
    console.error('[LearningPathService] Error getting recommended path:', error)
    // 如果出错，返回空数据而不是抛出异常
    // 这样前端可以显示"暂无数据"而不是错误
    return {
      currentSkills: [],
      recommendedNext: await getDefaultRecommendations(),
      longTermPath: []
    }
  }
}

/**
 * 获取默认推荐（当学生没有数据时）
 */
async function getDefaultRecommendations(): Promise<SkillRecommendation[]> {
  const cypher = `
    MATCH (skill:Skill)
    WHERE skill.level = '初级'
    AND NOT (:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
    
    RETURN skill,
           collect(DISTINCT lesson)[0] as relatedLesson
    ORDER BY skill.name ASC
    LIMIT 5
  `
  
  const results = await runQuery<{
    skill: Skill
    relatedLesson: Lesson | null
  }>(cypher, {})
  
  return results.map(r => ({
    skill: r.skill,
    reason: `${r.skill.name} 是基础技能，适合初学者`,
    prerequisitesMet: true,
    relatedLesson: r.relatedLesson || undefined,
    estimatedDifficulty: 1
  }))
}

/**
 * 获取学生已掌握的技能列表（从 SQLite 读取）
 */
async function getStudentMasteredSkills(studentId: string): Promise<SkillWithMastery[]> {
  // 从 SQLite 获取学生技能掌握度
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { userId: studentId },
    orderBy: { mastery: 'desc' },
  })
  
  if (masteryRecords.length === 0) {
    return []
  }
  
  // 从 Neo4j 获取技能详情
  const skillIds = masteryRecords.map(r => r.skillId)
  const cypher = `
    MATCH (skill:Skill)
    WHERE skill.id IN $skillIds
    RETURN skill
  `
  
  const skillResults = await runQuery<{ skill: Skill }>(cypher, { skillIds })
  const skillMap = new Map(skillResults.map(r => [r.skill.id, r.skill]))
  
  return masteryRecords
    .filter(r => skillMap.has(r.skillId))
    .map(r => {
      const skill = skillMap.get(r.skillId)!
      return {
        ...skill,
        mastery: r.mastery,
        status: r.mastery >= MASTERY_THRESHOLD ? 'mastered' as const : 'learning' as const
      }
    })
}

/**
 * 获取推荐的下一步学习技能
 */
async function getRecommendedNextSkills(
  studentId: string,
  currentSkills: SkillWithMastery[]
): Promise<SkillRecommendation[]> {
  const masteredSkillIds = currentSkills
    .filter(s => s.mastery >= MASTERY_THRESHOLD)
    .map(s => s.id)
  
  // 查询所有前置条件满足的未掌握技能
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (skill:Skill)
    WHERE NOT skill.id IN $masteredSkillIds
    
    // 检查前置技能 (prereq -[IS_PREREQUISITE_FOR]-> skill)
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    WITH skill, collect(prereq.id) as prereqIds
    
    // 确保所有前置技能都已掌握
    WHERE ALL(pid IN prereqIds WHERE pid IN $masteredSkillIds) OR size(prereqIds) = 0
    
    // 获取关联课时
    OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
    
    RETURN skill, 
           prereqIds,
           collect(DISTINCT lesson)[0] as relatedLesson,
           CASE skill.level 
             WHEN '初级' THEN 1 
             WHEN '中级' THEN 2 
             WHEN '高级' THEN 3 
             ELSE 2 
           END as difficulty
    ORDER BY difficulty ASC, skill.name ASC
    LIMIT 5
  `
  
  const results = await runQuery<{
    skill: Skill
    prereqIds: string[]
    relatedLesson: Lesson | null
    difficulty: number
  }>(cypher, { studentId, masteredSkillIds })
  
  return results.map(r => ({
    skill: r.skill,
    reason: generateRecommendationReason(r.skill, r.prereqIds, masteredSkillIds),
    prerequisitesMet: true,
    relatedLesson: r.relatedLesson || undefined,
    estimatedDifficulty: r.difficulty
  }))
}

/**
 * 生成推荐原因
 */
function generateRecommendationReason(
  skill: Skill,
  prereqIds: string[],
  masteredSkillIds: string[]
): string {
  if (prereqIds.length === 0) {
    return `${skill.name} 是基础技能，可以直接开始学习`
  }
  
  const masteredPrereqs = prereqIds.filter(id => masteredSkillIds.includes(id))
  if (masteredPrereqs.length === prereqIds.length) {
    return `您已掌握所有前置技能，可以学习 ${skill.name}`
  }
  
  return `基于您的学习进度，推荐学习 ${skill.name}`
}

/**
 * 获取长期学习路径
 */
async function getLongTermPath(
  studentId: string,
  currentSkills: SkillWithMastery[]
): Promise<Skill[]> {
  const masteredSkillIds = currentSkills
    .filter(s => s.mastery >= MASTERY_THRESHOLD)
    .map(s => s.id)
  
  // 使用拓扑排序获取学习路径
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (skill:Skill)
    WHERE NOT skill.id IN $masteredSkillIds
    
    // 计算到达该技能需要的步数（基于前置依赖深度）
    OPTIONAL MATCH path = (root:Skill)-[:PREREQ|IS_PREREQUISITE_FOR*]->(skill)
    WHERE NOT (:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(root)
    
    WITH skill, 
         CASE skill.level 
           WHEN '初级' THEN 1 
           WHEN '中级' THEN 2 
           WHEN '高级' THEN 3 
           ELSE 2 
         END as levelOrder,
         max(length(path)) as depth
    
    RETURN skill
    ORDER BY COALESCE(depth, 0) ASC, levelOrder ASC, skill.name ASC
    LIMIT 10
  `
  
  const results = await runQuery<{ skill: Skill }>(cypher, { studentId, masteredSkillIds })
  
  return results.map(r => r.skill)
}

/**
 * 获取技能的前置依赖链
 */
export async function getPrerequisiteChain(skillId: string): Promise<Skill[]> {
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (skill:Skill {id: $skillId})
    OPTIONAL MATCH path = (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR*]->(skill)
    WITH prereq, length(path) as depth
    WHERE prereq IS NOT NULL
    RETURN prereq as skill
    ORDER BY depth DESC
  `
  
  const results = await runQuery<{ skill: Skill }>(cypher, { skillId })
  
  return results.map(r => r.skill)
}

/**
 * 检查学生是否满足技能的前置条件（从 SQLite 读取掌握度）
 */
export async function checkPrerequisites(
  studentId: string,
  skillId: string
): Promise<PrereqCheckResult> {
  // 从 SQLite 获取学生所有技能掌握度
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { userId: studentId },
  })
  const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]))
  
  // 从 Neo4j 获取技能及其前置条件
  const cypher = `
    MATCH (skill:Skill {id: $skillId})
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    
    RETURN skill.id as skillId,
           skill.name as skillName,
           collect(CASE WHEN prereq IS NOT NULL THEN {
             id: prereq.id,
             name: prereq.name,
             level: prereq.level,
             description: prereq.description
           } END) as prerequisites
  `
  
  const results = await runQuery<{
    skillId: string
    skillName: string
    prerequisites: Array<Skill>
  }>(cypher, { skillId })
  
  if (results.length === 0) {
    throw new Error(`Skill not found: ${skillId}`)
  }
  
  const result = results[0]
  const prereqs = result.prerequisites.filter(p => p !== null)
  
  const masteredPrereqs: SkillWithMastery[] = []
  const missingPrereqs: Skill[] = []
  
  for (const prereq of prereqs) {
    const mastery = masteryMap.get(prereq.id) ?? 0
    if (mastery >= MASTERY_THRESHOLD) {
      masteredPrereqs.push({
        ...prereq,
        mastery,
        status: 'mastered'
      })
    } else {
      missingPrereqs.push(prereq)
    }
  }
  
  return {
    skillId: result.skillId,
    skillName: result.skillName,
    prerequisitesMet: missingPrereqs.length === 0,
    missingPrereqs,
    masteredPrereqs
  }
}

/**
 * 获取学生可学习的技能列表（从 SQLite 读取掌握度）
 */
export async function getAvailableSkills(studentId: string): Promise<AvailableSkill[]> {
  try {
    // 从 SQLite 获取学生已掌握的技能ID
    const masteryRecords = await prisma.skillMastery.findMany({
      where: { userId: studentId, mastery: { gte: MASTERY_THRESHOLD } },
    })
    const masteredIds = masteryRecords.map(r => r.skillId)
    
    // 从 Neo4j 查找所有前置条件满足的技能
    const cypher = `
      // 查找所有前置条件满足的技能
      MATCH (skill:Skill)
      WHERE NOT skill.id IN $masteredIds
      
      OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
      WITH skill, $masteredIds as masteredIds, collect(prereq) as prerequisites
      WHERE ALL(p IN prerequisites WHERE p.id IN masteredIds) OR size(prerequisites) = 0
      
      // 获取关联课时
      OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
      
      // 获取推荐练习 (数据库中使用 IMPROVES 而不是 IMPROVED_BY)
      OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
      
      RETURN skill,
             prerequisites,
             collect(DISTINCT lesson) as relatedLessons,
             collect(DISTINCT drill) as recommendedDrills
      ORDER BY skill.level ASC, skill.name ASC
    `
    
    const results = await runQuery<{
      skill: Skill
      prerequisites: Skill[]
      relatedLessons: Lesson[]
      recommendedDrills: Drill[]
    }>(cypher, { masteredIds })
    
    return results.map(r => ({
      skill: r.skill,
      prerequisites: (r.prerequisites || []).filter(p => p !== null),
      relatedLessons: (r.relatedLessons || []).filter(l => l !== null),
      recommendedDrills: (r.recommendedDrills || []).filter(d => d !== null)
    }))
  } catch (error) {
    console.error('[LearningPathService] Error getting available skills:', error)
    // 返回所有初级技能作为默认
    return getDefaultAvailableSkills()
  }
}

/**
 * 获取默认可学习技能（当学生没有数据时）
 */
async function getDefaultAvailableSkills(): Promise<AvailableSkill[]> {
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (skill:Skill)
    WHERE skill.level = '初级'
    
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
    OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
    
    RETURN skill,
           collect(DISTINCT prereq) as prerequisites,
           collect(DISTINCT lesson) as relatedLessons,
           collect(DISTINCT drill) as recommendedDrills
    ORDER BY skill.name ASC
  `
  
  const results = await runQuery<{
    skill: Skill
    prerequisites: Skill[]
    relatedLessons: Lesson[]
    recommendedDrills: Drill[]
  }>(cypher, {})
  
  return results.map(r => ({
    skill: r.skill,
    prerequisites: (r.prerequisites || []).filter(p => p !== null),
    relatedLessons: (r.relatedLessons || []).filter(l => l !== null),
    recommendedDrills: (r.recommendedDrills || []).filter(d => d !== null)
  }))
}

/**
 * 获取技能详情（包含关联信息）
 */
export async function getSkillDetails(skillId: string): Promise<{
  skill: Skill
  prerequisites: Skill[]
  relatedLessons: Lesson[]
  recommendedDrills: Drill[]
} | null> {
  // 注意：数据库中 IS_PREREQUISITE_FOR 方向是 A->B 表示 A 是 B 的前置
  const cypher = `
    MATCH (skill:Skill {id: $skillId})
    
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    OPTIONAL MATCH (skill)-[:COVERED_IN]->(lesson:Lesson)
    OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
    
    RETURN skill,
           collect(DISTINCT prereq) as prerequisites,
           collect(DISTINCT lesson) as relatedLessons,
           collect(DISTINCT drill) as recommendedDrills
  `
  
  const results = await runQuery<{
    skill: Skill
    prerequisites: Skill[]
    relatedLessons: Lesson[]
    recommendedDrills: Drill[]
  }>(cypher, { skillId })
  
  if (results.length === 0) {
    return null
  }
  
  const r = results[0]
  return {
    skill: r.skill,
    prerequisites: (r.prerequisites || []).filter(p => p !== null),
    relatedLessons: (r.relatedLessons || []).filter(l => l !== null),
    recommendedDrills: (r.recommendedDrills || []).filter(d => d !== null)
  }
}


/**
 * 获取能力相关的推荐练习
 * 基于 REQUIRES_ABILITY 和 IMPROVED_BY 关系查询
 */
export async function getAbilityDrills(abilityId: string): Promise<{
  ability: { id: string; name: string; description?: string }
  relatedSkills: Skill[]
  recommendedDrills: Array<Drill & { relevanceScore: number }>
}> {
  // 注意：数据库中使用 IMPROVES 而不是 IMPROVED_BY
  const cypher = `
    MATCH (ability:Ability {id: $abilityId})
    
    // 获取需要该能力的技能
    OPTIONAL MATCH (skill:Skill)-[:REQUIRES_ABILITY]->(ability)
    
    // 获取可以提升该能力的练习（通过技能关联）
    OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
    
    WITH ability, 
         collect(DISTINCT skill) as skills,
         collect(DISTINCT {
           drill: drill,
           skillCount: count(DISTINCT skill)
         }) as drillData
    
    RETURN ability,
           skills,
           drillData
  `

  const results = await runQuery<{
    ability: { id: string; name: string; description?: string }
    skills: Skill[]
    drillData: Array<{ drill: Drill; skillCount: number }>
  }>(cypher, { abilityId })

  if (results.length === 0 || !results[0].ability) {
    throw new Error(`Ability not found: ${abilityId}`)
  }

  const r = results[0]
  const relatedSkills = (r.skills || []).filter(s => s !== null)
  
  // 计算练习的相关性分数并排序
  const drillsWithScore = (r.drillData || [])
    .filter(d => d.drill !== null)
    .map(d => ({
      ...d.drill,
      // 确保 relevanceScore 在 0-1 范围内
      relevanceScore: Math.min(1, d.skillCount / Math.max(relatedSkills.length, 1))
    }))
    .sort((a, b) => {
      // 先按相关性排序，再按强度排序
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore
      }
      // 强度排序：低 < 中 < 高
      const intensityOrder: Record<string, number> = { '低': 1, '中': 2, '高': 3 }
      return (intensityOrder[a.intensity || '中'] || 2) - (intensityOrder[b.intensity || '中'] || 2)
    })

  return {
    ability: r.ability,
    relatedSkills,
    recommendedDrills: drillsWithScore
  }
}

/**
 * 获取学生的能力进度（从 SQLite 读取掌握度）
 */
export async function getAbilityProgress(
  studentId: string,
  abilityId: string
): Promise<{
  ability: { id: string; name: string; description?: string }
  relatedSkills: Array<Skill & { mastery: number }>
  overallProgress: number
  recommendedDrills: Drill[]
}> {
  // 从 SQLite 获取学生技能掌握度
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { userId: studentId },
  })
  const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]))
  
  // 从 Neo4j 获取能力相关技能和练习
  const cypher = `
    MATCH (ability:Ability {id: $abilityId})
    
    // 获取需要该能力的技能
    OPTIONAL MATCH (skill:Skill)-[:REQUIRES_ABILITY]->(ability)
    
    // 获取推荐练习
    OPTIONAL MATCH (drill:Drill)-[:IMPROVES]->(skill)
    
    RETURN ability,
           collect(DISTINCT skill) as skills,
           collect(DISTINCT drill) as drills
  `

  const results = await runQuery<{
    ability: { id: string; name: string; description?: string }
    skills: Skill[]
    drills: Drill[]
  }>(cypher, { abilityId })

  if (results.length === 0 || !results[0].ability) {
    throw new Error(`Ability not found: ${abilityId}`)
  }

  const r = results[0]
  const skills = (r.skills || []).filter(s => s !== null)
  
  // 结合 SQLite 掌握度
  const relatedSkills = skills.map(skill => ({
    ...skill,
    mastery: masteryMap.get(skill.id) ?? 0
  }))

  // 计算平均进度
  const avgMastery = relatedSkills.length > 0
    ? relatedSkills.reduce((sum, s) => sum + s.mastery, 0) / relatedSkills.length
    : 0

  // 筛选出未掌握技能相关的练习
  const recommendedDrills = (r.drills || []).filter(d => d !== null)

  return {
    ability: r.ability,
    relatedSkills,
    overallProgress: avgMastery,
    recommendedDrills
  }
}

/**
 * 获取所有能力列表
 */
export async function getAllAbilities(): Promise<Array<{
  id: string
  name: string
  description?: string
  skillCount: number
}>> {
  const cypher = `
    MATCH (ability:Ability)
    OPTIONAL MATCH (skill:Skill)-[:REQUIRES_ABILITY]->(ability)
    
    RETURN ability,
           count(DISTINCT skill) as skillCount
    ORDER BY ability.name ASC
  `

  const results = await runQuery<{
    ability: { id: string; name: string; description?: string }
    skillCount: number
  }>(cypher, {})

  return results
    .filter(r => r.ability !== null)
    .map(r => ({
      id: r.ability.id,
      name: r.ability.name,
      description: r.ability.description,
      skillCount: r.skillCount
    }))
}

/**
 * 获取学生所有能力的进度概览（从 SQLite 读取掌握度）
 */
export async function getStudentAbilitiesOverview(studentId: string): Promise<Array<{
  ability: { id: string; name: string; description?: string }
  progress: number
  masteredSkillCount: number
  totalSkillCount: number
}>> {
  // 从 SQLite 获取学生技能掌握度
  const masteryRecords = await prisma.skillMastery.findMany({
    where: { userId: studentId },
  })
  const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]))
  
  // 从 Neo4j 获取所有能力及其关联技能
  const cypher = `
    MATCH (ability:Ability)
    OPTIONAL MATCH (skill:Skill)-[:REQUIRES_ABILITY]->(ability)
    
    RETURN ability,
           collect(DISTINCT skill) as skills
    ORDER BY ability.name ASC
  `

  const results = await runQuery<{
    ability: { id: string; name: string; description?: string }
    skills: Skill[]
  }>(cypher, {})

  return results
    .filter(r => r.ability !== null)
    .map(r => {
      const skills = (r.skills || []).filter(s => s !== null)
      const totalSkillCount = skills.length
      
      // 计算掌握的技能数和平均进度
      let masteredSkillCount = 0
      let totalMastery = 0
      
      for (const skill of skills) {
        const mastery = masteryMap.get(skill.id) ?? 0
        totalMastery += mastery
        if (mastery >= MASTERY_THRESHOLD) {
          masteredSkillCount++
        }
      }
      
      const progress = totalSkillCount > 0 ? totalMastery / totalSkillCount : 0
      
      return {
        ability: r.ability,
        progress,
        masteredSkillCount,
        totalSkillCount
      }
    })
    .sort((a, b) => b.progress - a.progress)  // 按进度降序排列
}
