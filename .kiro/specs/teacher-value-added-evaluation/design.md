# Design Document

## Overview

教师端增值评价系统为教师提供学生素养画像、增值曲线和过程性数据记录功能。系统通过可视化的五维雷达图展示学生能力，通过增值曲线强调"进步即优秀"的评价理念，通过过程性数据实现"凡练必留痕"的教学评价。

本设计基于现有的 Next.js 前端和 Express + Prisma 后端架构，复用已有的雷达图组件和数据模型。

## Architecture

```mermaid
graph TB
    subgraph Frontend["前端 (Next.js)"]
        CP[ClassPage<br/>班级管理页面]
        SPM[StudentProfileModal<br/>学生素养画像弹窗]
        GC[GrowthCurve<br/>增值曲线组件]
        PDT[ProcessDataTimeline<br/>过程性数据时间线]
        ESL[EnhancedStudentList<br/>增强学生列表]
    end
    
    subgraph Backend["后端 (Express)"]
        VR[ValueAddedRoutes<br/>增值评价路由]
        VS[ValueAddedService<br/>增值评价服务]
    end
    
    subgraph Database["数据库"]
        SM[SkillMastery<br/>技能掌握度]
        FDS[FiveDimensionSnapshot<br/>五维能力快照]
        LA[LearningActivity<br/>学习活动记录]
        PR[PointRecord<br/>积分记录]
    end
    
    CP --> ESL
    ESL -->|点击头像| SPM
    SPM --> GC
    SPM --> PDT
    
    SPM -->|API| VR
    ESL -->|API| VR
    VR --> VS
    VS --> SM
    VS --> FDS
    VS --> LA
    VS --> PR
```

## Components and Interfaces

### 1. StudentProfileModal 组件

学生素养画像弹窗，展示五维能力雷达图、增值曲线和过程性数据。

```typescript
interface StudentProfileModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: string
  studentName: string
  studentAvatar?: string
  classId: string
}

interface FiveDimensionData {
  fitness: number      // 体能 (0-100)
  skill: number        // 技能 (0-100)
  tactics: number      // 战术 (0-100)
  psychology: number   // 心理 (0-100)
  habit: number        // 习惯 (0-100)
}

interface StudentProfile {
  studentId: string
  studentName: string
  studentNumber: string
  avatarUrl: string | null
  classId: string
  className: string
  currentDimensions: FiveDimensionData
  overallScore: number           // 综合评分
  overallGrade: 'excellent' | 'good' | 'fair' | 'potential'  // 卓越/优秀/良好/潜力股
  weakDimensions: string[]       // 低于60分的维度
  improvementSuggestions: string[] // 改进建议
}
```

### 2. GrowthCurve 组件

增值曲线组件，展示学生能力随时间变化的趋势。

```typescript
interface GrowthCurveProps {
  studentId: string
  timeRange: 'week' | 'month'
  onTimeRangeChange: (range: 'week' | 'month') => void
}

interface GrowthDataPoint {
  date: string           // ISO date string
  fitness: number
  skill: number
  tactics: number
  psychology: number
  habit: number
  overall: number        // 综合分数
}

interface GrowthCurveData {
  dataPoints: GrowthDataPoint[]
  initialScore: number   // 初始分数
  currentScore: number   // 当前分数
  valueAdded: number     // 增值分数 (current - initial)
  significantProgress: {
    dimension: string
    percentage: number   // 增长百分比
  }[]                    // 明显进步的维度 (>10%)
}
```

### 3. ProcessDataTimeline 组件

过程性数据时间线，展示学生的学习活动记录。

```typescript
interface ProcessDataTimelineProps {
  studentId: string
  timeRange: 'week' | 'month' | 'all'
  onTimeRangeChange: (range: 'week' | 'month' | 'all') => void
}

interface LearningActivity {
  id: string
  type: 'checkin' | 'video' | 'points' | 'practice'
  title: string
  description: string
  timestamp: string
  metadata: {
    duration?: number      // 视频观看时长（秒）
    points?: number        // 获得积分
    score?: number         // 练习得分
    skillName?: string     // 技能名称
  }
}

interface ProcessDataSummary {
  checkinCount: number           // 打卡次数
  videoCount: number             // 视频观看数量
  totalVideoDuration: number     // 总观看时长（秒）
  totalPointsEarned: number      // 获得积分
  practiceCount: number          // 练习完成次数
  consecutiveDays: number        // 连续学习天数
  activities: LearningActivity[] // 最近活动列表
}
```

