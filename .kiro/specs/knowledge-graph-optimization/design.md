# 设计文档

## 概述

本设计文档描述了知识图谱架构优化的技术实现方案。核心目标是将学生学情数据（练习记录、技能掌握度）从 Neo4j 知识图谱中移除，统一存储在 SQLite 数据库中，实现数据存储职责的清晰分离：

- **Neo4j 知识图谱**：存储静态知识结构（技能、步法、课时、错误、纠正方法、练习方法等）
- **SQLite 学情数据库**：存储动态学情数据（学生信息、练习记录、技能掌握度）

## 架构

### 当前架构（重构前）

```mermaid
graph TB
    subgraph "Neo4j 知识图谱"
        S[Skill 技能]
        ST[Student 学生]
        A[Attempt 练习尝试]
        M[Mistake 错误]
        C[Correction 纠正]
        D[Drill 练习]
        L[Lesson 课时]
        
        ST -->|MASTERS| S
        ST -->|HAS_ATTEMPT| A
        A -->|ON_SKILL| S
        S -->|HAS_MISTAKE| M
        M -->|FIXED_BY| C
    end
    
    subgraph "SQLite 数据库"
        U[User 用户]
        SM[SkillMastery 技能掌握度]
        PA[PracticeAttempt 练习尝试]
        
        U --> SM
        U --> PA
    end
    
    SyncService[同步服务] -->|同步学生数据| ST
    SyncService -->|同步练习数据| A
```

### 目标架构（重构后）

```mermaid
graph TB
    subgraph "Neo4j 知识图谱（静态知识）"
        S[Skill 技能]
        M[Mistake 错误]
        C[Correction 纠正]
        D[Drill 练习]
        L[Lesson 课时]
        F[Footwork 步法]
        AB[Ability 能力]
        
        S -->|HAS_MISTAKE| M
        M -->|FIXED_BY| C
        S -->|PREREQ| S
        D -->|IMPROVES| S
        S -->|COVERED_IN| L
    end
    
    subgraph "SQLite 数据库（学情数据）"
        U[User 用户]
        SM[SkillMastery 技能掌握度]
        PA[PracticeAttempt 练习尝试]
        TR[TestRecord 测试记录]
        MA[MotionAnalysis 动作分析]
        
        U --> SM
        U --> PA
        U --> TR
        U --> MA
    end
    
    SkillService[技能图谱服务] -->|查询知识结构| S
    SkillService -->|查询掌握度| SM
```

## 组件和接口

### 1. 数据同步服务 (sync.service.ts)

**重构方案**：移除所有与 Neo4j 学生数据同步相关的函数

#### 需要移除的函数

| 函数名 | 说明 | 移除原因 |
|--------|------|----------|
| `syncAttempt` | 同步练习尝试到 Neo4j | 练习数据只存 SQLite |
| `batchSyncAttempts` | 批量同步练习尝试 | 同上 |
| `recalculateMastery` | 重新计算 Neo4j 中的掌握度 | 掌握度只存 SQLite |
| `recalculateAllMastery` | 重新计算所有掌握度 | 同上 |
| `validateConsistency` | 验证 Neo4j 与 SQLite 一致性 | 不再需要同步 |
| `syncStudent` | 同步学生到 Neo4j | 学生数据只存 SQLite |
| `fullSyncStudent` | 完整同步学生数据 | 同上 |
| `deleteAttempt` | 删除 Neo4j 中的 Attempt | 不再存储 Attempt |
| `getSyncStats` | 获取同步统计 | 不再需要同步统计 |
| `cleanupOldStudents` | 清理旧学生数据 | 不再存储学生 |
| `syncAllStudents` | 同步所有学生 | 同上 |
| `syncStudentProgress` | 同步学生进度 | 同上 |
| `syncAllStudentProgress` | 同步所有学生进度 | 同上 |
| `fullSync` | 完整同步 | 同上 |

#### 重构后的服务

重构后 `sync.service.ts` 将被完全移除或清空，因为所有同步逻辑都不再需要。

