# 实现计划: 知识图谱架构优化

## 概述

本实现计划将知识图谱架构优化分解为可执行的编码任务，按照依赖顺序排列。首先更新类型定义，然后重构各服务，最后扩展清理脚本并进行测试。

## 任务

- [x] 1. 更新类型定义
  - [x] 1.1 修改 `server/src/types/knowledge-graph.ts`，移除学生相关类型
    - 移除 `Student` 接口定义
    - 移除 `Attempt` 接口定义
    - 从 `RelationType` 枚举中移除 `MASTERS`、`HAS_ATTEMPT`、`ON_SKILL`
    - 移除 `MastersRelation` 接口定义
    - 移除 `AttemptData` 接口定义
    - _需求: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 2. 重构数据同步服务
  - [x] 2.1 清空 `server/src/services/sync.service.ts`
    - 移除所有与 Neo4j 学生数据同步相关的函数
    - 移除 `syncAttempt`、`batchSyncAttempts`、`recalculateMastery`、`recalculateAllMastery`
    - 移除 `validateConsistency`、`syncStudent`、`fullSyncStudent`、`deleteAttempt`
    - 移除 `getSyncStats`、`cleanupOldStudents`、`syncAllStudents`
    - 移除 `syncStudentProgress`、`syncAllStudentProgress`、`fullSync`
    - 保留文件但导出空对象或完全删除文件
    - _需求: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 3. 重构技能图谱服务
  - [x] 3.1 修改 `server/src/services/skill-graph.service.ts`
    - 移除 `updateMastery` 函数（写入 Neo4j MASTERS 关系）
    - 移除 `batchUpdateMastery` 函数
    - 移除 `getStudentMasteryDetails` 函数
    - 修改 `getSkillMasteryDistribution` 函数，改为从 SQLite 查询
    - _需求: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 3.2 编写属性测试验证掌握度数据源一致性
    - **Property 3: 掌握度数据源一致性**
    - **验证: 需求 3.1, 5.1, 5.2**

- [x] 4. 重构课时技能服务
  - [x] 4.1 修改 `server/src/services/lesson-skill.service.ts`
    - 修改 `getStudentLessonProgress` 函数，从 SQLite 查询掌握度
    - 修改 `getRecommendedNextLesson` 函数，从 SQLite 查询掌握度
    - 移除 Cypher 查询中的 MASTERS 关系查询
    - _需求: 5.1, 5.2, 5.3_

- [x] 5. 检查点 - 确保类型检查通过
  - 运行 `npm run build` 确保 TypeScript 编译通过
  - 检查是否有未解决的类型错误
  - 如有问题请询问用户

- [x] 6. 扩展清理脚本
  - [x] 6.1 修改 `server/src/scripts/cleanup-neo4j.ts`
    - 添加删除 Attempt 节点的逻辑
    - 添加删除 HAS_ATTEMPT 关系的逻辑
    - 添加删除 ON_SKILL 关系的逻辑
    - 添加清理结果验证
    - _需求: 1.1, 1.2, 1.3, 1.4_
  - [x] 6.2 编写属性测试验证清理完整性
    - **Property 1: Neo4j 清理完整性**
    - **验证: 需求 1.1, 1.2, 1.3**

- [x] 7. 更新相关引用
  - [x] 7.1 搜索并更新所有引用已移除函数的代码
    - 检查路由文件中对 sync.service 的引用
    - 检查其他服务文件中的引用
    - 移除或更新相关导入语句
    - _需求: 2.5_

- [x] 8. 检查点 - 确保所有测试通过
  - 运行 `npm test` 确保所有测试通过
  - 如有失败的测试，修复相关代码
  - 如有问题请询问用户

- [x] 9. 功能验证
  - [x] 9.1 编写属性测试验证技能图谱数据完整性
    - **Property 5: 技能图谱数据完整性**
    - **验证: 需求 6.1**
  - [x] 9.2 编写属性测试验证练习记录持久化
    - **Property 7: 练习记录持久化**
    - **验证: 需求 6.3**

- [x] 10. 最终检查点 - 确保所有测试通过
  - 运行 `npm test` 确保所有测试通过
  - 运行 `npm run build` 确保编译通过
  - 如有问题请询问用户

## 备注

- 每个任务都引用了具体的需求以便追溯
- 检查点任务用于确保增量验证
- 属性测试验证通用正确性属性
- 单元测试验证具体示例和边界情况
