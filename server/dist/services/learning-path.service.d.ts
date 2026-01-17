import { Skill, Lesson, Drill, LearningPath, PrereqCheckResult, AvailableSkill } from '../types/knowledge-graph';
/**
 * 获取学生的推荐学习路径
 */
export declare function getRecommendedPath(studentId: string): Promise<LearningPath>;
/**
 * 获取技能的前置依赖链
 */
export declare function getPrerequisiteChain(skillId: string): Promise<Skill[]>;
/**
 * 检查学生是否满足技能的前置条件（从 SQLite 读取掌握度）
 */
export declare function checkPrerequisites(studentId: string, skillId: string): Promise<PrereqCheckResult>;
/**
 * 获取学生可学习的技能列表（从 SQLite 读取掌握度）
 */
export declare function getAvailableSkills(studentId: string): Promise<AvailableSkill[]>;
/**
 * 获取技能详情（包含关联信息）
 */
export declare function getSkillDetails(skillId: string): Promise<{
    skill: Skill;
    prerequisites: Skill[];
    relatedLessons: Lesson[];
    recommendedDrills: Drill[];
} | null>;
/**
 * 获取能力相关的推荐练习
 * 基于 REQUIRES_ABILITY 和 IMPROVED_BY 关系查询
 */
export declare function getAbilityDrills(abilityId: string): Promise<{
    ability: {
        id: string;
        name: string;
        description?: string;
    };
    relatedSkills: Skill[];
    recommendedDrills: Array<Drill & {
        relevanceScore: number;
    }>;
}>;
/**
 * 获取学生的能力进度（从 SQLite 读取掌握度）
 */
export declare function getAbilityProgress(studentId: string, abilityId: string): Promise<{
    ability: {
        id: string;
        name: string;
        description?: string;
    };
    relatedSkills: Array<Skill & {
        mastery: number;
    }>;
    overallProgress: number;
    recommendedDrills: Drill[];
}>;
/**
 * 获取所有能力列表
 */
export declare function getAllAbilities(): Promise<Array<{
    id: string;
    name: string;
    description?: string;
    skillCount: number;
}>>;
/**
 * 获取学生所有能力的进度概览（从 SQLite 读取掌握度）
 */
export declare function getStudentAbilitiesOverview(studentId: string): Promise<Array<{
    ability: {
        id: string;
        name: string;
        description?: string;
    };
    progress: number;
    masteredSkillCount: number;
    totalSkillCount: number;
}>>;
//# sourceMappingURL=learning-path.service.d.ts.map