### 2. 技能图谱服务 (skill-graph.service.ts)

**重构方案**：移除写入 Neo4j MASTERS 关系的逻辑，保留从 SQLite 查询掌握度的逻辑

#### 需要移除的函数

| 函数名 | 说明 | 移除原因 |
|--------|------|----------|
| `updateMastery` | 更新 Neo4j 中的 MASTERS 关系 | 掌握度只存 SQLite |
| `batchUpdateMastery` | 批量更新 MASTERS 关系 | 同上 |
| `getStudentMasteryDetails` | 从 Neo4j 查询掌握度详情 | 改用 SQLite 查询 |

#### 保留并优化的函数

| 函数名 | 当前实现 | 优化方案 |
|--------|----------|----------|
| `getStudentDashboard` | 已从 SQLite 查询掌握度 | 保持不变 |
| `getStudentSkillGraph` | 已从 SQLite 查询掌握度 | 保持不变 |
| `getClassHeatmap` | 已从 SQLite 查询掌握度 | 保持不变 |
| `getSkillMasteryDistribution` | 从 Neo4j 查询 | 改为从 SQLite 查询 |

### 3. 课时技能服务 (lesson-skill.service.ts)

**重构方案**：修改从 Neo4j 查询 MASTERS 关系的函数，改为从 SQLite 查询

#### 需要修改的函数

| 函数名 | 当前实现 | 修改方案 |
|--------|----------|----------|
| `getStudentLessonProgress` | 从 Neo4j 查询 MASTERS | 先从 SQLite 查询掌握度，再查询 Neo4j 技能关系 |
| `getRecommendedNextLesson` | 从 Neo4j 查询 MASTERS | 先从 SQLite 查询掌握度，再查询 Neo4j 课时信息 |

### 4. 类型定义 (knowledge-graph.ts)

**重构方案**：移除与学生练习相关的类型定义

#### 需要移除的类型

| 类型名 | 说明 |
|--------|------|
| `Student` | 学生节点接口 |
| `Attempt` | 练习尝试节点接口 |
| `MastersRelation` | MASTERS 关系属性接口 |
| `AttemptData` | 练习尝试数据接口 |
| `RelationType.MASTERS` | MASTERS 关系类型枚举值 |
| `RelationType.HAS_ATTEMPT` | HAS_ATTEMPT 关系类型枚举值 |
| `RelationType.ON_SKILL` | ON_SKILL 关系类型枚举值 |

### 5. 清理脚本 (cleanup-neo4j.ts)

**重构方案**：扩展现有清理脚本，增加清理 Attempt 节点的逻辑

#### 清理顺序

1. 删除 MASTERS 关系
2. 删除 HAS_ATTEMPT 关系
3. 删除 ON_SKILL 关系
4. 删除 Attempt 节点
5. 删除 Student 节点
6. 验证清理结果

## 数据模型

### Neo4j 保留的节点类型

| 节点类型 | 说明 | 主要属性 |
|----------|------|----------|
| Skill | 技能 | id, name, level, description |
| Footwork | 步法 | id, name, level, description |
| Lesson | 课时 | id, week, title, objectives |
| Mistake | 错误 | id, name, category, description |
| Correction | 纠正方法 | id, name, method |
| Drill | 练习方法 | id, name, duration_min, intensity, setup |
| Ability | 能力 | id, name, description |
| Rule | 规则 | id, name, category, text |
| TargetZone | 目标区域 | id, name, description |
| Resource | 资源 | id, name, type, url |
| Assessment | 评估 | id, name, type, description |
| Rubric | 评分标准 | id, name, criteria |

### Neo4j 保留的关系类型

