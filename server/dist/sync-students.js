"use strict";
/**
 * 学生数据同步脚本（已废弃）
 *
 * 注意：此脚本已不再需要。
 * 学生学情数据（练习记录、技能掌握度）现在只存储在 SQLite 数据库中，
 * 不再同步到 Neo4j 知识图谱。
 *
 * 知识图谱（Neo4j）只存储静态知识结构：
 * - 技能（Skill）
 * - 步法（Footwork）
 * - 课时（Lesson）
 * - 错误（Mistake）
 * - 纠正方法（Correction）
 * - 练习方法（Drill）
 * 等静态知识节点和关系。
 *
 * 学情数据管理请使用 skill-mastery.service.ts 中的函数。
 */
console.log('⚠️ 此脚本已废弃');
console.log('');
console.log('学生学情数据现在只存储在 SQLite 数据库中，不再同步到 Neo4j。');
console.log('');
console.log('如需管理学情数据，请使用以下方式：');
console.log('  - 通过 API: /api/knowledge-graph/mastery');
console.log('  - 通过服务: skill-mastery.service.ts');
console.log('');
console.log('如需清理 Neo4j 中的旧学生数据，请运行：');
console.log('  npx tsx src/scripts/cleanup-neo4j.ts');
process.exit(0);
//# sourceMappingURL=sync-students.js.map