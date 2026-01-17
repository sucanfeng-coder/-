"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Neo4j 数据清理脚本
 * 移除学生学情相关的节点和关系：
 * - Student 节点
 * - Attempt 节点
 * - MASTERS 关系
 * - HAS_ATTEMPT 关系
 * - ON_SKILL 关系
 *
 * 学生学情数据已迁移到 SQLite 数据库
 *
 * 运行方式: npx tsx src/scripts/cleanup-neo4j.ts
 */
const neo4j_1 = require("../utils/neo4j");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
async function cleanupNeo4j() {
    console.log('🧹 开始清理 Neo4j 中的学生学情数据...\n');
    const result = {
        studentsDeleted: 0,
        attemptsDeleted: 0,
        mastersDeleted: 0,
        hasAttemptDeleted: 0,
        onSkillDeleted: 0,
        errors: []
    };
    // 1. 查看当前状态
    console.log('📊 当前状态:');
    const studentCount = await (0, neo4j_1.runQuery)('MATCH (s:Student) RETURN count(s) as count');
    console.log(`  - Student 节点: ${studentCount[0]?.count || 0}`);
    const attemptCount = await (0, neo4j_1.runQuery)('MATCH (a:Attempt) RETURN count(a) as count');
    console.log(`  - Attempt 节点: ${attemptCount[0]?.count || 0}`);
    const mastersCount = await (0, neo4j_1.runQuery)('MATCH ()-[m:MASTERS]->() RETURN count(m) as count');
    console.log(`  - MASTERS 关系: ${mastersCount[0]?.count || 0}`);
    const hasAttemptCount = await (0, neo4j_1.runQuery)('MATCH ()-[r:HAS_ATTEMPT]->() RETURN count(r) as count');
    console.log(`  - HAS_ATTEMPT 关系: ${hasAttemptCount[0]?.count || 0}`);
    const onSkillCount = await (0, neo4j_1.runQuery)('MATCH ()-[r:ON_SKILL]->() RETURN count(r) as count');
    console.log(`  - ON_SKILL 关系: ${onSkillCount[0]?.count || 0}`);
    console.log('\n🗑️ 开始删除...');
    // 2. 删除 MASTERS 关系
    try {
        console.log('  删除 MASTERS 关系...');
        const mastersResult = await (0, neo4j_1.runQuery)('MATCH ()-[m:MASTERS]->() DELETE m RETURN count(m) as count', {}, 'WRITE');
        result.mastersDeleted = mastersCount[0]?.count || 0;
        console.log(`    ✓ 已删除 ${result.mastersDeleted} 个 MASTERS 关系`);
    }
    catch (error) {
        result.errors.push(`删除 MASTERS 关系失败: ${error}`);
        console.log(`    ✗ 删除失败: ${error}`);
    }
    // 3. 删除 HAS_ATTEMPT 关系
    try {
        console.log('  删除 HAS_ATTEMPT 关系...');
        await (0, neo4j_1.runQuery)('MATCH ()-[r:HAS_ATTEMPT]->() DELETE r', {}, 'WRITE');
        result.hasAttemptDeleted = hasAttemptCount[0]?.count || 0;
        console.log(`    ✓ 已删除 ${result.hasAttemptDeleted} 个 HAS_ATTEMPT 关系`);
    }
    catch (error) {
        result.errors.push(`删除 HAS_ATTEMPT 关系失败: ${error}`);
        console.log(`    ✗ 删除失败: ${error}`);
    }
    // 4. 删除 ON_SKILL 关系
    try {
        console.log('  删除 ON_SKILL 关系...');
        await (0, neo4j_1.runQuery)('MATCH ()-[r:ON_SKILL]->() DELETE r', {}, 'WRITE');
        result.onSkillDeleted = onSkillCount[0]?.count || 0;
        console.log(`    ✓ 已删除 ${result.onSkillDeleted} 个 ON_SKILL 关系`);
    }
    catch (error) {
        result.errors.push(`删除 ON_SKILL 关系失败: ${error}`);
        console.log(`    ✗ 删除失败: ${error}`);
    }
    // 5. 删除 Attempt 节点（先删除所有关系）
    try {
        console.log('  删除 Attempt 节点...');
        await (0, neo4j_1.runQuery)('MATCH (a:Attempt) DETACH DELETE a', {}, 'WRITE');
        result.attemptsDeleted = attemptCount[0]?.count || 0;
        console.log(`    ✓ 已删除 ${result.attemptsDeleted} 个 Attempt 节点`);
    }
    catch (error) {
        result.errors.push(`删除 Attempt 节点失败: ${error}`);
        console.log(`    ✗ 删除失败: ${error}`);
    }
    // 6. 删除 Student 节点（先删除所有关系）
    try {
        console.log('  删除 Student 节点...');
        await (0, neo4j_1.runQuery)('MATCH (s:Student) DETACH DELETE s', {}, 'WRITE');
        result.studentsDeleted = studentCount[0]?.count || 0;
        console.log(`    ✓ 已删除 ${result.studentsDeleted} 个 Student 节点`);
    }
    catch (error) {
        result.errors.push(`删除 Student 节点失败: ${error}`);
        console.log(`    ✗ 删除失败: ${error}`);
    }
    // 7. 验证清理结果
    console.log('\n✅ 验证清理结果:');
    const studentAfter = await (0, neo4j_1.runQuery)('MATCH (s:Student) RETURN count(s) as count');
    const attemptAfter = await (0, neo4j_1.runQuery)('MATCH (a:Attempt) RETURN count(a) as count');
    const mastersAfter = await (0, neo4j_1.runQuery)('MATCH ()-[m:MASTERS]->() RETURN count(m) as count');
    const hasAttemptAfter = await (0, neo4j_1.runQuery)('MATCH ()-[r:HAS_ATTEMPT]->() RETURN count(r) as count');
    const onSkillAfter = await (0, neo4j_1.runQuery)('MATCH ()-[r:ON_SKILL]->() RETURN count(r) as count');
    console.log(`  - Student 节点: ${studentAfter[0]?.count || 0}`);
    console.log(`  - Attempt 节点: ${attemptAfter[0]?.count || 0}`);
    console.log(`  - MASTERS 关系: ${mastersAfter[0]?.count || 0}`);
    console.log(`  - HAS_ATTEMPT 关系: ${hasAttemptAfter[0]?.count || 0}`);
    console.log(`  - ON_SKILL 关系: ${onSkillAfter[0]?.count || 0}`);
    // 检查是否完全清理
    const isClean = (studentAfter[0]?.count || 0) === 0 &&
        (attemptAfter[0]?.count || 0) === 0 &&
        (mastersAfter[0]?.count || 0) === 0 &&
        (hasAttemptAfter[0]?.count || 0) === 0 &&
        (onSkillAfter[0]?.count || 0) === 0;
    if (!isClean) {
        console.log('\n⚠️ 警告: 部分数据未完全清理');
    }
    // 8. 验证保留的静态知识节点
    console.log('\n📚 保留的静态知识节点:');
    const skillCount = await (0, neo4j_1.runQuery)('MATCH (s:Skill) RETURN count(s) as count');
    console.log(`  - Skill 节点: ${skillCount[0]?.count || 0}`);
    const footworkCount = await (0, neo4j_1.runQuery)('MATCH (f:Footwork) RETURN count(f) as count');
    console.log(`  - Footwork 节点: ${footworkCount[0]?.count || 0}`);
    const lessonCount = await (0, neo4j_1.runQuery)('MATCH (l:Lesson) RETURN count(l) as count');
    console.log(`  - Lesson 节点: ${lessonCount[0]?.count || 0}`);
    const mistakeCount = await (0, neo4j_1.runQuery)('MATCH (m:Mistake) RETURN count(m) as count');
    console.log(`  - Mistake 节点: ${mistakeCount[0]?.count || 0}`);
    const correctionCount = await (0, neo4j_1.runQuery)('MATCH (c:Correction) RETURN count(c) as count');
    console.log(`  - Correction 节点: ${correctionCount[0]?.count || 0}`);
    const drillCount = await (0, neo4j_1.runQuery)('MATCH (d:Drill) RETURN count(d) as count');
    console.log(`  - Drill 节点: ${drillCount[0]?.count || 0}`);
    const abilityCount = await (0, neo4j_1.runQuery)('MATCH (a:Ability) RETURN count(a) as count');
    console.log(`  - Ability 节点: ${abilityCount[0]?.count || 0}`);
    // 9. 输出错误信息
    if (result.errors.length > 0) {
        console.log('\n❌ 错误:');
        result.errors.forEach(e => console.log(`  - ${e}`));
    }
    console.log('\n🎉 Neo4j 学情数据清理完成！');
    console.log('   学生学情数据现在只存储在 SQLite 数据库中。');
    return result;
}
// 运行脚本
cleanupNeo4j()
    .then((result) => {
    if (result.errors.length > 0) {
        process.exit(1);
    }
    process.exit(0);
})
    .catch(err => {
    console.error('❌ 脚本执行失败:', err);
    process.exit(1);
});
//# sourceMappingURL=cleanup-neo4j.js.map