"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudentDashboard = getStudentDashboard;
exports.getStudentSkillGraph = getStudentSkillGraph;
exports.getClassHeatmap = getClassHeatmap;
exports.getSkillMasteryDistribution = getSkillMasteryDistribution;
/**
 * 技能图谱服务
 * 提供学生技能掌握图谱和班级热力图功能
 *
 * 数据来源：
 * - 技能结构、关系、错误纠正：Neo4j 知识图谱
 * - 学生掌握度、练习记录：SQLite 数据库
 */
const neo4j_1 = require("../utils/neo4j");
const database_1 = require("../utils/database");
// 掌握度阈值
const MASTERY_THRESHOLD = 0.6;
const WEAK_SKILL_THRESHOLD = 0.6;
// 学习区间阈值（用于推荐）
const LEARNING_ZONE_MIN = 0.3;
const LEARNING_ZONE_MAX = 0.6;
/**
 * 获取推荐优先级
 * 优先推荐学习区间 (30%-60%) 的技能
 */
function getRecommendationPriority(mastery) {
    if (mastery >= LEARNING_ZONE_MIN && mastery < LEARNING_ZONE_MAX)
        return 1; // 最高优先级
    if (mastery < LEARNING_ZONE_MIN)
        return 2; // 次优先级
    if (mastery >= LEARNING_ZONE_MAX && mastery < 0.8)
        return 3; // 低优先级
    return 4; // 已掌握，不推荐
}
/**
 * 获取推荐原因
 */
function getRecommendationReason(mastery) {
    if (mastery >= LEARNING_ZONE_MIN && mastery < LEARNING_ZONE_MAX) {
        return '正在学习中，继续练习可以快速提升';
    }
    if (mastery < LEARNING_ZONE_MIN) {
        return '基础薄弱，建议从基础开始练习';
    }
    if (mastery >= LEARNING_ZONE_MAX && mastery < 0.8) {
        return '已经熟练，再练习一下就能掌握';
    }
    return '已掌握';
}
/**
 * 获取学生技能仪表盘数据
 * 聚合技能掌握度（从 SQLite）、推荐和纠错建议（从 Neo4j）
 */
async function getStudentDashboard(studentId) {
    // 1. 从 SQLite 获取学生技能掌握度
    const masteryRecords = await database_1.prisma.skillMastery.findMany({
        where: { userId: studentId },
    });
    const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]));
    // 2. 从 Neo4j 获取所有技能信息
    const skillsCypher = `
    MATCH (skill:Skill)
    RETURN skill
    ORDER BY skill.level ASC, skill.name ASC
  `;
    const skillResults = await (0, neo4j_1.runQuery)(skillsCypher, {});
    // 构建技能列表（结合 SQLite 掌握度）
    const skills = skillResults
        .filter(r => r.skill)
        .map(r => ({
        id: r.skill.id,
        name: r.skill.name,
        level: r.skill.level || '初级',
        description: r.skill.description || '',
        mastery: masteryMap.get(r.skill.id) ?? 0
    }))
        .sort((a, b) => a.mastery - b.mastery); // 按掌握度升序
    // 3. 生成推荐（1-3个，优先学习区间）
    const recommendations = skills
        .filter(s => s.mastery < 0.8) // 排除已掌握的
        .map(s => ({
        skill: s,
        mastery: s.mastery,
        reason: getRecommendationReason(s.mastery),
        priority: getRecommendationPriority(s.mastery)
    }))
        .sort((a, b) => a.priority - b.priority)
        .slice(0, 3)
        .map(({ skill, mastery, reason }) => ({ skill, mastery, reason }));
    // 4. 获取常见错误和纠正建议（基于低掌握度技能）
    const lowMasterySkillIds = skills
        .filter(s => s.mastery < 0.8)
        .map(s => s.id)
        .slice(0, 5);
    let recentMistakes = [];
    if (lowMasterySkillIds.length > 0) {
        const mistakesCypher = `
      MATCH (skill:Skill)-[:HAS_MISTAKE]->(mistake:Mistake)
      WHERE skill.id IN $skillIds
      OPTIONAL MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
      RETURN skill, mistake, correction
      LIMIT 5
    `;
        const mistakeResults = await (0, neo4j_1.runQuery)(mistakesCypher, { skillIds: lowMasterySkillIds });
        recentMistakes = mistakeResults
            .filter(r => r.mistake && r.skill)
            .map(r => ({
            mistake: {
                id: r.mistake.id,
                name: r.mistake.name,
                description: r.mistake.description || '',
                category: r.mistake.category
            },
            correction: r.correction ? {
                id: r.correction.id,
                method: r.correction.method || '',
                steps: []
            } : null,
            relatedSkill: {
                id: r.skill.id,
                name: r.skill.name
            }
        }));
    }
    return {
        skills,
        recommendations,
        recentMistakes
    };
}
/**
 * 获取学生的技能掌握图谱
 * 技能关系从 Neo4j 获取，掌握度从 SQLite 获取
 */
