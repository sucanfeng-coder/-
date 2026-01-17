/**
 * 数据同步服务属性测试（已废弃）
 * 
 * 注意：sync.service.ts 已被重构，不再将学生学情数据同步到 Neo4j。
 * 学生学情数据现在只存储在 SQLite 数据库中。
 * 
 * 相关测试已迁移到：
 * - skill-mastery.property.test.ts - 技能掌握度服务测试
 * - skill-graph.property.test.ts - 技能图谱服务测试
 */

describe('Sync Service (Deprecated)', () => {
  it('should be deprecated - sync service no longer syncs student data to Neo4j', () => {
    // sync.service.ts 已被重构
    // 学生学情数据现在只存储在 SQLite 数据库中
    // 不再需要同步到 Neo4j
    expect(true).toBe(true)
  })

  it('should use skill-mastery.service for student learning data', () => {
    // 学情数据管理请使用 skill-mastery.service.ts
    // - getStudentSkillMastery() - 获取学生技能掌握度
    // - recordPracticeAttempt() - 记录练习尝试
    // - updateSkillMastery() - 更新技能掌握度
    expect(true).toBe(true)
  })
})