| 关系类型 | 说明 | 起点 → 终点 |
|----------|------|-------------|
| PREREQ | 前置依赖 | Skill → Skill |
| IS_PREREQUISITE_FOR | 前置依赖（别名） | Skill → Skill |
| COVERED_IN | 技能覆盖课时 | Skill → Lesson |
| RELATED_TO | 相关技能 | Skill → Skill |
| CONTRIBUTES_TO | 贡献于战术 | Skill → Skill |
| HAS_MISTAKE | 常见错误 | Skill → Mistake |
| FIXED_BY | 纠正方法 | Mistake → Correction |
| PRACTICE_WITH | 练习方法 | Correction → Drill |
| IMPROVES | 提升技能 | Drill → Skill |
| REQUIRES_ABILITY | 需要能力 | Skill → Ability |
| HAS_TARGET | 目标区域 | Skill → TargetZone |
| USES_RESOURCE | 使用资源 | Lesson → Resource |
| ASSESSES | 评估 | Assessment → Skill |
| HAS_RUBRIC | 评分标准 | Assessment → Rubric |

### Neo4j 移除的节点和关系

| 类型 | 名称 | 说明 |
|------|------|------|
| 节点 | Student | 学生节点 |
| 节点 | Attempt | 练习尝试节点 |
| 关系 | MASTERS | 学生掌握技能 |
| 关系 | HAS_ATTEMPT | 学生拥有练习尝试 |
| 关系 | ON_SKILL | 练习尝试针对技能 |

### SQLite 数据模型（保持不变）

学情数据继续使用现有的 SQLite 表：

- `User` - 用户信息
- `SkillMastery` - 技能掌握度
- `PracticeAttempt` - 练习尝试记录
- `TestRecord` - 测试记录
- `MotionAnalysis` - 动作分析



## 正确性属性

*正确性属性是系统在所有有效执行中应保持为真的特征或行为——本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### Property 1: Neo4j 清理完整性

*对于任意* Neo4j 数据库状态，执行清理脚本后，数据库中不应存在任何 Student 节点、Attempt 节点、MASTERS 关系、HAS_ATTEMPT 关系或 ON_SKILL 关系。

**验证: 需求 1.1, 1.2, 1.3**

### Property 2: 静态知识节点保留

*对于任意* Neo4j 数据库状态，执行清理脚本后，所有 Skill、Footwork、Lesson、Mistake、Correction、Drill、Ability、Rule、TargetZone、Resource、Assessment、Rubric 节点及其相互关系应保持不变。

**验证: 需求 1.3**

### Property 3: 掌握度数据源一致性

*对于任意* 学生 ID 和技能 ID，从 Skill_Graph_Service 或 Lesson_Skill_Service 查询到的掌握度值应与 SQLite SkillMastery 表中的值完全一致。

**验证: 需求 3.1, 5.1, 5.2**

### Property 4: 掌握度更新隔离性

*对于任意* 掌握度更新操作，更新后 SQLite SkillMastery 表中的数据应反映更新，而 Neo4j 中不应创建或修改任何 MASTERS 关系。

**验证: 需求 3.2**

### Property 5: 技能图谱数据完整性

*对于任意* 学生 ID，getStudentSkillGraph 返回的图谱应包含所有 Neo4j 中的技能节点和关系，且每个节点的掌握度应与 SQLite 中的数据一致。

**验证: 需求 6.1**

### Property 6: 班级热力图数据完整性

*对于任意* 班级 ID 和学生 ID 列表，getClassHeatmap 返回的热力图数据应包含所有技能和所有学生的掌握度矩阵，且数据应与 SQLite 中的数据一致。

**验证: 需求 6.2**

### Property 7: 练习记录持久化

*对于任意* 有效的练习尝试数据，调用 recordPracticeAttempt 后，SQLite PracticeAttempt 表中应存在对应记录，且 SkillMastery 表中的掌握度应正确更新。

**验证: 需求 6.3**

### Property 8: 同步服务函数移除

*对于* sync.service.ts 模块，不应导出 syncAttempt、syncStudent、recalculateMastery、validateConsistency 等与 Neo4j 学生数据同步相关的函数。

**验证: 需求 2.1, 2.2, 2.3, 2.4, 2.5**

### Property 9: 类型定义清理

