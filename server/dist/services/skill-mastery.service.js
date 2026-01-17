"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SKILLS = void 0;
exports.getStudentSkillMastery = getStudentSkillMastery;
exports.getSkillMastery = getSkillMastery;
exports.recordPracticeAttempt = recordPracticeAttempt;
exports.updateSkillMastery = updateSkillMastery;
exports.batchUpdateSkillMastery = batchUpdateSkillMastery;
exports.getStudentLearningOverview = getStudentLearningOverview;
/**
 * 技能掌握度服务
 * 统一管理学生技能掌握数据（仅 SQLite）
 */
const database_1 = require("../utils/database");
// 技能列表（与 Neo4j 中的 Skill 节点对应）
exports.SKILLS = [
    { id: 'S01', name: '正手发长球', level: '初级' },
    { id: 'S02', name: '反手发短球', level: '初级' },
    { id: 'S03', name: '正手高远球', level: '初级' },
    { id: 'S04', name: '网前搓球', level: '中级' },
    { id: 'S05', name: '网前挑球', level: '初级' },
    { id: 'S06', name: '后场吊球', level: '中级' },
    { id: 'S07', name: '扣杀球', level: '中级' },
    { id: 'S08', name: '接杀挡网', level: '中级' },
    { id: 'S09', name: '平抽挡', level: '中级' },
    { id: 'S10', name: '实战三拍衔接', level: '基础' },
    { id: 'T01', name: '单打-拉吊突击', level: '初级' },
    { id: 'T02', name: '双打-进攻前后站位', level: '初级' },
    { id: 'T03', name: '双打-防守平行站位', level: '初级' },
];
/**
 * 获取学生所有技能掌握度
 */
async function getStudentSkillMastery(userId) {
    const masteryRecords = await database_1.prisma.skillMastery.findMany({
        where: { userId },
        orderBy: { mastery: 'desc' },
    });
    // 补全没有记录的技能
    const masteryMap = new Map(masteryRecords.map(r => [r.skillId, r]));
    return exports.SKILLS.map(skill => {
        const record = masteryMap.get(skill.id);
        return {
            skillId: skill.id,
            skillName: skill.name,
            level: skill.level,
            mastery: record?.mastery ?? 0,
            attempts: record?.attempts ?? 0,
            lastPracticeAt: record?.lastPracticeAt ?? null,
        };
    });
}
/**
 * 获取单个技能掌握度
 */
async function getSkillMastery(userId, skillId) {
    const record = await database_1.prisma.skillMastery.findUnique({
        where: { userId_skillId: { userId, skillId } },
    });
    const skill = exports.SKILLS.find(s => s.id === skillId);
    return {
        skillId,
        skillName: skill?.name ?? skillId,
        level: skill?.level ?? '未知',
        mastery: record?.mastery ?? 0,
        attempts: record?.attempts ?? 0,
        totalHits: record?.totalHits ?? 0,
        totalTrials: record?.totalTrials ?? 0,
        lastScore: record?.lastScore ?? null,
        lastPracticeAt: record?.lastPracticeAt ?? null,
    };
}
/**
 * 记录练习尝试并更新掌握度
 */
async function recordPracticeAttempt(data) {
    const { userId, skillId, hitCount, total, score, week, context, errorTag1, errorTag2, videoUrl } = data;
    const skill = exports.SKILLS.find(s => s.id === skillId);
    if (!skill) {
        throw new Error(`Unknown skill: ${skillId}`);
    }
    // 1. 创建练习尝试记录
    const attempt = await database_1.prisma.practiceAttempt.create({
        data: {
            userId,
            skillId,
            hitCount,
            total,
            score,
            week,
            context,
            errorTag1,
            errorTag2,
            videoUrl,
        },
    });
    // 2. 更新技能掌握度
    const existingMastery = await database_1.prisma.skillMastery.findUnique({
        where: { userId_skillId: { userId, skillId } },
    });
    const newTotalHits = (existingMastery?.totalHits ?? 0) + hitCount;
    const newTotalTrials = (existingMastery?.totalTrials ?? 0) + total;
    const newAttempts = (existingMastery?.attempts ?? 0) + 1;
    // 计算新的掌握度（加权平均）
    const hitRate = newTotalTrials > 0 ? newTotalHits / newTotalTrials : 0;
    const normalizedScore = score / 100;
    // 70% 累计命中率 + 30% 最近得分
    const newMastery = Math.min(1, hitRate * 0.7 + normalizedScore * 0.3);
    const masteryRecord = await database_1.prisma.skillMastery.upsert({
        where: { userId_skillId: { userId, skillId } },
        create: {
            userId,
            skillId,
            skillName: skill.name,
            mastery: newMastery,
            attempts: 1,
            totalHits: hitCount,
            totalTrials: total,
            lastScore: score,
            lastPracticeAt: new Date(),
        },
        update: {
            mastery: newMastery,
            attempts: newAttempts,
            totalHits: newTotalHits,
            totalTrials: newTotalTrials,
            lastScore: score,
            lastPracticeAt: new Date(),
        },
    });
    return {
        attempt,
        mastery: masteryRecord,
    };
}
/**
 * 直接更新技能掌握度（用于导入或手动调整）
 */
