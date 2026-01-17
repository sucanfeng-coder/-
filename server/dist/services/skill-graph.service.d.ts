import { Skill, SkillGraph, ClassHeatmap } from '../types/knowledge-graph';
/**
 * 技能仪表盘数据接口
 */
export interface DashboardSkill {
    id: string;
    name: string;
    level: string;
    description: string;
    mastery: number;
}
export interface DashboardRecommendation {
    skill: DashboardSkill;
    mastery: number;
    reason: string;
}
export interface DashboardMistake {
    mistake: {
        id: string;
        name: string;
        description: string;
        category?: string;
    };
    correction: {
        id: string;
        method: string;
        steps: string[];
    } | null;
    relatedSkill: {
        id: string;
        name: string;
    };
}
export interface StudentDashboard {
    skills: DashboardSkill[];
    recommendations: DashboardRecommendation[];
    recentMistakes: DashboardMistake[];
}
/**
 * 获取学生技能仪表盘数据
 * 聚合技能掌握度（从 SQLite）、推荐和纠错建议（从 Neo4j）
 */
export declare function getStudentDashboard(studentId: string): Promise<StudentDashboard>;
/**
 * 获取学生的技能掌握图谱
 * 技能关系从 Neo4j 获取，掌握度从 SQLite 获取
 */
export declare function getStudentSkillGraph(studentId: string): Promise<SkillGraph>;
/**
 * 获取班级技能热力图数据
 * 技能信息从 Neo4j 获取，掌握度从 SQLite 获取
 */
export declare function getClassHeatmap(_classId: string, studentIds: string[]): Promise<ClassHeatmap>;
/**
 * 获取技能的学生掌握分布
 * 从 SQLite 查询掌握度数据
 */
export declare function getSkillMasteryDistribution(skillId: string, studentIds?: string[]): Promise<{
    skill: Skill;
    distribution: {
        mastered: number;
        proficient: number;
        learning: number;
        beginner: number;
    };
    students: Array<{
        studentId: string;
        studentName: string;
        mastery: number;
    }>;
}>;
//# sourceMappingURL=skill-graph.service.d.ts.map