# 需求文档

## 简介

本功能旨在优化知识图谱架构，将学生练习记录（Attempt）和学生节点（Student）从 Neo4j 知识图谱中移除，仅保留在 SQLite 学情数据库中。这将消除数据冗余，简化数据同步逻辑，并明确数据存储职责：Neo4j 专注于静态知识结构，SQLite 专注于动态学情数据。

## 术语表

- **Knowledge_Graph**: Neo4j 图数据库，存储羽毛球技能、步法、课时、错误、纠正方法等静态知识结构
- **Learning_Database**: SQLite 数据库（通过 Prisma ORM 访问），存储学生学情数据，包括练习记录和技能掌握度
- **Sync_Service**: 数据同步服务，负责在不同数据源之间同步数据
- **Skill_Mastery**: 技能掌握度，表示学生对某项技能的掌握程度（0-1 范围）
- **Practice_Attempt**: 练习尝试记录，记录学生每次练习的详细数据
- **MASTERS_Relation**: Neo4j 中表示学生掌握技能的关系类型（待移除）
- **HAS_ATTEMPT_Relation**: Neo4j 中表示学生拥有练习尝试的关系类型（待移除）

## 需求

### 需求 1：移除 Neo4j 中的学生练习数据

**用户故事：** 作为系统架构师，我希望从 Neo4j 中移除学生练习相关的节点和关系，以便知识图谱只存储静态知识结构。

#### 验收标准

1. WHEN 系统运行清理脚本 THEN Knowledge_Graph SHALL 删除所有 Attempt 节点及其关联关系（HAS_ATTEMPT、ON_SKILL）
2. WHEN 系统运行清理脚本 THEN Knowledge_Graph SHALL 删除所有 Student 节点及其关联关系（MASTERS）
3. WHEN 清理完成后 THEN Knowledge_Graph SHALL 仅保留 Skill、Footwork、Lesson、Mistake、Correction、Drill、Ability、Rule、TargetZone、Resource、Assessment、Rubric 等静态知识节点
4. IF 清理过程中发生错误 THEN Sync_Service SHALL 记录错误日志并报告清理状态

### 需求 2：重构数据同步服务

**用户故事：** 作为开发者，我希望重构同步服务，移除将练习记录同步到 Neo4j 的逻辑，以便简化数据流并消除冗余。

#### 验收标准

1. WHEN Sync_Service 被调用 THEN Sync_Service SHALL 不再执行 syncAttempt 函数将练习数据写入 Neo4j
2. WHEN Sync_Service 被调用 THEN Sync_Service SHALL 不再执行 syncStudent 函数将学生数据写入 Neo4j
3. WHEN Sync_Service 被调用 THEN Sync_Service SHALL 不再执行 recalculateMastery 函数更新 Neo4j 中的 MASTERS 关系
4. WHEN Sync_Service 被调用 THEN Sync_Service SHALL 不再执行 validateConsistency 函数检查 Neo4j 与 SQLite 的数据一致性
5. THE Sync_Service SHALL 移除所有与 Neo4j 学生数据同步相关的函数和导出

### 需求 3：更新技能图谱服务

**用户故事：** 作为开发者，我希望更新技能图谱服务，使其完全从 SQLite 查询学生掌握度数据，以便统一数据源。

#### 验收标准

1. WHEN 查询学生技能掌握度 THEN Skill_Graph_Service SHALL 从 Learning_Database 的 SkillMastery 表获取数据
2. WHEN 更新学生技能掌握度 THEN Skill_Graph_Service SHALL 仅更新 Learning_Database 的 SkillMastery 表
3. THE Skill_Graph_Service SHALL 移除 updateMastery 函数中写入 Neo4j MASTERS 关系的逻辑
4. THE Skill_Graph_Service SHALL 移除 batchUpdateMastery 函数中写入 Neo4j MASTERS 关系的逻辑
5. THE Skill_Graph_Service SHALL 移除 getStudentMasteryDetails 函数中从 Neo4j 查询 MASTERS 关系的逻辑

### 需求 4：更新类型定义

**用户故事：** 作为开发者，我希望更新知识图谱类型定义，移除与学生练习相关的类型，以便代码与新架构保持一致。

#### 验收标准

1. THE Knowledge_Graph_Types SHALL 移除 Student 接口定义
2. THE Knowledge_Graph_Types SHALL 移除 Attempt 接口定义
3. THE Knowledge_Graph_Types SHALL 从 RelationType 枚举中移除 MASTERS、HAS_ATTEMPT、ON_SKILL
4. THE Knowledge_Graph_Types SHALL 移除 MastersRelation 接口定义
5. THE Knowledge_Graph_Types SHALL 移除 AttemptData 接口定义

### 需求 5：更新课时技能服务

**用户故事：** 作为开发者，我希望更新课时技能服务，使其从 SQLite 查询学生掌握度，以便与新架构保持一致。

#### 验收标准

1. WHEN 查询学生课时技能关联 THEN Lesson_Skill_Service SHALL 从 Learning_Database 获取学生掌握度数据
2. WHEN 查询学生可学习技能 THEN Lesson_Skill_Service SHALL 从 Learning_Database 获取学生掌握度数据
3. THE Lesson_Skill_Service SHALL 移除所有从 Neo4j 查询 MASTERS 关系的 Cypher 语句

### 需求 6：保持现有功能完整性

**用户故事：** 作为用户，我希望重构后系统的所有功能保持正常工作，以便不影响日常使用。

#### 验收标准

1. WHEN 学生查看技能图谱 THEN 系统 SHALL 正确显示技能节点、关系和掌握度
2. WHEN 教师查看班级热力图 THEN 系统 SHALL 正确显示所有学生的技能掌握分布
3. WHEN 学生完成练习 THEN 系统 SHALL 正确记录练习数据到 Learning_Database
4. WHEN 查询学生学习概览 THEN 系统 SHALL 正确返回技能掌握、练习记录等数据
5. WHEN 系统启动 THEN 系统 SHALL 不再尝试同步学生数据到 Neo4j