async function updateSkillMastery(userId, skillId, mastery) {
    const skill = exports.SKILLS.find(s => s.id === skillId);
    const normalizedMastery = Math.max(0, Math.min(1, mastery));
    const record = await database_1.prisma.skillMastery.upsert({
        where: { userId_skillId: { userId, skillId } },
        create: {
            userId,
            skillId,
            skillName: skill?.name ?? skillId,
            mastery: normalizedMastery,
        },
        update: {
            mastery: normalizedMastery,
            updatedAt: new Date(),
        },
    });
    return record;
}
/**
 * 批量更新技能掌握度
 */
async function batchUpdateSkillMastery(updates) {
    const results = await Promise.all(updates.map(u => updateSkillMastery(u.userId, u.skillId, u.mastery)));
    return results;
}
/**
 * 获取学生学习概览（供 AI 使用）
 */
async function getStudentLearningOverview(userId) {
    const [masteryRecords, recentAttempts, testRecords, motionAnalyses] = await Promise.all([
        database_1.prisma.skillMastery.findMany({
            where: { userId },
            orderBy: { mastery: 'desc' },
        }),
        database_1.prisma.practiceAttempt.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10,
        }),
        database_1.prisma.testRecord.findMany({
            where: { userId },
            orderBy: { completedAt: 'desc' },
            take: 5,
        }),
        database_1.prisma.motionAnalysis.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 5,
        }),
    ]);
    // 计算统计数据
    const masteredSkills = masteryRecords.filter(r => r.mastery >= 0.8);
    const learningSkills = masteryRecords.filter(r => r.mastery >= 0.3 && r.mastery < 0.8);
    const weakSkills = masteryRecords.filter(r => r.mastery < 0.3 && r.mastery > 0);
    const avgMastery = masteryRecords.length > 0
        ? masteryRecords.reduce((sum, r) => sum + r.mastery, 0) / masteryRecords.length
        : 0;
    const avgTestScore = testRecords.length > 0
        ? testRecords.reduce((sum, r) => sum + r.score, 0) / testRecords.length
        : 0;
    const avgTechnicalLevel = motionAnalyses.length > 0
        ? motionAnalyses.reduce((sum, r) => sum + r.technicalLevel, 0) / motionAnalyses.length
        : 0;
    // 收集常见错误
    const errorTags = {};
    recentAttempts.forEach(a => {
        if (a.errorTag1)
            errorTags[a.errorTag1] = (errorTags[a.errorTag1] || 0) + 1;
        if (a.errorTag2)
            errorTags[a.errorTag2] = (errorTags[a.errorTag2] || 0) + 1;
    });
    const topErrors = Object.entries(errorTags)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([tag, count]) => ({ tag, count }));
    return {
        // 技能掌握概览
        skills: {
            total: exports.SKILLS.length,
            mastered: masteredSkills.length,
            learning: learningSkills.length,
            weak: weakSkills.length,
            notStarted: exports.SKILLS.length - masteryRecords.length,
            avgMastery: Math.round(avgMastery * 100) / 100,
        },
        // 掌握的技能列表
        masteredSkills: masteredSkills.map(r => ({
            skillId: r.skillId,
            skillName: r.skillName,
            mastery: r.mastery,
        })),
        // 正在学习的技能
        learningSkills: learningSkills.map(r => ({
            skillId: r.skillId,
            skillName: r.skillName,
            mastery: r.mastery,
        })),
        // 薄弱技能
        weakSkills: weakSkills.map(r => ({
            skillId: r.skillId,
            skillName: r.skillName,
            mastery: r.mastery,
        })),
        // 测试成绩
        testPerformance: {
            avgScore: Math.round(avgTestScore),
            recentTests: testRecords.length,
        },
        // 技术水平
        technicalLevel: {
            avg: Math.round(avgTechnicalLevel * 10) / 10,
            recentAnalyses: motionAnalyses.length,
        },
        // 常见错误
        commonErrors: topErrors,
        // 最近练习
        recentPractice: recentAttempts.slice(0, 5).map(a => ({
            skillId: a.skillId,
            score: a.score,
            hitRate: a.total > 0 ? Math.round(a.hitCount / a.total * 100) : 0,
            date: a.createdAt,
        })),
    };
}
//# sourceMappingURL=skill-mastery.service.js.map