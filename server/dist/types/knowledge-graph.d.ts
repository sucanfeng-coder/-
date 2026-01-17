/**
 * 知识图谱类型定义
 * 定义 Neo4j 图数据库中的节点和关系类型
 *
 * 注意：学生学情数据（练习记录、掌握度）存储在 SQLite 数据库中，
 * 不再存储在 Neo4j 知识图谱中。
 */
/**
 * 知识图谱基础节点
 */
export interface KGNode {
    id: string;
    _labels?: string[];
}
/**
 * 技能节点 - 羽毛球技术动作
 */
export interface Skill extends KGNode {
    name: string;
    level: '初级' | '中级' | '高级';
    description: string;
}
/**
 * 步法节点 - 羽毛球步法技术
 */
export interface Footwork extends KGNode {
    name: string;
    level: '初级' | '中级' | '高级';
    description: string;
}
/**
 * 课时节点 - 教学课程单元
 */
export interface Lesson extends KGNode {
    week: number;
    title: string;
    objectives: string;
}
/**
 * 能力节点 - 羽毛球运动能力
 */
export interface Ability extends KGNode {
    name: string;
    description: string;
}
/**
 * 规则节点 - 羽毛球规则
 */
export interface Rule extends KGNode {
    name: string;
    category: string;
    text: string;
}
/**
 * 目标区域节点 - 击球目标区域
 */
export interface TargetZone extends KGNode {
    name: string;
    description: string;
}
/**
 * 练习节点 - 训练方法
 */
export interface Drill extends KGNode {
    name: string;
    duration_min: number;
    intensity: '低' | '中' | '高';
    setup: string;
}
/**
 * 错误节点 - 常见技术错误
 */
export interface Mistake extends KGNode {
    name: string;
    category: string;
    description: string;
}
/**
 * 纠正节点 - 错误纠正方法
 */
export interface Correction extends KGNode {
    name: string;
    method: string;
}
/**
 * 资源节点 - 学习资源
 */
export interface Resource extends KGNode {
    name: string;
    type: string;
    url: string;
}
/**
 * 评估节点 - 技能评估
 */
export interface Assessment extends KGNode {
    name: string;
    type: string;
    description: string;
}
/**
 * 评分标准节点
 */
export interface Rubric extends KGNode {
    name: string;
    criteria: string;
}
/**
 * 关系类型枚举
 * 注意：学生相关的关系类型（MASTERS、HAS_ATTEMPT、ON_SKILL）已移除，
 * 学情数据现在存储在 SQLite 数据库中。
 */
export declare enum RelationType {
    PREREQ = "PREREQ",// 技能前置依赖
    COVERED_IN = "COVERED_IN",// 技能在课时中覆盖
    RELATED_TO = "RELATED_TO",// 技能相关
    REQUIRES_ABILITY = "REQUIRES_ABILITY",// 需要能力
    HAS_TARGET = "HAS_TARGET",// 技能目标区域
    HAS_MISTAKE = "HAS_MISTAKE",// 技能常见错误
    FIXED_BY = "FIXED_BY",// 错误纠正方法
    PRACTICE_WITH = "PRACTICE_WITH",// 纠正练习
    IMPROVED_BY = "IMPROVED_BY",// 能力提升练习
    USES_RESOURCE = "USES_RESOURCE",// 使用资源
    ASSESSES = "ASSESSES",// 评估
    HAS_RUBRIC = "HAS_RUBRIC"
}
/**
 * 带掌握度的技能
 */
export interface SkillWithMastery extends Skill {
    mastery: number;
    status: 'mastered' | 'learning' | 'locked' | 'available';
}
/**
 * 技能推荐
 */
export interface SkillRecommendation {
    skill: Skill;
    reason: string;
    prerequisitesMet: boolean;
    relatedLesson?: Lesson;
    estimatedDifficulty: number;
}
/**
 * 学习路径
 */
export interface LearningPath {
    currentSkills: SkillWithMastery[];
    recommendedNext: SkillRecommendation[];
    longTermPath: Skill[];
}
/**
 * 前置条件检查结果
 */
export interface PrereqCheckResult {
    skillId: string;
    skillName: string;
    prerequisitesMet: boolean;
    missingPrereqs: Skill[];
    masteredPrereqs: SkillWithMastery[];
}
/**
 * 可学习技能
 */
export interface AvailableSkill {
    skill: Skill;
    prerequisites: Skill[];
    relatedLessons: Lesson[];
    recommendedDrills: Drill[];
}
/**
 * 纠错建议
 */
export interface CorrectionSuggestion {
    mistake: Mistake;
    correction: Correction;
    recommendedDrills: Drill[];
    priority: number;
}
/**
 * 纠错链路
 */
export interface CorrectionChain {
    mistake: Mistake;
    corrections: Correction[];
    drills: Drill[];
    estimatedPracticeTime: number;
}
/**
 * 技能图谱节点
 */
export interface SkillNode {
    id: string;
    name: string;
    level: string;
    mastery: number;
    status: 'mastered' | 'learning' | 'locked' | 'available';
}
/**
 * 技能图谱边
 */
export interface SkillEdge {
    source: string;
    target: string;
    type: 'prereq' | 'related' | 'contributes';
}
/**
 * 技能图谱
 */
export interface SkillGraph {
    nodes: SkillNode[];
    edges: SkillEdge[];
}
/**
 * 班级热力图
 */
export interface ClassHeatmap {
    skills: string[];
    students: string[];
    data: number[][];
    weakSkills: string[];
    skillDetails: Map<string, {
        avgMastery: number;
        studentCount: number;
        commonMistakes: Mistake[];
    }>;
}
/**
 * 课时技能关联
 */
export interface LessonSkillAssociation {
    lesson: Lesson;
    skills: Skill[];
    footwork: Footwork[];
    prerequisites: Skill[];
}
/**
 * 课程顺序验证结果
 */
export interface CourseOrderValidation {
    isValid: boolean;
    violations: CourseOrderViolation[];
}
/**
 * 课程顺序违规
 */
export interface CourseOrderViolation {
    lessonA: Lesson;
    lessonB: Lesson;
    skill: Skill;
    prerequisite: Skill;
    message: string;
}
//# sourceMappingURL=knowledge-graph.d.ts.map