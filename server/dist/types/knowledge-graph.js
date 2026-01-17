"use strict";
/**
 * 知识图谱类型定义
 * 定义 Neo4j 图数据库中的节点和关系类型
 *
 * 注意：学生学情数据（练习记录、掌握度）存储在 SQLite 数据库中，
 * 不再存储在 Neo4j 知识图谱中。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationType = void 0;
// ============ 关系类型 ============
/**
 * 关系类型枚举
 * 注意：学生相关的关系类型（MASTERS、HAS_ATTEMPT、ON_SKILL）已移除，
 * 学情数据现在存储在 SQLite 数据库中。
 */
var RelationType;
(function (RelationType) {
    // 技能相关
    RelationType["PREREQ"] = "PREREQ";
    RelationType["COVERED_IN"] = "COVERED_IN";
    RelationType["RELATED_TO"] = "RELATED_TO";
    RelationType["REQUIRES_ABILITY"] = "REQUIRES_ABILITY";
    RelationType["HAS_TARGET"] = "HAS_TARGET";
    // 错误纠正相关
    RelationType["HAS_MISTAKE"] = "HAS_MISTAKE";
    RelationType["FIXED_BY"] = "FIXED_BY";
    RelationType["PRACTICE_WITH"] = "PRACTICE_WITH";
    RelationType["IMPROVED_BY"] = "IMPROVED_BY";
    // 资源相关
    RelationType["USES_RESOURCE"] = "USES_RESOURCE";
    RelationType["ASSESSES"] = "ASSESSES";
    RelationType["HAS_RUBRIC"] = "HAS_RUBRIC";
})(RelationType || (exports.RelationType = RelationType = {}));
//# sourceMappingURL=knowledge-graph.js.map