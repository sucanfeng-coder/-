# Design Document: System Optimization

## Overview

本设计文档涵盖系统综合优化，包括丰富 Neo4j 知识图谱内容、前端功能验证、数据清理和新功能开发。

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
├─────────────────────────────────────────────────────────────┤
│  Student Dashboard  │  Teacher Heatmap  │  Practice Record  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API (Express)                     │
├─────────────────────────────────────────────────────────────┤
│  /knowledge-graph/*  │  /practice/*  │  /batch-import/*     │
└─────────────────────────────────────────────────────────────┘
                    │                    │
          ┌─────────┴─────────┐          │
          ▼                   ▼          ▼
┌─────────────────┐  ┌─────────────────────────────┐
│     Neo4j       │  │         SQLite              │
│  (Knowledge     │  │  (Student Data)             │
│   Graph Only)   │  │  - skill_mastery            │
│  - Skill        │  │  - practice_attempts        │
│  - Mistake      │  │  - users                    │
│  - Correction   │  │  - classes                  │
│  - Drill        │  └─────────────────────────────┘
│  - Ability      │
│  - Lesson       │
└─────────────────┘
```

## Components and Interfaces

### 1. Neo4j Knowledge Graph Enhancement

添加更多 Mistake 和 Correction 数据到 Neo4j：

```cypher
// 为每个技能添加常见错误
CREATE (m:Mistake {id: 'M01-1', name: '击球点过低', description: '击球时球已下落过低', category: '击球点'})
CREATE (m:Mistake {id: 'M01-2', name: '发力不足', description: '挥拍力量不够', category: '发力'})

// 为每个错误添加纠正方法
CREATE (c:Correction {id: 'C01-1', method: '提前移动到位', steps: ['观察来球', '提前移动', '在最高点击球']})
```

### 2. Practice Attempt API

新增练习记录 API：

```typescript
// POST /api/practice/attempt
interface PracticeAttemptInput {
  skillId: string
  hitCount: number
  total: number
  errorTag1?: string
  errorTag2?: string
  videoUrl?: string
}

// GET /api/practice/history/:studentId
interface PracticeHistory {
  attempts: PracticeAttempt[]
  totalAttempts: number
  skillSummary: Record<string, { attempts: number, avgScore: number }>
}
```

### 3. Batch Import API

新增批量导入 API：

```typescript
// POST /api/batch-import/scores
interface BatchScoreImport {
  records: Array<{
    studentUsername: string
    skillId: string
    hitCount: number
    total: number
    errorTag1?: string
    errorTag2?: string
  }>
}

interface BatchImportResult {
  success: number
  failed: number
  errors: Array<{ index: number, reason: string }>
}
```

### 4. Neo4j Cleanup Script

清理脚本移除不再使用的数据：

```cypher
// 删除 Student 节点和 MASTERS 关系
MATCH (s:Student)-[m:MASTERS]->() DELETE m
MATCH (s:Student) DELETE s
```

## Data Models

### Neo4j Node Types (保留)

| Node Type | Properties | Description |
|-----------|------------|-------------|
| Skill | id, name, level, description | 技能 |
| Mistake | id, name, description, category | 常见错误 |
| Correction | id, method, steps | 纠正方法 |
| Drill | id, name, description, intensity | 练习方法 |
| Ability | id, name, description | 能力 |
| Lesson | id, title, week, objectives | 课时 |

### Neo4j Relationships (保留)

| Relationship | From | To | Description |
|--------------|------|-----|-------------|
| HAS_MISTAKE | Skill | Mistake | 技能的常见错误 |
| FIXED_BY | Mistake | Correction | 错误的纠正方法 |
| IMPROVES | Drill | Skill | 练习提升技能 |
| REQUIRES_ABILITY | Skill | Ability | 技能需要的能力 |
| COVERED_IN | Skill | Lesson | 技能在课时中覆盖 |
| IS_PREREQUISITE_FOR | Skill | Skill | 前置技能 |

### SQLite Tables (已有)

- `skill_mastery`: 学生技能掌握度
- `practice_attempts`: 练习尝试记录

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system.*

### Property 1: Skill Query Returns Mistakes and Corrections

*For any* valid skill ID, querying the skill details SHALL return associated mistakes and their corrections.

**Validates: Requirements 1.4, 2.3**

### Property 2: Weak Skill Identification

*For any* set of student mastery data, skills with average mastery < 0.6 SHALL be included in the weakSkills array.

**Validates: Requirements 3.2, 3.3**

### Property 3: Practice Attempt Persistence and Mastery Update

*For any* valid practice attempt submission, the attempt SHALL be saved to SQLite AND the skill mastery SHALL be recalculated.

**Validates: Requirements 5.1, 5.2**

### Property 4: Batch Import Processing with Error Handling

*For any* batch import request, valid records SHALL update mastery, invalid records SHALL be reported in errors array, and processing SHALL continue for all records.

**Validates: Requirements 6.2, 6.3**

## Error Handling

| Error | Response | Action |
|-------|----------|--------|
| Invalid skill ID | 404 Not Found | Return error message |
| Invalid student ID | 404 Not Found | Return error message |
| Invalid mastery value | 400 Bad Request | Return validation error |
| Neo4j connection error | 500 Internal Error | Log and return error |
| Batch import partial failure | 200 OK with errors | Return success count and error details |

## Testing Strategy

### Unit Tests
- Test mastery calculation logic
- Test batch import validation
- Test error handling

### Property-Based Tests
- Use fast-check for TypeScript property tests
- Minimum 100 iterations per property
- Test skill query, weak skill identification, practice persistence, batch import

### Integration Tests
- Test API endpoints with real database
- Test frontend-backend integration
