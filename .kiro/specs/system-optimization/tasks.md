# Implementation Plan: System Optimization

## Overview

系统综合优化实施计划，按顺序执行：知识图谱丰富 → 数据清理 → 新 API → 前端验证。

## Tasks

- [x] 1. 丰富 Neo4j 知识图谱内容
  - [x] 1.1 为所有技能添加常见错误（Mistake）节点
    - 每个技能至少 2 个错误
    - 包含 id, name, description, category
    - _Requirements: 1.1_
  - [x] 1.2 为所有错误添加纠正方法（Correction）节点
    - 每个错误至少 1 个纠正方法
    - 包含 id, method, steps
    - _Requirements: 1.2_
  - [x] 1.3 添加练习（Drill）节点并关联技能
    - 创建 IMPROVES 关系
    - _Requirements: 1.3_
  - [x] 1.4 验证知识图谱数据完整性
    - 查询验证所有关系存在
    - _Requirements: 1.4_

- [x] 2. Neo4j 数据清理
  - [x] 2.1 创建清理脚本移除 Student 节点和 MASTERS 关系
    - 保留 Skill, Mistake, Correction, Drill, Ability, Lesson 节点
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 2.2 执行清理并验证结果
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 3. 实现练习记录 API
  - [x] 3.1 创建 POST /api/practice/attempt 端点
    - 保存练习尝试到 SQLite
    - 更新技能掌握度
    - _Requirements: 5.1, 5.2_
  - [x] 3.2 创建 GET /api/practice/history/:studentId 端点
    - 返回练习历史和统计
    - _Requirements: 5.3_
  - [ ]* 3.3 编写练习记录 API 属性测试
    - **Property 3: Practice Attempt Persistence and Mastery Update**
    - **Validates: Requirements 5.1, 5.2**

- [x] 4. 实现批量导入 API
  - [x] 4.1 创建 POST /api/batch-import/scores 端点
    - 接受批量成绩数据
    - 处理有效记录，报告无效记录
    - _Requirements: 6.1, 6.2, 6.3_
  - [ ]* 4.2 编写批量导入 API 属性测试
    - **Property 4: Batch Import Processing with Error Handling**
    - **Validates: Requirements 6.2, 6.3**

- [x] 5. 前端功能验证
  - [x] 5.1 验证学生技能仪表盘页面
    - 检查 API 调用和数据显示
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  - [x] 5.2 验证教师班级热力图页面
    - 检查 API 调用和数据显示
    - _Requirements: 3.1, 3.2, 3.3_
  - [ ]* 5.3 编写弱技能识别属性测试
    - **Property 2: Weak Skill Identification**
    - **Validates: Requirements 3.2, 3.3**

- [x] 6. Checkpoint - 确保所有测试通过
  - 运行所有测试
  - 验证 API 功能
  - 确认前端页面正常

## Notes

- 任务标记 `*` 为可选测试任务
- 每个任务引用具体需求以便追溯
- 知识图谱数据使用 Cypher 脚本添加
- 属性测试使用 fast-check 库