async function getStudentSkillGraph(studentId) {
    // 1. 从 SQLite 获取学生技能掌握度
    const masteryRecords = await database_1.prisma.skillMastery.findMany({
        where: { userId: studentId },
    });
    const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r.mastery]));
    // 2. 从 Neo4j 获取所有技能及其关系
    const skillsCypher = `
    MATCH (skill:Skill)
    OPTIONAL MATCH (prereq:Skill)-[:PREREQ|IS_PREREQUISITE_FOR]->(skill)
    OPTIONAL MATCH (skill)-[:CONTRIBUTES_TO]->(tactic:Skill)
    OPTIONAL MATCH (skill)-[:RELATED_TO]->(related:Skill)
    
    WITH skill, 
         collect(DISTINCT prereq.id) as prereqIds,
         collect(DISTINCT tactic.id) as contributesToIds,
         collect(DISTINCT related.id) as relatedIds
    
    RETURN skill,
           prereqIds,
           contributesToIds,
           relatedIds
  `;
    const results = await (0, neo4j_1.runQuery)(skillsCypher, {});
    // 构建节点和边
    const nodes = [];
    const edges = [];
    for (const r of results) {
        if (!r.skill)
            continue;
        const mastery = masteryMap.get(r.skill.id) ?? 0;
        const prereqIds = r.prereqIds || [];
        const contributesToIds = r.contributesToIds || [];
        const relatedIds = r.relatedIds || [];
        // 计算技能状态
        let status;
        if (mastery >= MASTERY_THRESHOLD) {
            status = 'mastered';
        }
        else if (mastery > 0) {
            status = 'learning';
        }
        else {
            // 检查前置条件是否满足
            const prereqsMet = prereqIds.every(prereqId => {
                const prereqMastery = masteryMap.get(prereqId) ?? 0;
                return prereqMastery >= MASTERY_THRESHOLD;
            });
            status = prereqsMet || prereqIds.length === 0 ? 'available' : 'locked';
        }
        nodes.push({
            id: r.skill.id,
            name: r.skill.name,
            level: r.skill.level,
            mastery,
            status
        });
        // 添加前置依赖边 (前置技能 -> 当前技能)
        for (const prereqId of prereqIds) {
            const edgeExists = edges.some(e => e.source === prereqId && e.target === r.skill.id && e.type === 'prereq');
            if (!edgeExists) {
                edges.push({
                    source: prereqId,
                    target: r.skill.id,
                    type: 'prereq'
                });
            }
        }
        // 添加贡献关系边 (技能 -> 战术)
        for (const tacticId of contributesToIds) {
            // 避免重复添加
            const edgeExists = edges.some(e => e.source === r.skill.id && e.target === tacticId && e.type === 'contributes');
            if (!edgeExists) {
                edges.push({
                    source: r.skill.id,
                    target: tacticId,
                    type: 'contributes'
                });
            }
        }
        // 添加相关技能边 (技能 <-> 技能)
        for (const relatedId of relatedIds) {
            // 避免重复添加（只添加一个方向，因为 RELATED_TO 是双向的）
            const edgeExists = edges.some(e => (e.source === r.skill.id && e.target === relatedId && e.type === 'related') ||
                (e.source === relatedId && e.target === r.skill.id && e.type === 'related'));
            if (!edgeExists) {
                edges.push({
                    source: r.skill.id,
                    target: relatedId,
                    type: 'related'
                });
            }
        }
    }
    return { nodes, edges };
}
/**
 * 获取班级技能热力图数据
 * 技能信息从 Neo4j 获取，掌握度从 SQLite 获取
 */
