export declare const SKILLS: {
    id: string;
    name: string;
    level: string;
}[];
/**
 * 获取学生所有技能掌握度
 */
export declare function getStudentSkillMastery(userId: string): Promise<{
    skillId: string;
    skillName: string;
    level: string;
    mastery: number;
    attempts: number;
    lastPracticeAt: Date | null;
}[]>;
/**
 * 获取单个技能掌握度
 */
export declare function getSkillMastery(userId: string, skillId: string): Promise<{
    skillId: string;
    skillName: string;
    level: string;
    mastery: number;
    attempts: number;
    totalHits: number;
    totalTrials: number;
    lastScore: number | null;
    lastPracticeAt: Date | null;
}>;
/**
 * 记录练习尝试并更新掌握度
 */
export declare function recordPracticeAttempt(data: {
    userId: string;
    skillId: string;
    hitCount: number;
    total: number;
    score: number;
    week?: number;
    context?: string;
    errorTag1?: string;
    errorTag2?: string;
    videoUrl?: string;
}): Promise<{
    attempt: {
        id: string;
        score: number;
        createdAt: Date;
        week: number | null;
        userId: string;
        videoUrl: string | null;
        skillId: string;
        hitCount: number;
        total: number;
        context: string | null;
        errorTag1: string | null;
        errorTag2: string | null;
    };
    mastery: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        skillId: string;
        skillName: string;
        mastery: number;
        attempts: number;
        totalHits: number;
        totalTrials: number;
        lastScore: number | null;
        lastPracticeAt: Date | null;
    };
}>;
/**
 * 直接更新技能掌握度（用于导入或手动调整）
 */
export declare function updateSkillMastery(userId: string, skillId: string, mastery: number): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    skillId: string;
    skillName: string;
    mastery: number;
    attempts: number;
    totalHits: number;
    totalTrials: number;
    lastScore: number | null;
    lastPracticeAt: Date | null;
}>;
/**
 * 批量更新技能掌握度
 */
export declare function batchUpdateSkillMastery(updates: Array<{
    userId: string;
    skillId: string;
    mastery: number;
}>): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    skillId: string;
    skillName: string;
    mastery: number;
    attempts: number;
    totalHits: number;
    totalTrials: number;
    lastScore: number | null;
    lastPracticeAt: Date | null;
}[]>;
/**
 * 获取学生学习概览（供 AI 使用）
 */
export declare function getStudentLearningOverview(userId: string): Promise<{
    skills: {
        total: number;
        mastered: number;
        learning: number;
        weak: number;
        notStarted: number;
        avgMastery: number;
    };
    masteredSkills: {
        skillId: string;
        skillName: string;
        mastery: number;
    }[];
    learningSkills: {
        skillId: string;
        skillName: string;
        mastery: number;
    }[];
    weakSkills: {
        skillId: string;
        skillName: string;
        mastery: number;
    }[];
    testPerformance: {
        avgScore: number;
        recentTests: number;
    };
    technicalLevel: {
        avg: number;
        recentAnalyses: number;
    };
    commonErrors: {
        tag: string;
        count: number;
    }[];
    recentPractice: {
        skillId: string;
        score: number;
        hitRate: number;
        date: Date;
    }[];
}>;
//# sourceMappingURL=skill-mastery.service.d.ts.map