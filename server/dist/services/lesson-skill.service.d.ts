import { Skill, Lesson, Drill } from '../types/knowledge-graph';
/**
 * 获取课时覆盖的技能
 */
export declare function getLessonSkills(lessonId: string): Promise<{
    lesson: Lesson;
    skills: Skill[];
    drills: Drill[];
    prerequisites: Skill[];
}>;
/**
 * 获取技能关联的课时
 */
export declare function getSkillLessons(skillId: string): Promise<{
    skill: Skill;
    lessons: Lesson[];
}>;
/**
 * 验证课程顺序是否满足 PREREQ 依赖
 */
export declare function validateCourseOrder(lessonIds: string[]): Promise<{
    isValid: boolean;
    violations: Array<{
        lessonId: string;
        lessonTitle: string;
        skillId: string;
        skillName: string;
        missingPrereqId: string;
        missingPrereqName: string;
        requiredBeforeLesson: string;
    }>;
    warnings: string[];
}>;
/**
 * 获取课程计划（按周排序的课时列表）
 */
export declare function getCoursePlan(courseId: string): Promise<{
    courseId: string;
    lessons: Array<{
        lesson: Lesson;
        skills: Skill[];
        prerequisites: Skill[];
    }>;
    validationResult: {
        isValid: boolean;
        violations: number;
        warnings: number;
    };
}>;
/**
 * 获取学生在课时中的技能掌握情况
 * 掌握度从 SQLite 获取，技能关系从 Neo4j 获取
 */
export declare function getStudentLessonProgress(studentId: string, lessonId: string): Promise<{
    lesson: Lesson;
    skills: Array<Skill & {
        mastery: number;
        status: string;
    }>;
    overallProgress: number;
    readyToLearn: boolean;
}>;
/**
 * 获取推荐的下一课时
 * 掌握度从 SQLite 获取，课时信息从 Neo4j 获取
 */
export declare function getRecommendedNextLesson(studentId: string, courseId?: string): Promise<{
    recommendedLesson: Lesson | null;
    reason: string;
    alternativeLessons: Lesson[];
}>;
//# sourceMappingURL=lesson-skill.service.d.ts.map