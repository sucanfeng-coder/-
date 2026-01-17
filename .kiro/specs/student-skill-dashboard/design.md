# Design Document: Student Skill Dashboard

## Overview

将学生端复杂的技能图谱可视化简化为直观的技能仪表盘。采用卡片式布局，重点展示技能掌握度、学习推荐和纠错建议，让学生一目了然地了解自己的学习状态。

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Skill Dashboard Page                  │
│  /student/recommend/my-skills                           │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  推荐练习 Section (1-3 recommendations)          │   │
│  │  - Prioritize skills in learning zone (30-60%)  │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  常见错误 Section (recent mistakes)              │   │
│  │  - Show correction suggestions                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  我的技能 Section (all skills as cards)          │   │
│  │  - Sorted by mastery (lowest first)             │   │
│  │  - Color-coded progress bars                     │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Skill Detail Modal (on card tap)               │   │
│  │  - Description, drills, lessons, mistakes       │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### Frontend Components

```typescript
// 技能仪表盘页面
// src/app/student/recommend/my-skills/page.tsx

// 技能卡片组件
interface MasteryCardProps {
  skill: {
    id: string
    name: string
    level: '初级' | '中级' | '高级'
    description?: string
  }
  mastery: number  // 0-1
  onClick: () => void
}

// 推荐卡片组件
interface RecommendationCardProps {
  skill: {
    id: string
    name: string
    level: string
  }
  mastery: number
  reason: string
  onClick: () => void
}

// 纠错建议卡片组件
interface CorrectionCardProps {
  mistake: {
    id: string
    name: string
    description: string
  }
  correction: {
    method: string
    steps: string[]
  }
  relatedSkill: {
    id: string
    name: string
  }
}

// 技能详情弹窗组件
interface SkillDetailModalProps {
  skill: SkillWithMastery
  drills: Drill[]
  lessons: Lesson[]
  mistakes: Mistake[]
  onClose: () => void
}
```

### API Endpoints (Existing)

利用现有的 API 端点：

1. `GET /api/knowledge-graph/skill-graph/:studentId` - 获取技能掌握数据
2. `GET /api/knowledge-graph/learning-path/:studentId` - 获取推荐技能
3. `GET /api/knowledge-graph/mistakes/:skillId` - 获取技能常见错误
4. `POST /api/knowledge-graph/corrections` - 获取纠错建议

### New API Endpoint

```typescript
// 新增：获取学生仪表盘数据（聚合接口）
// GET /api/knowledge-graph/dashboard/:studentId

interface DashboardResponse {
  skills: Array<{
    id: string
    name: string
    level: string
    description: string
    mastery: number
  }>
  recommendations: Array<{
    skill: Skill
    mastery: number
    reason: string
  }>
  recentMistakes: Array<{
    mistake: Mistake
    correction: Correction
    relatedSkill: Skill
  }>
}
```

## Data Models

### Mastery Color Mapping

```typescript
function getMasteryColor(mastery: number): string {
  if (mastery >= 0.8) return 'green'   // 已掌握
  if (mastery >= 0.6) return 'blue'    // 熟练
  if (mastery >= 0.3) return 'yellow'  // 学习中
  return 'gray'                         // 待加强
}

function getMasteryLabel(mastery: number): string {
  if (mastery >= 0.8) return '已掌握'
  if (mastery >= 0.6) return '熟练'
  if (mastery >= 0.3) return '学习中'
  return '需要加强'
}
```

### Recommendation Priority

```typescript
function getRecommendationPriority(mastery: number): number {
  // 优先推荐学习区间 (30%-60%) 的技能
  if (mastery >= 0.3 && mastery < 0.6) return 1  // 最高优先级
  if (mastery < 0.3) return 2                     // 次优先级
  if (mastery >= 0.6 && mastery < 0.8) return 3  // 低优先级
  return 4                                        // 已掌握，不推荐
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Skills sorted by mastery ascending

*For any* list of skills with mastery values, the displayed skills SHALL be sorted in ascending order by mastery value (lowest mastery first).

**Validates: Requirements 1.1**

### Property 2: Mastery color mapping is deterministic

*For any* mastery value between 0 and 1, the color mapping function SHALL return:
- 'green' if mastery >= 0.8
- 'blue' if mastery >= 0.6 and < 0.8
- 'yellow' if mastery >= 0.3 and < 0.6
- 'gray' if mastery < 0.3

**Validates: Requirements 1.3, 1.4**

### Property 3: Recommendation count is bounded

*For any* student's skill data, the number of recommendations displayed SHALL be between 1 and 3 (inclusive), or 0 if no skills need improvement.

**Validates: Requirements 2.1**

### Property 4: Recommendations prioritize learning zone

*For any* set of skills where at least one skill has mastery between 30%-60%, the recommendations SHALL include at least one skill from this learning zone.

**Validates: Requirements 2.2**

### Property 5: Required fields are present

*For any* displayed mastery card, recommendation, or correction suggestion, all required fields (name, mastery percentage, description) SHALL be non-empty strings or valid numbers.

**Validates: Requirements 1.2, 2.3, 3.2, 5.2**

## Error Handling

1. **No skills data**: Display empty state with message "暂无技能数据"
2. **API failure**: Show error toast and retry button
3. **No recommendations**: Hide recommendation section
4. **No mistakes**: Hide mistakes section with message "太棒了！暂无需要改进的地方"

## Testing Strategy

### Unit Tests

- Test `getMasteryColor()` function with boundary values (0, 0.29, 0.3, 0.59, 0.6, 0.79, 0.8, 1)
- Test `getMasteryLabel()` function
- Test `getRecommendationPriority()` function
- Test sorting logic for skills

### Property-Based Tests

使用 fast-check 进行属性测试：

1. **Property 1**: Generate random skill arrays, verify sorting
2. **Property 2**: Generate random mastery values [0,1], verify color mapping
3. **Property 3**: Generate random skill sets, verify recommendation count
4. **Property 4**: Generate skill sets with learning zone skills, verify prioritization
5. **Property 5**: Generate dashboard data, verify all required fields present

### Integration Tests

- Test dashboard API endpoint returns correct structure
- Test modal opens with correct skill data
- Test navigation to drills/lessons works
