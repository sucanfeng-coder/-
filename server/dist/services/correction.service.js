"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCorrectionSuggestions = getCorrectionSuggestions;
exports.getCommonMistakes = getCommonMistakes;
exports.getCorrectionChain = getCorrectionChain;
exports.getSkillCorrectionSuggestions = getSkillCorrectionSuggestions;
exports.getMistakeDetails = getMistakeDetails;
exports.searchMistakes = searchMistakes;
/**
 * 纠错建议服务
 * 基于 Neo4j 知识图谱提供智能纠错建议
 * 利用 HAS_MISTAKE → FIXED_BY → PRACTICE_WITH 链路
 */
const neo4j_1 = require("../utils/neo4j");
/**
 * 根据错误标签获取纠正建议
 */
async function getCorrectionSuggestions(errorTags) {
    if (!errorTags || errorTags.length === 0) {
        return [];
    }
    // 查询与错误标签匹配的 Mistake 节点及其纠正链路
    const cypher = `
    UNWIND $errorTags as errorTag
    
    // 查找匹配的错误节点
    MATCH (mistake:Mistake)
    WHERE mistake.name CONTAINS errorTag 
       OR mistake.category CONTAINS errorTag
       OR mistake.description CONTAINS errorTag
    
    // 获取纠正方法
    OPTIONAL MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
    
    // 获取推荐练习
    OPTIONAL MATCH (correction)-[:PRACTICE_WITH]->(drill:Drill)
    
    WITH mistake, correction, collect(DISTINCT drill) as drills
    
    RETURN mistake,
           correction,
           drills,
           CASE 
             WHEN mistake.category = '关键错误' THEN 1
             WHEN mistake.category = '常见错误' THEN 2
             ELSE 3
           END as priority
    ORDER BY priority ASC
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { errorTags });
    // 去重并组装结果
    const suggestionMap = new Map();
    for (const r of results) {
        if (!r.mistake)
            continue;
        const key = r.mistake.id;
        if (!suggestionMap.has(key)) {
            suggestionMap.set(key, {
                mistake: r.mistake,
                correction: r.correction,
                recommendedDrills: (r.drills || []).filter(d => d !== null),
                priority: r.priority
            });
        }
        else {
            // 合并练习
            const existing = suggestionMap.get(key);
            const existingDrillIds = new Set(existing.recommendedDrills.map(d => d.id));
            for (const drill of r.drills || []) {
                if (drill && !existingDrillIds.has(drill.id)) {
                    existing.recommendedDrills.push(drill);
                }
            }
        }
    }
    return Array.from(suggestionMap.values())
        .sort((a, b) => a.priority - b.priority);
}
/**
 * 获取技能的常见错误
 */
async function getCommonMistakes(skillId) {
    const cypher = `
    MATCH (skill:Skill {id: $skillId})-[:HAS_MISTAKE]->(mistake:Mistake)
    RETURN mistake
    ORDER BY mistake.category ASC, mistake.name ASC
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { skillId });
    return results.map(r => r.mistake).filter(m => m !== null);
}
/**
 * 获取完整的纠错链路
 */
async function getCorrectionChain(mistakeId) {
    const cypher = `
    MATCH (mistake:Mistake {id: $mistakeId})
    
    // 获取所有纠正方法
    OPTIONAL MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
    
    // 获取每个纠正方法的推荐练习
    OPTIONAL MATCH (correction)-[:PRACTICE_WITH]->(drill:Drill)
    
    WITH mistake, 
         collect(DISTINCT correction) as corrections,
         collect(DISTINCT drill) as drills
    
    RETURN mistake,
           corrections,
           drills,
           REDUCE(total = 0, d IN drills | total + COALESCE(d.duration_min, 10)) as totalTime
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { mistakeId });
    if (results.length === 0 || !results[0].mistake) {
        return null;
    }
    const r = results[0];
    return {
        mistake: r.mistake,
        corrections: (r.corrections || []).filter(c => c !== null),
        drills: (r.drills || []).filter(d => d !== null),
        estimatedPracticeTime: r.totalTime || 0
    };
}
/**
 * 根据技能和错误标签获取针对性纠错建议
 */
async function getSkillCorrectionSuggestions(skillId, errorTags) {
    const cypher = `
    MATCH (skill:Skill {id: $skillId})-[:HAS_MISTAKE]->(mistake:Mistake)
    
    // 如果有错误标签，优先匹配
    WHERE size($errorTags) = 0 
       OR mistake.name IN $errorTags
       OR mistake.category IN $errorTags
       OR ANY(tag IN $errorTags WHERE mistake.description CONTAINS tag)
    
    // 获取纠正方法
    OPTIONAL MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
    
    // 获取推荐练习
    OPTIONAL MATCH (correction)-[:PRACTICE_WITH]->(drill:Drill)
    
    WITH mistake, correction, collect(DISTINCT drill) as drills
    
    RETURN mistake,
           correction,
           drills,
           CASE 
             WHEN mistake.name IN $errorTags THEN 1
             WHEN mistake.category IN $errorTags THEN 2
             ELSE 3
           END as priority
    ORDER BY priority ASC
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { skillId, errorTags: errorTags || [] });
    // 组装结果
    const suggestions = [];
    for (const r of results) {
        if (!r.mistake)
            continue;
        suggestions.push({
            mistake: r.mistake,
            correction: r.correction,
            recommendedDrills: (r.drills || []).filter(d => d !== null),
            priority: r.priority
        });
    }
    return suggestions;
}
/**
 * 获取错误详情（包含纠正方法和练习）
 */
async function getMistakeDetails(mistakeId) {
    const cypher = `
    MATCH (mistake:Mistake {id: $mistakeId})
    
    // 获取纠正方法和练习
    OPTIONAL MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
    OPTIONAL MATCH (correction)-[:PRACTICE_WITH]->(drill:Drill)
    
    // 获取相关技能
    OPTIONAL MATCH (skill:Skill)-[:HAS_MISTAKE]->(mistake)
    
    WITH mistake, correction, collect(DISTINCT drill) as drills, collect(DISTINCT skill) as skills
    
    RETURN mistake,
           collect({correction: correction, drills: drills}) as corrections,
           skills as relatedSkills
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { mistakeId });
    if (results.length === 0 || !results[0].mistake) {
        return null;
    }
    const r = results[0];
    return {
        mistake: r.mistake,
        corrections: (r.corrections || [])
            .filter(c => c.correction !== null)
            .map(c => ({
            correction: c.correction,
            drills: (c.drills || []).filter(d => d !== null)
        })),
        relatedSkills: (r.relatedSkills || []).filter(s => s !== null)
    };
}
/**
 * 搜索错误（按名称或描述）
 */
async function searchMistakes(query) {
    const cypher = `
    MATCH (mistake:Mistake)
    WHERE mistake.name CONTAINS $query
       OR mistake.description CONTAINS $query
       OR mistake.category CONTAINS $query
    RETURN mistake
    ORDER BY mistake.name ASC
    LIMIT 20
  `;
    const results = await (0, neo4j_1.runQuery)(cypher, { query });
    return results.map(r => r.mistake).filter(m => m !== null);
}
//# sourceMappingURL=correction.service.js.map