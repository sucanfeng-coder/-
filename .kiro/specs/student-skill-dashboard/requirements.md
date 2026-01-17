# Requirements Document

## Introduction

优化学生端知识图谱功能，将复杂的技能图谱可视化简化为直观易懂的技能仪表盘。重点展示学生最关心的信息：技能掌握度、下一步学习建议、以及针对性的纠错指导。

## Glossary

- **Skill_Dashboard**: 技能仪表盘，学生端展示技能掌握情况的主页面
- **Mastery_Card**: 技能掌握度卡片，展示单个技能的掌握进度
- **Correction_Suggestion**: 纠错建议，针对学生常见错误的改进方法
- **Next_Step_Recommendation**: 下一步推荐，基于当前掌握度推荐的学习内容

## Requirements

### Requirement 1: 技能掌握度卡片展示

**User Story:** As a student, I want to see my skill mastery in a simple card format, so that I can quickly understand what I've learned and what needs improvement.

#### Acceptance Criteria

1. WHEN a student opens the skill dashboard, THE Skill_Dashboard SHALL display all skills as Mastery_Cards sorted by mastery level (lowest first)
2. THE Mastery_Card SHALL show skill name, mastery percentage (0-100%), and a progress bar
3. THE Mastery_Card SHALL use color coding: green (≥80%), blue (≥60%), yellow (≥30%), gray (<30%)
4. WHEN mastery is below 60%, THE Mastery_Card SHALL be highlighted as "需要加强"

### Requirement 2: 下一步学习推荐

**User Story:** As a student, I want to know what I should practice next, so that I can focus my training effectively.

#### Acceptance Criteria

1. THE Skill_Dashboard SHALL display a "推荐练习" section at the top showing 1-3 recommended skills
2. WHEN recommending skills, THE System SHALL prioritize skills with mastery between 30%-60% (learning zone)
3. THE Next_Step_Recommendation SHALL include skill name, current mastery, and a brief reason for recommendation
4. WHEN a student clicks on a recommendation, THE System SHALL show related drills or lessons

### Requirement 3: 纠错建议展示

**User Story:** As a student, I want to see what mistakes I commonly make and how to fix them, so that I can improve my technique.

#### Acceptance Criteria

1. THE Skill_Dashboard SHALL display a "常见错误" section showing the student's recent mistakes
2. THE Correction_Suggestion SHALL include mistake description, correction method, and related skill
3. WHEN displaying corrections, THE System SHALL prioritize mistakes from skills with low mastery
4. THE Correction_Suggestion SHALL be actionable with clear improvement steps

### Requirement 4: 简化页面结构

**User Story:** As a student, I want a clean and simple interface, so that I can easily understand my learning progress without confusion.

#### Acceptance Criteria

1. THE Skill_Dashboard SHALL replace the complex skill graph visualization with card-based layout
2. THE Skill_Dashboard SHALL use a single-page design without complex navigation
3. THE System SHALL remove or hide the force-directed graph visualization
4. THE Skill_Dashboard SHALL be mobile-friendly with responsive design

### Requirement 5: 技能详情弹窗

**User Story:** As a student, I want to see more details about a specific skill when I tap on it, so that I can understand what to practice.

#### Acceptance Criteria

1. WHEN a student taps on a Mastery_Card, THE System SHALL show a detail modal
2. THE detail modal SHALL include: skill description, related drills, related lessons, and common mistakes for that skill
3. THE detail modal SHALL have a "开始练习" button linking to relevant content
