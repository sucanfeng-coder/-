# 羽毛球 AI 教学平台 - 架构优化文档

## 概述

本文档描述了羽毛球 AI 教学平台的架构优化实施情况。优化采用**渐进式整合**策略，保留现有功能的同时，引入新的模块化架构。

## 架构设计

### 后端架构

#### 四大核心服务

1. **知识图谱服务 (Neo4j)**
   - 存储领域知识关系
   - 提供图遍历 API
   - 支持课程结构导航

2. **AI 智能体系统**
   - 多模态分析（视频、图片、文本）
   - 动作分析与纠正
   - 训练处方生成

3. **学生学情数据库 (SQLite + Prisma)**
   - 学生档案和进度
   - 学习活动日志
   - 评估结果
   - 成就和积分数据

4. **课程资源数据库 (SQLite + Prisma)**
   - 视频资料
   - 文本内容
   - 互动资源
   - 教学材料

#### API 网关

- **统一响应格式**: 所有 API 返回标准化的 `APIResponse<T>` 格式
- **请求追踪**: 每个请求分配唯一 ID
- **错误处理**: 统一的错误处理中间件
- **认证授权**: JWT 基础的身份验证

#### 新增 API 路由

```
/api/ai-coach/*              - AI 私教模块
/api/gamified-learning/*     - 游戏闯关模块
/api/growth-portfolio/*      - 成长档案模块
/api/course-learning/*       - 课程学习模块
/api/teaching-cockpit/*      - 教学座舱模块
```

### 前端架构

#### 学生端四大模块

1. **AI 私教 (`/student/ai-coach`)**
   - 视频动作分析
   - 图片姿势分析
   - AI 问答聊天
   - 训练处方
   - 历史记录

2. **游戏闯关 (`/student/gamified-learning`)**
   - BOPPPS 六步教学法
   - 关卡系统
   - 成就系统
   - 进度追踪

3. **成长档案 (`/student/growth-portfolio`)**
   - 学习报告
   - 进度图表
   - 积分奖励
   - 技能掌握度可视化

4. **课程学习 (`/student/course-learning`)**
   - 知识图谱导航
   - 视频学习
   - 课程资源
   - 进度记录

#### 教师端

**教学座舱 (`/teacher/dashboard`)**
- 班级学情分析
- 学生表现热力图
- 个人学生分析
- 备课辅助工具
- 教学资源管理

### 共享基础设施

#### UI 组件库 (`src/lib/shared-ui/`)

- Button, Card, Input, Select
- Modal, Toast, Loader
- 统一主题配置

#### 类型系统 (`src/lib/shared-types/`)

- API 响应类型
- 用户和认证类型
- 各模块数据类型

#### 工具函数 (`src/lib/shared-utils/`)

- API 客户端（带错误处理）
- 日期时间工具
- 数据转换工具
- 验证工具

## 数据库 Schema

### 新增模型

```prisma
// AI 私教
model TrainingPrescription

// 游戏闯关
model LevelSession
model AssessmentResult
model StudentAchievement

// 成长档案
model LearningActivity

// 课程学习
model CourseProgress
model Topic
model Resource
model Level
model Achievement

// 教学资源
model TeachingResource
```

## 实施策略

### 渐进式整合

1. **保留现有功能**
   - 所有旧路由继续工作
   - 现有数据库模型保持不变
   - 向后兼容

2. **新旧并存**
   - 新 API 路由与旧路由共存
   - 新页面与现有页面并行
   - 逐步迁移用户流量

3. **模块化开发**
   - 每个模块独立开发和测试
   - 可以单独部署和回滚
   - 降低风险

## 使用指南

### 访问新模块

学生端：
- AI 私教: `http://localhost:3000/student/ai-coach`
- 游戏闯关: `http://localhost:3000/student/gamified-learning`
- 成长档案: `http://localhost:3000/student/growth-portfolio`
- 课程学习: `http://localhost:3000/student/course-learning`

### API 调用示例

```typescript
import { apiClient } from '@/lib/shared-utils'

// 获取学习进度
const response = await apiClient.get('/api/gamified-learning/progress/student-id')

// 提交评估
const result = await apiClient.post('/api/gamified-learning/submit-assessment', {
  sessionId: 'session-123',
  assessmentType: 'post',
  answers: [...]
})
```

### 使用共享组件

```typescript
import { Button, Card, Modal } from '@/lib/shared-ui'
import { MovementAnalysis } from '@/lib/shared-types'

function MyComponent() {
  return (
    <Card>
      <h3>标题</h3>
      <Button variant="primary">点击</Button>
    </Card>
  )
}
```

## 下一步计划

1. **完善 AI 集成**
   - 连接实际的 AI 分析服务
   - 实现视频/图片上传和处理

2. **实现 BOPPPS 流程**
   - 完整的六步教学流程
   - 互动式学习活动

3. **数据可视化**
   - 学习进度图表
   - 技能掌握度雷达图
   - 班级热力图

4. **性能优化**
   - 实现数据缓存
   - 代码分割和懒加载
   - 图片优化

5. **测试和文档**
   - 单元测试
   - 集成测试
   - API 文档完善

## 技术栈

- **前端**: Next.js 14, React, TypeScript, Tailwind CSS
- **后端**: Node.js, Express, Prisma
- **数据库**: SQLite (主数据库), Neo4j (知识图谱)
- **AI**: 通义千问集成
- **认证**: JWT
- **状态管理**: React Query (计划中)

## 贡献指南

1. 遵循现有的代码结构和命名规范
2. 使用共享组件和类型
3. 确保向后兼容
4. 编写清晰的注释
5. 提交前测试功能

## 联系方式

如有问题或建议，请联系开发团队。
