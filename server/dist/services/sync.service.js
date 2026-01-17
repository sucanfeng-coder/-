"use strict";
/**
 * 数据同步服务
 *
 * 注意：此服务已重构。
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
 * - 能力（Ability）
 * 等静态知识节点和关系。
 *
 * 学情数据请使用 skill-mastery.service.ts 中的函数：
 * - getStudentSkillMastery() - 获取学生技能掌握度
 * - recordPracticeAttempt() - 记录练习尝试
 * - updateSkillMastery() - 更新技能掌握度
 * - getStudentLearningOverview() - 获取学生学习概览
 */
// 此文件保留为空，所有同步函数已移除
// 学情数据管理请使用 skill-mastery.service.ts
//# sourceMappingURL=sync.service.js.map