### 4. EnhancedStudentList 组件

增强的学生列表，支持点击头像、显示状态指标。

```typescript
interface EnhancedStudentListProps {
  classId: string
  sortBy: 'score' | 'progress' | 'activity'
  onSortChange: (sort: 'score' | 'progress' | 'activity') => void
  onStudentClick: (studentId: string) => void
}

interface StudentListItem {
  studentId: string
  studentName: string
  avatarUrl: string | null
  overallScore: number
  weeklyProgress: number         // 本周进步幅度
  activityLevel: 'high' | 'medium' | 'low'
  needsAttention: boolean        // 综合评分 < 60
  hasProgress: boolean           // 本周有明显进步
}
```

## Data Models

### 新增数据库模型

```prisma
// 五维能力快照 - 每周自动记录
model FiveDimensionSnapshot {
  id          String   @id @default(cuid())
  userId      String   @map("user_id")
  fitness     Float    @default(50)    // 体能 (0-100)
  skill       Float    @default(50)    // 技能 (0-100)
  tactics     Float    @default(50)    // 战术 (0-100)
  psychology  Float    @default(50)    // 心理 (0-100)
  habit       Float    @default(50)    // 习惯 (0-100)
  overall     Float    @default(50)    // 综合分数
  weekNumber  Int      @map("week_number")  // 学期第几周
  semester    String                   // 学期标识
  createdAt   DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id])

  @@unique([userId, semester, weekNumber])
  @@index([userId])
  @@map("five_dimension_snapshots")
}

// 学习活动记录 - 记录所有学习行为
model LearningActivity {
  id          String   @id @default(cuid())
  userId      String   @map("user_id")
  type        String                   // checkin/video/practice/points
  title       String
  description String?
  metadata    String?                  // JSON string for additional data
  createdAt   DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([userId, type])
  @@index([createdAt])
  @@map("learning_activities")
}
```

### 五维能力计算逻辑

```typescript
interface DimensionCalculation {
  // 体能：基于练习频率和体能相关活动
  fitness: (practiceCount: number, checkinCount: number) => number
  
  // 技能：基于 SkillMastery 平均掌握度
  skill: (avgMastery: number) => number
  
  // 战术：基于战术相关技能掌握度
  tactics: (tacticsSkillMastery: number) => number
  
  // 心理：基于比赛/测试表现稳定性
  psychology: (performanceVariance: number) => number
  
  // 习惯：基于学习连续性和活跃度
  habit: (consecutiveDays: number, weeklyActivity: number) => number
}

// 综合评级计算
function calculateOverallGrade(overallScore: number): string {
  if (overallScore >= 85) return 'excellent'  // 卓越
  if (overallScore >= 70) return 'good'       // 优秀
  if (overallScore >= 55) return 'fair'       // 良好
  return 'potential'                           // 潜力股
}
```

## API Endpoints

### 1. 获取学生素养画像

```
GET /api/value-added/profile/:studentId
```

Response:
```typescript
{
  success: true,
  data: StudentProfile
}
```

### 2. 获取增值曲线数据

```
GET /api/value-added/growth/:studentId?range=week|month
```

Response:
```typescript
{
  success: true,
  data: GrowthCurveData
}
```

### 3. 获取过程性数据

```
GET /api/value-added/process/:studentId?range=week|month|all
```

Response:
```typescript
{
  success: true,
  data: ProcessDataSummary
}
```

### 4. 获取班级学生列表（增强版）

```
GET /api/value-added/class/:classId/students?sort=score|progress|activity
```

Response:
```typescript
{
  success: true,
  data: StudentListItem[]
}
```

### 5. 记录学习活动

```
POST /api/value-added/activity
```

