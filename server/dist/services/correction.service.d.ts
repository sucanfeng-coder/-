import { Skill, Mistake, Correction, Drill, CorrectionSuggestion, CorrectionChain } from '../types/knowledge-graph';
/**
 * 根据错误标签获取纠正建议
 */
export declare function getCorrectionSuggestions(errorTags: string[]): Promise<CorrectionSuggestion[]>;
/**
 * 获取技能的常见错误
 */
export declare function getCommonMistakes(skillId: string): Promise<Mistake[]>;
/**
 * 获取完整的纠错链路
 */
export declare function getCorrectionChain(mistakeId: string): Promise<CorrectionChain | null>;
/**
 * 根据技能和错误标签获取针对性纠错建议
 */
export declare function getSkillCorrectionSuggestions(skillId: string, errorTags: string[]): Promise<CorrectionSuggestion[]>;
/**
 * 获取错误详情（包含纠正方法和练习）
 */
export declare function getMistakeDetails(mistakeId: string): Promise<{
    mistake: Mistake;
    corrections: Array<{
        correction: Correction;
        drills: Drill[];
    }>;
    relatedSkills: Skill[];
} | null>;
/**
 * 搜索错误（按名称或描述）
 */
export declare function searchMistakes(query: string): Promise<Mistake[]>;
//# sourceMappingURL=correction.service.d.ts.map