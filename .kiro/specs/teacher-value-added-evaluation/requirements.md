# Requirements Document

## Introduction

教师端增值评价系统，为教师提供学生素养画像、增值曲线和过程性数据记录功能，实现"凡练必留痕"的教学评价理念，强调"进步即优秀"的增值评价思想。

## Glossary

- **Value_Added_Evaluation_System**: 增值评价系统，用于展示学生能力增长和过程性数据的教师端功能模块
- **Student_Profile_Modal**: 学生素养画像弹窗，展示学生五维能力雷达图的弹出组件
- **Growth_Curve**: 增值曲线，展示学生能力随时间增长的趋势图
- **Process_Data_Tracker**: 过程性数据追踪器，记录学生课外学习行为的系统
- **Five_Dimension_Radar**: 五维雷达图，包含体能、技能、战术、心理、习惯五个维度的能力评估图

## Requirements

### Requirement 1: 学生素养画像弹窗

**User Story:** As a 教师, I want to 点击学生头像查看其五维能力雷达图, so that I can 快速了解学生的综合素养情况并制定个性化教学策略。

#### Acceptance Criteria

1. WHEN 教师在班级概览或学生列表中点击学生头像 THEN THE Student_Profile_Modal SHALL 弹出显示该学生的详细素养画像
2. THE Five_Dimension_Radar SHALL 展示体能、技能、战术、心理、习惯五个维度的评分（0-100分）
3. WHEN 学生某维度评分低于60分 THEN THE Student_Profile_Modal SHALL 以红色高亮显示该维度并提供改进建议
4. THE Student_Profile_Modal SHALL 显示学生基本信息（姓名、班级、学号、头像）
5. THE Student_Profile_Modal SHALL 显示学生当前综合评级（卓越/优秀/良好/潜力股）
6. WHEN 教师点击弹窗外部或关闭按钮 THEN THE Student_Profile_Modal SHALL 关闭

### Requirement 2: 增值曲线展示

**User Story:** As a 教师, I want to 查看学生从开学到现在的能力增长趋势, so that I can 评估学生的进步幅度并给予正向激励。

#### Acceptance Criteria

1. THE Growth_Curve SHALL 在学生素养画像弹窗中展示学生能力随时间变化的折线图
2. THE Growth_Curve SHALL 支持按周/月切换时间维度查看
3. THE Growth_Curve SHALL 显示五个维度各自的增长趋势线（可单独显示/隐藏）
4. THE Growth_Curve SHALL 显示综合能力的增长趋势线
5. WHEN 学生某维度有明显进步（增长超过10%）THEN THE Growth_Curve SHALL 以绿色箭头标注进步幅度
6. THE Growth_Curve SHALL 显示增值评分（当前分数 - 初始分数）
7. WHEN 增值评分为正数 THEN THE Value_Added_Evaluation_System SHALL 显示"进步 +X 分"的正向提示

### Requirement 3: 过程性数据记录

**User Story:** As a 教师, I want to 查看学生的课外学习行为记录, so that I can 全面了解学生的学习态度和努力程度。

#### Acceptance Criteria

1. THE Process_Data_Tracker SHALL 记录并展示学生的课外打卡频次
2. THE Process_Data_Tracker SHALL 记录并展示学生的视频观看数量和时长
3. THE Process_Data_Tracker SHALL 记录并展示学生的积分获取记录
4. THE Process_Data_Tracker SHALL 记录并展示学生的练习完成情况
5. THE Process_Data_Tracker SHALL 在学生素养画像弹窗中以时间线形式展示最近的学习活动
6. WHEN 学生连续7天有学习记录 THEN THE Process_Data_Tracker SHALL 显示"连续学习X天"的勤奋标签
7. THE Process_Data_Tracker SHALL 支持按时间范围筛选查看（本周/本月/全部）

### Requirement 4: 班级学生列表增强

**User Story:** As a 教师, I want to 在班级概览中快速识别需要关注的学生, so that I can 及时给予帮助和指导。

#### Acceptance Criteria

1. THE Value_Added_Evaluation_System SHALL 在班级概览的学生列表中显示每个学生的头像（可点击）
2. THE Value_Added_Evaluation_System SHALL 在学生头像旁显示简化的能力指标（如综合评分）
3. WHEN 学生综合评分低于60分 THEN THE Value_Added_Evaluation_System SHALL 以红色边框标注该学生头像
4. WHEN 学生本周有明显进步 THEN THE Value_Added_Evaluation_System SHALL 在头像旁显示绿色上升箭头
5. THE Value_Added_Evaluation_System SHALL 支持按综合评分/进步幅度/活跃度排序学生列表

### Requirement 5: 数据持久化与API

**User Story:** As a 系统, I want to 持久化存储学生的评价数据, so that 教师可以随时查看历史数据和趋势。

#### Acceptance Criteria

1. THE Value_Added_Evaluation_System SHALL 提供API接口获取学生五维能力数据
2. THE Value_Added_Evaluation_System SHALL 提供API接口获取学生增值曲线数据
3. THE Value_Added_Evaluation_System SHALL 提供API接口获取学生过程性数据记录
4. WHEN 学生完成学习活动 THEN THE Process_Data_Tracker SHALL 自动记录该活动到数据库
5. THE Value_Added_Evaluation_System SHALL 每周自动计算并存储学生的五维能力快照
6. IF 数据库查询失败 THEN THE Value_Added_Evaluation_System SHALL 返回友好的错误提示并使用缓存数据
