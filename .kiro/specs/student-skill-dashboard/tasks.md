# Implementation Plan: Student Skill Dashboard

## Overview

将学生端复杂的技能图谱简化为直观的技能仪表盘，采用卡片式布局展示技能掌握度、学习推荐和纠错建议。

## Tasks

- [x] 1. 创建后端聚合 API
  - [x] 1.1 在 `server/src/services/skill-graph.service.ts` 添加 `getStudentDashboard` 函数
    - 聚合技能掌握数据、推荐和纠错建议
    - 实现推荐优先级逻辑（30%-60% 学习区间优先）
    - _Requirements: 1.1, 2.1, 2.2, 3.1_
  - [x] 1.2 在 `server/src/routes/knowledge-graph.ts` 添加 `/dashboard/:studentId` 路由
    - _Requirements: 1.1_

- [x] 2. 创建前端工具函数
  - [x] 2.1 创建 `src/lib/mastery-utils.ts` 工具函数
    - `getMasteryColor(mastery: number): string`
    - `getMasteryLabel(mastery: number): string`
    - `getRecommendationPriority(mastery: number): number`
    - `sortSkillsByMastery(skills: SkillWithMastery[]): SkillWithMastery[]`
    - _Requirements: 1.1, 1.3, 1.4, 2.2_
  - [x] 2.2 编写 mastery-utils 属性测试
    - **Property 1: Skills sorted by mastery ascending**
    - **Property 2: Mastery color mapping is deterministic**
    - **Validates: Requirements 1.1, 1.3, 1.4**

- [x] 3. 创建前端组件
  - [x] 3.1 创建 `src/components/student/mastery-card.tsx` 技能卡片组件
    - 显示技能名称、掌握度百分比、进度条
    - 使用颜色编码
    - 低于 60% 显示"需要加强"标签
    - _Requirements: 1.2, 1.3, 1.4_
  - [x] 3.2 创建 `src/components/student/recommendation-card.tsx` 推荐卡片组件
    - 显示技能名称、当前掌握度、推荐原因
    - _Requirements: 2.3_
  - [x] 3.3 更新 `src/components/student/correction-card.tsx` 纠错建议卡片
    - 显示错误描述、纠正方法、相关技能
    - _Requirements: 3.2, 3.3_
  - [x] 3.4 创建 `src/components/student/skill-detail-modal.tsx` 技能详情弹窗
    - 显示技能描述、相关练习、相关课时、常见错误
    - 包含"开始练习"按钮
    - _Requirements: 5.1, 5.2, 5.3_

- [x] 4. 创建技能仪表盘页面
  - [x] 4.1 创建 `src/app/student/recommend/my-skills/page.tsx` 页面
    - 推荐练习区（顶部，1-3个推荐）
    - 常见错误区（中部）
    - 我的技能区（底部，卡片列表）
    - 响应式设计，移动端友好
    - _Requirements: 1.1, 2.1, 3.1, 4.1, 4.2, 4.4_
  - [x] 4.2 编写页面属性测试
    - **Property 3: Recommendation count is bounded**
    - **Property 4: Recommendations prioritize learning zone**
    - **Property 5: Required fields are present**
    - **Validates: Requirements 2.1, 2.2, 1.2, 2.3, 3.2, 5.2**

- [x] 5. 更新导航和入口
  - [x] 5.1 更新 `src/app/student/recommend/page.tsx` 添加技能仪表盘入口
    - 替换或补充现有的"知识图谱学习路径"入口
    - _Requirements: 4.1_
  - [x] 5.2 更新 `src/app/student/recommend/learning-path/page.tsx` 简化页面
    - 移除复杂的技能图谱入口
    - 添加指向新仪表盘的链接
    - _Requirements: 4.3_

- [x] 6. Checkpoint - 确保所有测试通过
  - ✅ 所有 90 个 Jest 测试通过
  - ✅ 新增代码无类型错误（171 个预存错误与本任务无关）

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- 使用 TypeScript 和 React
- 使用 Tailwind CSS 进行样式设计
- 使用 fast-check 进行属性测试
- 复用现有的 API 客户端 `apiClient`
