# Implementation Plan: 教师端增值评价系统

## Overview

基于现有的 Next.js + Express + Prisma 架构，实现教师端增值评价系统。按照数据库模型 → 后端服务 → API路由 → 前端组件的顺序实现。

## Tasks

- [ ] 1. 数据库模型扩展
  - [ ] 1.1 添加 FiveDimensionSnapshot 和 LearningActivity 模型到 Prisma schema
    - 在 `server/prisma/schema.prisma` 中添加两个新模型
    - 添加与 User 模型的关联关系
    - _Requirements: 5.5_
  - [ ] 1.2 运行数据库迁移
    - 执行 `npx prisma db push` 同步数据库结构
    - _Requirements: 5.1, 5.2, 5.3_

- [ ] 2. 后端服务层实现
  - [ ] 2.1 创建 value-added.service.ts 核心服务
    - 实现五维能力计算逻辑
    - 实现综合评级计算函数
    - 实现弱项检测函数
    - _Requirements: 1.2, 1.3, 1.5_
  - [ ] 2.2 编写属性测试：五维数据验证
    - **Property 1: Five-Dimension Bounds Validation**
    - **Property 2: Weak Dimension Detection**
    - **Property 3: Overall Grade Calculation**
    - **Validates: Requirements 1.2, 1.3, 1.5**
  - [ ] 2.3 实现增值曲线数据服务
    - 实现增值分数计算
    - 实现进步检测逻辑
    - 实现时间范围过滤
    - _Requirements: 2.2, 2.5, 2.6, 2.7_
  - [ ] 2.4 编写属性测试：增值曲线计算
    - **Property 6: Progress Detection**
    - **Property 7: Value-Added Calculation**
    - **Validates: Requirements 2.5, 2.6, 2.7**
  - [ ] 2.5 实现过程性数据服务
    - 实现活动聚合统计
    - 实现连续天数计算
    - 实现活动时间线排序
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [ ] 2.6 编写属性测试：过程性数据
    - **Property 8: Activity Aggregation Accuracy**
    - **Property 9: Activity Timeline Ordering**
    - **Property 10: Consecutive Days Calculation**
    - **Validates: Requirements 3.1-3.6**
  - [ ] 2.7 实现学生列表服务
    - 实现学生状态标记逻辑
    - 实现多维度排序
    - _Requirements: 4.2, 4.3, 4.4, 4.5_
  - [ ] 2.8 编写属性测试：学生列表
    - **Property 11: Student Attention Flag**
    - **Property 12: Student List Sorting**
    - **Validates: Requirements 4.3, 4.5**

- [ ] 3. Checkpoint - 确保后端服务测试通过
  - 运行所有属性测试，确保通过
  - 如有问题请询问用户

- [ ] 4. API 路由实现
  - [ ] 4.1 创建 value-added.ts 路由文件
    - GET /api/value-added/profile/:studentId
    - GET /api/value-added/growth/:studentId
    - GET /api/value-added/process/:studentId
    - GET /api/value-added/class/:classId/students
    - POST /api/value-added/activity
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [ ] 4.2 注册路由到主应用
    - 在 `server/src/index.ts` 中注册新路由
    - _Requirements: 5.1, 5.2, 5.3_

- [ ] 5. 前端工具函数
  - [ ] 5.1 创建 value-added-utils.ts 工具函数
    - 实现前端数据格式化函数
    - 实现时间范围过滤函数
    - _Requirements: 2.2, 3.7_
  - [ ] 5.2 编写属性测试：时间范围过滤
    - **Property 4: Time Range Filtering**
    - **Validates: Requirements 2.2, 3.7**

- [ ] 6. 前端组件实现
  - [ ] 6.1 创建 StudentProfileModal 组件
    - 实现弹窗基础结构
    - 集成五维雷达图
    - 显示学生基本信息和综合评级
    - 高亮显示弱项维度
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  - [ ] 6.2 创建 GrowthCurve 组件
    - 实现折线图展示
    - 实现周/月切换
    - 显示增值评分和进步标记
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_
  - [ ] 6.3 创建 ProcessDataTimeline 组件
    - 实现时间线展示
    - 显示各类活动统计
    - 显示连续学习天数标签
    - 实现时间范围筛选
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_
  - [ ] 6.4 创建 EnhancedStudentList 组件
    - 实现可点击头像
    - 显示综合评分
    - 实现红色边框和绿色箭头标记
    - 实现排序功能
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 7. 页面集成
  - [ ] 7.1 更新班级管理页面
    - 在 `src/app/teacher/classes/page.tsx` 中集成 EnhancedStudentList
    - 集成 StudentProfileModal
    - _Requirements: 1.1, 4.1_
  - [ ] 7.2 更新班级概览组件
    - 在 `src/components/teacher/class-overview.tsx` 中添加学生头像点击功能
    - _Requirements: 1.1_

- [ ] 8. 数据初始化和活动记录集成
  - [ ] 8.1 创建初始五维能力快照
    - 为现有学生创建初始快照数据
    - _Requirements: 5.5_
  - [ ] 8.2 集成活动自动记录
    - 在视频观看、积分获取、练习完成时自动记录活动
    - _Requirements: 5.4_
  - [ ] 8.3 编写属性测试：活动持久化
    - **Property 13: Activity Persistence Round-Trip**
    - **Validates: Requirements 5.4**

- [ ] 9. Final Checkpoint - 确保所有测试通过
  - 运行所有属性测试
  - 手动测试前端功能
  - 如有问题请询问用户

## Notes

- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- 使用 fast-check 库进行属性测试
- 所有任务（包括属性测试）都是必须完成的