Request:
```typescript
{
  userId: string
  type: 'checkin' | 'video' | 'practice' | 'points'
  title: string
  description?: string
  metadata?: object
}
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Five-Dimension Bounds Validation

*For any* FiveDimensionData object, all five dimension values (fitness, skill, tactics, psychology, habit) must be within the range [0, 100].

**Validates: Requirements 1.2**

### Property 2: Weak Dimension Detection

*For any* FiveDimensionData object, the list of weak dimensions must contain exactly those dimensions with scores below 60.

**Validates: Requirements 1.3**

### Property 3: Overall Grade Calculation

*For any* overall score, the calculated grade must be:
- 'excellent' if score >= 85
- 'good' if score >= 70 and < 85
- 'fair' if score >= 55 and < 70
- 'potential' if score < 55

**Validates: Requirements 1.5**

### Property 4: Time Range Filtering

*For any* set of data points and a time range (week/month/all), the filtered results must contain only data points within that time range, and all data points within that range must be included.

**Validates: Requirements 2.2, 3.7**

### Property 5: Growth Data Completeness

*For any* GrowthCurveData object, each data point must contain all five dimension values plus the overall score.

**Validates: Requirements 2.3, 2.4**

### Property 6: Progress Detection

*For any* growth data with initial and current values, a dimension is marked as having significant progress if and only if (current - initial) / initial > 0.10 (10% growth).

**Validates: Requirements 2.5, 4.4**

### Property 7: Value-Added Calculation

*For any* GrowthCurveData object, the valueAdded field must equal (currentScore - initialScore), and if valueAdded > 0, the display message must be in format "进步 +X 分".

**Validates: Requirements 2.6, 2.7**

### Property 8: Activity Aggregation Accuracy

*For any* set of LearningActivity records for a student:
- checkinCount equals the count of activities with type='checkin'
- videoCount equals the count of activities with type='video'
- totalVideoDuration equals the sum of duration metadata for video activities
- practiceCount equals the count of activities with type='practice'
- totalPointsEarned equals the sum of points metadata for points activities

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 9: Activity Timeline Ordering

*For any* list of activities returned by the API, the activities must be sorted by timestamp in descending order (most recent first).

**Validates: Requirements 3.5**

### Property 10: Consecutive Days Calculation

*For any* set of LearningActivity records, the consecutiveDays count must equal the actual number of consecutive calendar days (up to today) that have at least one activity.

**Validates: Requirements 3.6**

### Property 11: Student Attention Flag

*For any* StudentListItem, the needsAttention flag must be true if and only if overallScore < 60.

**Validates: Requirements 4.3**

### Property 12: Student List Sorting

*For any* list of StudentListItem sorted by a given criterion:
- 'score': items must be in descending order by overallScore
- 'progress': items must be in descending order by weeklyProgress
- 'activity': items must be in descending order by activityLevel (high > medium > low)

**Validates: Requirements 4.5**

### Property 13: Activity Persistence Round-Trip

*For any* valid LearningActivity, after creating it via the API, querying the student's activities must return an activity with matching type, title, and metadata.

**Validates: Requirements 5.4**

### Property 14: Snapshot Weekly Creation

*For any* student with activity data, the weekly snapshot creation must produce a FiveDimensionSnapshot with the correct weekNumber and semester, and the dimension values must be calculated from the student's current data.

**Validates: Requirements 5.5**

## Error Handling

### API Error Responses

```typescript
interface ErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: any
  }
}

// Error codes
const ERROR_CODES = {
  STUDENT_NOT_FOUND: '学生不存在',
  CLASS_NOT_FOUND: '班级不存在',
  INVALID_TIME_RANGE: '无效的时间范围',
  DATABASE_ERROR: '数据库查询失败',
  INSUFFICIENT_DATA: '数据不足，无法生成报告'
}
```

### Fallback Behavior

1. **数据库查询失败**: 返回缓存数据（如果有），并在响应中标记 `fromCache: true`
2. **学生数据不足**: 返回默认的五维数据（各维度50分），并提示"数据收集中"
3. **增值曲线数据不足**: 显示"暂无足够数据生成增值曲线"提示

## Testing Strategy

### Unit Tests

- 测试五维能力计算函数的边界情况
- 测试综合评级计算的阈值边界
- 测试时间范围过滤的边界情况
- 测试连续天数计算的各种场景

### Property-Based Tests

使用 fast-check 库进行属性测试，每个属性测试运行至少100次迭代。

测试文件位置：
- `server/src/services/__tests__/value-added.property.test.ts`
- `src/lib/__tests__/value-added-utils.property.test.ts`

### Integration Tests

- 测试完整的 API 请求-响应流程
- 测试数据库操作的正确性
- 测试前后端数据格式的一致性
