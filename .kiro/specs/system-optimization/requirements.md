# Requirements Document

## Introduction

系统综合优化，包括丰富 Neo4j 知识图谱内容、前端功能完善、数据清理和新功能开发。

## Glossary

- **Knowledge_Graph**: Neo4j 中存储的羽毛球技能知识图谱
- **Skill**: 羽毛球技能节点
- **Mistake**: 常见错误节点
- **Correction**: 纠正方法节点
- **Drill**: 练习方法节点
- **Ability**: 能力节点
- **Dashboard**: 学生技能仪表盘
- **Heatmap**: 班级技能热力图

## Requirements

### Requirement 1: 丰富知识图谱内容

**User Story:** As a student, I want to see detailed correction methods for my mistakes, so that I can improve my skills effectively.

#### Acceptance Criteria

1. THE Knowledge_Graph SHALL contain at least 2 Mistake nodes for each Skill
2. THE Knowledge_Graph SHALL contain at least 1 Correction node for each Mistake
3. THE Knowledge_Graph SHALL contain Drill nodes linked to Skills via IMPROVES relationship
4. WHEN a Skill is queried, THE System SHALL return associated Mistakes and Corrections

### Requirement 2: 前端仪表盘功能验证

**User Story:** As a student, I want to view my skill mastery dashboard, so that I can understand my learning progress.

#### Acceptance Criteria

1. WHEN a student visits the dashboard page, THE System SHALL display all skills with mastery levels
2. WHEN skills are displayed, THE System SHALL show recommendations for skills to practice
3. WHEN a skill has low mastery, THE System SHALL show related mistakes and corrections
4. THE Dashboard SHALL load data from the backend API correctly

### Requirement 3: 教师热力图功能验证

**User Story:** As a teacher, I want to view class skill heatmap, so that I can identify weak areas for the class.

#### Acceptance Criteria

1. WHEN a teacher visits the heatmap page, THE System SHALL display skill mastery for all students
2. THE Heatmap SHALL highlight weak skills (average mastery < 60%)
3. THE Heatmap SHALL show common mistakes for weak skills

### Requirement 4: Neo4j 数据清理

**User Story:** As a system administrator, I want to clean up unused data in Neo4j, so that the database remains efficient.

#### Acceptance Criteria

1. THE System SHALL remove Student nodes from Neo4j (mastery now in SQLite)
2. THE System SHALL remove MASTERS relationships from Neo4j
3. THE System SHALL preserve Skill, Mistake, Correction, Drill, Ability, Lesson nodes

### Requirement 5: 学生练习记录功能

**User Story:** As a student, I want to record my practice attempts, so that my progress is tracked.

#### Acceptance Criteria

1. WHEN a student submits a practice attempt, THE System SHALL save it to SQLite
2. WHEN a practice attempt is saved, THE System SHALL update the skill mastery
3. THE System SHALL provide an API to retrieve practice history

### Requirement 6: 教师批量导入成绩

**User Story:** As a teacher, I want to import student scores in batch, so that I can efficiently update class data.

#### Acceptance Criteria

1. THE System SHALL provide an API to accept batch score imports
2. WHEN batch scores are imported, THE System SHALL update skill mastery for each student
3. IF a student or skill is not found, THEN THE System SHALL report the error and continue with other records