*对于* knowledge-graph.ts 模块，不应包含 Student、Attempt、MastersRelation、AttemptData 接口定义，RelationType 枚举不应包含 MASTERS、HAS_ATTEMPT、ON_SKILL 值。

**验证: 需求 4.1, 4.2, 4.3, 4.4, 4.5**

## 错误处理

### 清理脚本错误处理

| 错误场景 | 处理方式 |
|----------|----------|
| Neo4j 连接失败 | 记录错误日志，抛出异常，脚本退出 |
| 删除操作失败 | 记录错误日志，继续执行后续删除操作，最后报告失败数量 |
| 验证失败 | 记录警告日志，报告未完全清理的节点/关系数量 |

### 服务层错误处理

| 错误场景 | 处理方式 |
|----------|----------|
| SQLite 查询失败 | 记录错误日志，返回空数据或抛出异常 |
| Neo4j 查询失败 | 记录错误日志，返回空数据或抛出异常 |
| 学生不存在 | 返回空掌握度数据（mastery = 0） |
| 技能不存在 | 抛出 "Skill not found" 异常 |

### 数据一致性保证

由于移除了 Neo4j 与 SQLite 之间的数据同步，不再需要处理数据不一致的情况。所有学情数据都存储在 SQLite 中，由 Prisma ORM 保证事务一致性。

## 测试策略

### 单元测试

单元测试用于验证具体示例和边界情况：

1. **清理脚本测试**
   - 测试清理空数据库的情况
   - 测试清理包含 Student/Attempt 节点的数据库
   - 测试清理过程中的错误处理

2. **服务函数测试**
   - 测试 getStudentSkillGraph 返回正确的图谱结构
   - 测试 getClassHeatmap 返回正确的热力图数据
   - 测试 getStudentLessonProgress 返回正确的进度数据

3. **类型检查测试**
   - 验证移除的类型不再存在
   - 验证保留的类型仍然可用

### 属性测试

属性测试用于验证跨所有输入的通用属性。使用 `fast-check` 库进行属性测试。

**测试配置**：每个属性测试至少运行 100 次迭代。

1. **Property 1 测试: Neo4j 清理完整性**
   - 生成随机的 Student 和 Attempt 节点
   - 执行清理脚本
   - 验证所有相关节点和关系被删除
   - **标签**: Feature: knowledge-graph-optimization, Property 1: Neo4j 清理完整性

2. **Property 3 测试: 掌握度数据源一致性**
   - 生成随机的学生 ID 和技能 ID
   - 在 SQLite 中创建对应的 SkillMastery 记录
   - 调用服务查询掌握度
   - 验证返回值与 SQLite 数据一致
   - **标签**: Feature: knowledge-graph-optimization, Property 3: 掌握度数据源一致性

3. **Property 5 测试: 技能图谱数据完整性**
   - 生成随机的学生 ID
   - 在 SQLite 中创建随机的 SkillMastery 记录
   - 调用 getStudentSkillGraph
   - 验证返回的图谱包含所有技能节点且掌握度正确
   - **标签**: Feature: knowledge-graph-optimization, Property 5: 技能图谱数据完整性

4. **Property 7 测试: 练习记录持久化**
   - 生成随机的练习尝试数据
   - 调用 recordPracticeAttempt
   - 验证 SQLite 中存在对应记录
   - 验证 SkillMastery 正确更新
   - **标签**: Feature: knowledge-graph-optimization, Property 7: 练习记录持久化

### 集成测试

集成测试用于验证端到端功能：

1. **API 端点测试**
   - 测试 `/api/dashboard/student/:id/skills` 返回正确数据
   - 测试 `/api/dashboard/class/:id/heatmap` 返回正确数据
   - 测试练习记录 API 正确保存数据

2. **服务集成测试**
   - 测试 Skill_Graph_Service 与 SQLite 的集成
   - 测试 Lesson_Skill_Service 与 SQLite 的集成

### 回归测试

确保重构后现有功能不受影响：

1. 学生技能图谱显示正常
2. 班级热力图显示正常
3. 练习记录功能正常
4. 学习概览功能正常