async function getClassHeatmap(_classId, studentIds) {
    if (!studentIds || studentIds.length === 0) {
        return {
            skills: [],
            students: [],
            data: [],
            weakSkills: [],
            skillDetails: new Map()
        };
    }
    // 1. 从 SQLite 获取所有学生的技能掌握度
    const masteryRecords = await database_1.prisma.skillMastery.findMany({
        where: { userId: { in: studentIds } },
    });
    // 构建 studentId -> skillId -> mastery 映射
    const studentMasteryMap = new Map();
    for (const record of masteryRecords) {
        if (!studentMasteryMap.has(record.userId)) {
            studentMasteryMap.set(record.userId, new Map());
        }
        studentMasteryMap.get(record.userId).set(record.skillId, record.mastery);
    }
    // 2. 从 Neo4j 获取技能信息和常见错误
    const cypher = `
    MATCH (skill:Skill)
    OPTIONAL MATCH (skill)-[:HAS_MISTAKE]->(mistake:Mistake)
    RETURN skill, collect(DISTINCT mistake) as commonMistakes
    ORDER BY skill.level ASC, skill.name ASC
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, {});
    const skills = [];
    const students = [...new Set(studentIds)];
    const data = [];
    const weakSkills = [];
    const skillDetails = new Map();
    for (const r of results) {
        if (!r.skill)
            continue;
        skills.push(r.skill.id);
        // 构建该技能的掌握度数组
        const masteryRow = [];
        let totalMastery = 0;
        let studentCount = 0;
        for (const studentId of students) {
            const studentMastery = studentMasteryMap.get(studentId)?.get(r.skill.id) ?? 0;
            masteryRow.push(studentMastery);
            totalMastery += studentMastery;
            if (studentMastery > 0)
                studentCount++;
        }
        data.push(masteryRow);
        const avgMastery = students.length > 0 ? totalMastery / students.length : 0;
        // 识别薄弱技能
        if (avgMastery < WEAK_SKILL_THRESHOLD) {
            weakSkills.push(r.skill.id);
        }
        // 存储技能详情
        skillDetails.set(r.skill.id, {
            avgMastery,
            studentCount,
            commonMistakes: (r.commonMistakes || []).filter(m => m !== null)
        });
    }
    return {
        skills,
        students,
        data,
        weakSkills,
        skillDetails
    };
}
/**
 * 获取技能的学生掌握分布
 * 从 SQLite 查询掌握度数据
 */
async function getSkillMasteryDistribution(skillId, studentIds) {
    // 1. 从 Neo4j 获取技能信息
    const skillCypher = `
    MATCH (skill:Skill {id: $skillId})
    RETURN skill
  `;
    const skillResults = await (0, neo4j_1.runQuery)(skillCypher, { skillId });
    if (skillResults.length === 0 || !skillResults[0].skill) {
        throw new Error(`Skill not found: ${skillId}`);
    }
    const skill = skillResults[0].skill;
    // 2. 从 SQLite 获取学生掌握度
    const whereClause = { skillId };
    if (studentIds && studentIds.length > 0) {
        whereClause.userId = { in: studentIds };
    }
    const masteryRecords = await database_1.prisma.skillMastery.findMany({
        where: whereClause,
        include: {
            user: {
                select: { id: true, name: true }
            }
        }
    });
    // 3. 计算分布
    let mastered = 0;
    let proficient = 0;
    let learning = 0;
    let beginner = 0;
    const students = [];
    for (const record of masteryRecords) {
        const mastery = record.mastery;
        if (mastery >= 0.8)
            mastered++;
        else if (mastery >= 0.6)
            proficient++;
        else if (mastery >= 0.3)
            learning++;
        else
            beginner++;
        students.push({
            studentId: record.userId,
            studentName: record.user.name,
            mastery: record.mastery
        });
    }
    return {
        skill,
        distribution: { mastered, proficient, learning, beginner },
        students
    };
}
//# sourceMappingURL=skill-graph.service.js.map