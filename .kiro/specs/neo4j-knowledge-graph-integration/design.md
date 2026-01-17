# Neo4j 知识图谱集成设计文档

## 概述

本设计文档描述了将 Neo4j 知识图谱集成到羽智课堂·AI羽毛球教学系统的技术方案。通过图数据库的强大关系查询能力，系统将实现智能学习路径推荐、错误诊断纠正、技能掌握可视化等高级功能。

系统采用双数据库架构：
- **SQLite/PostgreSQL**: 存储用户、课程、测试等结构化业务数据
- **Neo4j**: 存储技能、练习、错误等知识图谱数据及学生掌握关系

## 架构设计

### 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                    前端应用层                                │
├─────────────────────┬───────────────────────────────────────┤
│   学习路径推荐组件   │         技能图谱可视化组件             │
│   纠错建议组件       │         班级热力图组件                 │
└─────────────────────┴───────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    API 服务层                               │
│              /api/knowledge-graph/*                         │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                 知识图谱服务层                               │
├─────────────────┬─────────────────┬─────────────────────────┤
│  路径推荐服务    │   纠错建议服务   │    数据同步服务          │
│  PathService    │  CorrectionSvc  │    SyncService          │
└─────────────────┴─────────────────┴─────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    数据访问层                               │
├─────────────────────────────┬───────────────────────────────┤
│      Prisma ORM             │       Neo4j Driver            │
│   (SQLite/PostgreSQL)       │       (neo4j-driver)          │
└─────────────────────────────┴───────────────────────────────┘
```

### 技术栈

**后端新增依赖:**
- `neo4j-driver` - Neo4j 官方 JavaScript 驱动
- `@types/neo4j-driver` - TypeScript 类型定义

**前端新增依赖:**
- `react-force-graph` 或 `vis-network` - 图谱可视化
- `d3` - 热力图和数据可视化

## 组件和接口设计

### Neo4j 连接管理

```typescript
// server/src/utils/neo4j.ts
interface Neo4jConfig {
  uri: string        // bolt://localhost:7687
  username: string   // neo4j
  password: string
  database?: string  // neo4j
}

interface Neo4jService {
  getDriver(): Driver
  getSession(mode?: 'READ' | 'WRITE'): Session
  close(): Promise<void>
  healthCheck(): Promise<boolean>
}
```

### 知识图谱节点类型

```typescript
// server/src/types/knowledge-graph.ts
interface KGNode {
  id: string
}

interface Skill extends KGNode {
  name: string
  level: string        // 初级/中级/高级
  description: string
}

interface Footwork extends KGNode {
  name: string
  level: string
  description: string
}

interface Lesson extends KGNode {
  week: number
  title: string
  objectives: string
}

interface Drill extends KGNode {
  name: string
  duration_min: number
  intensity: string    // 低/中/高
  setup: string
}

interface Mistake extends KGNode {
  name: string
  category: string
  description: string
}

interface Correction extends KGNode {
  name: string
  method: string
}

interface Attempt extends KGNode {
  week: number
  context: string
  hit_count: number
  total: number
  score: number
  error_tag1?: string
  error_tag2?: string
  video_url?: string
}

interface Student extends KGNode {
  name: string
  handedness: string   // 左手/右手
  goal: string
}
```

### 关系类型定义

```typescript
// 关系类型枚举
enum RelationType {
  PREREQ = 'PREREQ',              // 技能前置依赖
  COVERED_IN = 'COVERED_IN',      // 技能在课时中覆盖
  RELATED_TO = 'RELATED_TO',      // 技能相关
  REQUIRES_ABILITY = 'REQUIRES_ABILITY', // 需要能力
  HAS_MISTAKE = 'HAS_MISTAKE',    // 技能常见错误
  FIXED_BY = 'FIXED_BY',          // 错误纠正方法
  PRACTICE_WITH = 'PRACTICE_WITH', // 纠正练习
  IMPROVED_BY = 'IMPROVED_BY',    // 能力提升练习
  HAS_TARGET = 'HAS_TARGET',      // 技能目标区域
  USES_RESOURCE = 'USES_RESOURCE', // 使用资源
  ASSESSES = 'ASSESSES',          // 评估
  HAS_RUBRIC = 'HAS_RUBRIC',      // 评估标准
  MASTERS = 'MASTERS',            // 学生掌握技能
  HAS_ATTEMPT = 'HAS_ATTEMPT',    // 学生练习尝试
  ON_SKILL = 'ON_SKILL'           // 尝试针对技能
}

// MASTERS 关系属性
interface MastersRelation {
  mastery: number      // 0-1 掌握度
  reason?: string      // 掌握原因/备注
  priority?: number    // 学习优先级
}
```

### 核心服务接口

#### 1. 学习路径推荐服务

```typescript
// server/src/services/learning-path.service.ts
interface LearningPathService {
  // 获取学生的推荐学习路径
  getRecommendedPath(studentId: string): Promise<LearningPath>
  
  // 获取技能的前置依赖链
  getPrerequisiteChain(skillId: string): Promise<Skill[]>
  
  // 检查学生是否满足技能的前置条件
  checkPrerequisites(studentId: string, skillId: string): Promise<PrereqCheckResult>
  
  // 获取学生可学习的技能列表
  getAvailableSkills(studentId: string): Promise<AvailableSkill[]>
}

interface LearningPath {
  currentSkills: SkillWithMastery[]    // 当前已掌握技能
  recommendedNext: SkillRecommendation[] // 推荐下一步学习
  longTermPath: Skill[]                // 长期学习路径
}

interface SkillRecommendation {
  skill: Skill
  reason: string           // 推荐原因
  prerequisitesMet: boolean
  relatedLesson?: Lesson
  estimatedDifficulty: number
}
```

#### 2. 纠错建议服务

```typescript
// server/src/services/correction.service.ts
interface CorrectionService {
  // 根据错误标签获取纠正建议
  getCorrectionSuggestions(errorTags: string[]): Promise<CorrectionSuggestion[]>
  
  // 获取技能的常见错误
  getCommonMistakes(skillId: string): Promise<Mistake[]>
  
  // 获取完整的纠错链路
  getCorrectionChain(mistakeId: string): Promise<CorrectionChain>
}

interface CorrectionSuggestion {
  mistake: Mistake
  correction: Correction
  recommendedDrills: Drill[]
  priority: number
}

interface CorrectionChain {
  mistake: Mistake
  corrections: Correction[]
  drills: Drill[]
  estimatedPracticeTime: number
}
```

#### 3. 技能图谱服务

```typescript
// server/src/services/skill-graph.service.ts
interface SkillGraphService {
  // 获取学生的技能掌握图谱
  getStudentSkillGraph(studentId: string): Promise<SkillGraph>
  
  // 获取班级技能热力图数据
  getClassHeatmap(classId: string): Promise<ClassHeatmap>
  
  // 更新学生技能掌握度
  updateMastery(studentId: string, skillId: string, mastery: number): Promise<void>
}

interface SkillGraph {
  nodes: SkillNode[]
  edges: SkillEdge[]
}

interface SkillNode {
  id: string
  name: string
  level: string
  mastery: number      // 0-1
  status: 'mastered' | 'learning' | 'locked' | 'available'
}

interface SkillEdge {
  source: string
  target: string
  type: 'prereq' | 'related'
}

interface ClassHeatmap {
  skills: string[]
  students: string[]
  data: number[][]     // mastery matrix
  weakSkills: string[] // 平均 mastery < 0.6
}
```

#### 4. 数据同步服务

```typescript
// server/src/services/sync.service.ts
interface SyncService {
  // 同步练习尝试到 Neo4j
  syncAttempt(attempt: AttemptData): Promise<void>
  
  // 批量同步学生数据
  syncStudentData(studentId: string): Promise<void>
  
  // 重新计算学生掌握度
  recalculateMastery(studentId: string, skillId: string): Promise<number>
  
  // 验证数据一致性
  validateConsistency(studentId: string): Promise<ConsistencyReport>
}

interface AttemptData {
  studentId: string
  skillId: string
  week: number
  hitCount: number
  total: number
  score: number
  errorTags: string[]
  videoUrl?: string
}

interface ConsistencyReport {
  isConsistent: boolean
  discrepancies: Discrepancy[]
}
```

### API 端点设计

```
# 学习路径相关
GET  /api/knowledge-graph/learning-path/:studentId     - 获取学习路径推荐
GET  /api/knowledge-graph/prerequisites/:skillId       - 获取技能前置依赖
GET  /api/knowledge-graph/available-skills/:studentId  - 获取可学习技能

# 纠错建议相关
POST /api/knowledge-graph/corrections                  - 获取纠错建议
GET  /api/knowledge-graph/mistakes/:skillId            - 获取技能常见错误
GET  /api/knowledge-graph/correction-chain/:mistakeId  - 获取纠错链路

# 技能图谱相关
GET  /api/knowledge-graph/skill-graph/:studentId       - 获取学生技能图谱
GET  /api/knowledge-graph/class-heatmap/:classId       - 获取班级热力图
PUT  /api/knowledge-graph/mastery                      - 更新掌握度

# 数据同步相关
POST /api/knowledge-graph/sync/attempt                 - 同步练习尝试
POST /api/knowledge-graph/sync/student/:studentId      - 同步学生数据
GET  /api/knowledge-graph/sync/validate/:studentId     - 验证数据一致性

# 课程关联相关
GET  /api/knowledge-graph/lesson-skills/:lessonId      - 获取课时技能关联
GET  /api/knowledge-graph/course-plan/:courseId        - 获取课程技能规划
```

## 数据模型设计

### Neo4j 图模型

系统使用的 Neo4j 图模型基于用户提供的 Cypher 脚本，主要包含以下节点和关系：

**节点类型:**
- `Lesson` - 课时
- `Skill` - 技能
- `Footwork` - 步法
- `Ability` - 能力
- `Rule` - 规则
- `TargetZone` - 目标区域
- `Drill` - 练习
- `Mistake` - 错误
- `Correction` - 纠正
- `Resource` - 资源
- `Assessment` - 评估
- `Rubric` - 评分标准
- `Student` - 学生
- `Attempt` - 尝试记录

**关系类型:**
- `PREREQ` - 前置依赖
- `COVERED_IN` - 课时覆盖
- `RELATED_TO` - 相关
- `REQUIRES_ABILITY` - 需要能力
- `HAS_MISTAKE` - 常见错误
- `FIXED_BY` - 纠正方法
- `PRACTICE_WITH` - 练习方法
- `IMPROVED_BY` - 提升练习
- `HAS_TARGET` - 目标区域
- `USES_RESOURCE` - 使用资源
- `ASSESSES` - 评估
- `HAS_RUBRIC` - 评分标准
- `MASTERS` - 掌握关系
- `HAS_ATTEMPT` - 尝试记录
- `ON_SKILL` - 针对技能

### 关键 Cypher 查询模式

```cypher
// 1. 获取学生的学习路径推荐
MATCH (s:Student {id: $studentId})-[m:MASTERS]->(skill:Skill)
WITH s, collect({skill: skill, mastery: m.mastery}) as masteredSkills
MATCH (newSkill:Skill)
WHERE NOT (s)-[:MASTERS]->(newSkill)
OPTIONAL MATCH (newSkill)-[:PREREQ]->(prereq:Skill)
WITH s, masteredSkills, newSkill, collect(prereq) as prereqs
WHERE ALL(p IN prereqs WHERE p IN [ms IN masteredSkills | ms.skill])
RETURN newSkill, prereqs
ORDER BY size(prereqs) ASC
LIMIT 5

// 2. 获取纠错建议链路
MATCH (skill:Skill {id: $skillId})-[:HAS_MISTAKE]->(mistake:Mistake)
MATCH (mistake)-[:FIXED_BY]->(correction:Correction)
OPTIONAL MATCH (correction)-[:PRACTICE_WITH]->(drill:Drill)
RETURN mistake, correction, collect(drill) as drills

// 3. 获取班级技能热力图
MATCH (s:Student)-[m:MASTERS]->(skill:Skill)
WHERE s.id IN $studentIds
RETURN skill.id as skillId, skill.name as skillName, 
       avg(m.mastery) as avgMastery,
       collect({studentId: s.id, mastery: m.mastery}) as studentMasteries

// 4. 同步练习尝试
MERGE (s:Student {id: $studentId})
MERGE (skill:Skill {id: $skillId})
CREATE (a:Attempt {
  id: $attemptId,
  week: $week,
  hit_count: $hitCount,
  total: $total,
  score: $score,
  error_tag1: $errorTag1,
  error_tag2: $errorTag2
})
MERGE (s)-[:HAS_ATTEMPT]->(a)
MERGE (a)-[:ON_SKILL]->(skill)
```

### 数据同步策略

```
┌─────────────────┐     事件触发      ┌─────────────────┐
│   SQLite/PG     │ ───────────────> │     Neo4j       │
│  (主数据源)      │                  │  (图谱数据)      │
└─────────────────┘                  └─────────────────┘
        │                                    │
        │  1. 练习完成事件                    │
        │  2. 测试完成事件                    │
        │  3. 课程进度更新                    │
        └────────────────────────────────────┘
                    同步服务
```

**同步规则:**
1. 练习完成时，创建 Attempt 节点并建立关系
2. 根据 Attempt 数据重新计算 MASTERS 关系的 mastery 值
3. 定期验证两个数据库的数据一致性


## 错误处理

### 错误分类

```typescript
// server/src/utils/kg-errors.ts
enum KGErrorCode {
  CONNECTION_ERROR = 'KG_CONNECTION_ERROR',
  QUERY_ERROR = 'KG_QUERY_ERROR',
  NODE_NOT_FOUND = 'KG_NODE_NOT_FOUND',
  RELATION_NOT_FOUND = 'KG_RELATION_NOT_FOUND',
  SYNC_ERROR = 'KG_SYNC_ERROR',
  CONSISTENCY_ERROR = 'KG_CONSISTENCY_ERROR',
  VALIDATION_ERROR = 'KG_VALIDATION_ERROR'
}

interface KGError {
  code: KGErrorCode
  message: string
  details?: any
  timestamp: string
}
```

### 错误处理策略

1. **连接错误**: 实现重试机制，最多重试3次，每次间隔递增
2. **查询错误**: 记录详细日志，返回友好错误信息
3. **节点不存在**: 返回空结果而非错误，由业务层处理
4. **同步错误**: 记录失败记录，支持手动重试
5. **一致性错误**: 生成差异报告，支持自动修复

### 降级策略

当 Neo4j 不可用时：
- 学习路径推荐：返回基于课程顺序的默认路径
- 纠错建议：返回基于关键词匹配的简单建议
- 技能图谱：显示"暂时不可用"提示

## 正确性属性

*属性是指在系统的所有有效执行中都应该保持为真的特征或行为——本质上是关于系统应该做什么的正式声明。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

基于需求分析和属性反思，系统的核心正确性属性如下：

### 属性1: 学习路径推荐正确性
*对于任意*技能图谱和学生掌握数据，生成的学习路径中的每个推荐技能都应该满足：(1) 该技能未被学生掌握，(2) 该技能的所有前置技能都已被学生掌握（mastery > 阈值）
**验证需求: Requirements 1.1, 1.2, 1.3**

### 属性2: 纠错链路完整性
*对于任意*包含错误标签的练习记录，系统返回的纠错建议应该包含完整的链路：Mistake 节点 → Correction 节点 → Drill 节点（如果存在），且每个节点都包含必要的描述信息
**验证需求: Requirements 2.1, 2.2, 2.3, 2.4**

### 属性3: 技能图谱数据完整性
*对于任意*学生，返回的技能图谱应该包含该学生的所有 MASTERS 关系，且每个技能节点的状态（mastered/learning/locked/available）应该与其 mastery 分数和前置依赖状态一致
**验证需求: Requirements 3.1, 3.4**

### 属性4: 班级热力图计算准确性
*对于任意*班级和技能集合，热力图中的平均掌握度应该等于该班级所有学生对该技能的 mastery 分数的算术平均值，且薄弱技能集合应该恰好包含平均掌握度小于 0.6 的所有技能
**验证需求: Requirements 4.1, 4.2, 4.3, 4.4**

### 属性5: 数据同步一致性
*对于任意*练习尝试数据，同步完成后：(1) Neo4j 中应该存在对应的 Attempt 节点，(2) 该节点应该有正确的 HAS_ATTEMPT 和 ON_SKILL 关系，(3) 相关的 MASTERS 关系的 mastery 分数应该基于所有 Attempt 数据正确计算
**验证需求: Requirements 5.1, 5.2, 5.3, 5.4**

### 属性6: 能力-练习推荐正确性
*对于任意*能力和技能图谱，返回的推荐练习应该满足：(1) 每个练习都通过 IMPROVED_BY 关系与需要该能力的技能相关联，(2) 练习列表按强度和时长正确排序
**验证需求: Requirements 6.1, 6.2, 6.3**

### 属性7: 课时-技能依赖验证正确性
*对于任意*课程顺序调整，依赖验证应该正确识别所有违反 PREREQ 关系的情况：如果课时 A 在课时 B 之前，且课时 A 覆盖的技能依赖于课时 B 覆盖的技能，则验证应该失败
**验证需求: Requirements 7.1, 7.2, 7.3**

### 属性8: 推荐数据完整性
*对于任意*技能推荐结果，返回的数据应该包含所有必要字段：技能名称、难度等级、关联课时信息（如果存在 COVERED_IN 关系）
**验证需求: Requirements 1.4, 2.4, 7.2**

## 测试策略

### 测试框架选择

- **单元测试**: Jest
- **属性测试**: fast-check
- **集成测试**: Jest + Supertest
- **Neo4j 测试**: 使用测试数据库实例

### 测试环境配置

```typescript
// server/src/test/neo4j-setup.ts
import neo4j from 'neo4j-driver'

const testDriver = neo4j.driver(
  process.env.NEO4J_TEST_URI || 'bolt://localhost:7688',
  neo4j.auth.basic(
    process.env.NEO4J_TEST_USER || 'neo4j',
    process.env.NEO4J_TEST_PASSWORD || 'testpassword'
  )
)

// 测试前清理数据
beforeEach(async () => {
  const session = testDriver.session()
  await session.run('MATCH (n) DETACH DELETE n')
  await session.close()
})

// 测试后关闭连接
afterAll(async () => {
  await testDriver.close()
})
```

### 属性测试配置

```typescript
// server/src/test/property-tests/config.ts
import * as fc from 'fast-check'

// 属性测试默认配置
export const propertyTestConfig = {
  numRuns: 100,
  verbose: true,
  seed: Date.now()
}

// 技能图谱生成器
export const skillGraphArbitrary = fc.record({
  skills: fc.array(fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 50 }),
    level: fc.constantFrom('初级', '中级', '高级'),
    description: fc.string()
  }), { minLength: 1, maxLength: 20 }),
  prereqs: fc.array(fc.tuple(fc.nat(), fc.nat()))
})

// 学生掌握数据生成器
export const masteryDataArbitrary = fc.record({
  studentId: fc.uuid(),
  masteries: fc.array(fc.record({
    skillId: fc.uuid(),
    mastery: fc.float({ min: 0, max: 1 })
  }))
})
```

### 双重测试策略

**单元测试职责:**
- 测试具体的边界情况和错误处理
- 测试特定的业务规则示例
- 测试 API 端点的基本功能

**属性测试职责:**
- 验证学习路径推荐的正确性属性
- 验证纠错链路的完整性属性
- 验证数据同步的一致性属性
- 验证热力图计算的准确性属性

### 测试标注格式

每个属性测试必须包含以下标注：
```typescript
/**
 * Feature: neo4j-knowledge-graph-integration
 * Property 1: 学习路径推荐正确性
 * Validates: Requirements 1.1, 1.2, 1.3
 */
```
