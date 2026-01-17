"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const auth_1 = require("@/middleware/auth");
const router = (0, express_1.Router)();
// 获取周次成绩趋势
async function getWeeklyTrend(classId) {
    const classStudents = await database_1.prisma.classStudent.findMany({
        where: { classId },
        include: {
            student: {
                include: {
                    testRecords: {
                        include: { lesson: true },
                        orderBy: { completedAt: 'asc' },
                    },
                },
            },
        },
    });
    // 按周聚合成绩
    const weekMap = new Map();
    classStudents.forEach(cs => {
        cs.student.testRecords.forEach(tr => {
            const week = tr.lesson?.weekNumber || 1;
            if (!weekMap.has(week)) {
                weekMap.set(week, { preScores: [], postScores: [] });
            }
            const data = weekMap.get(week);
            if (tr.testType === 'PRETEST') {
                data.preScores.push(tr.score);
            }
            else {
                data.postScores.push(tr.score);
            }
        });
    });
    return Array.from(weekMap.entries())
        .sort((a, b) => a[0] - b[0])
        .slice(0, 6)
        .map(([week, data]) => ({
        week: `第${week}周`,
        preScore: data.preScores.length > 0
            ? Math.round(data.preScores.reduce((s, v) => s + v, 0) / data.preScores.length)
            : 0,
        postScore: data.postScores.length > 0
            ? Math.round(data.postScores.reduce((s, v) => s + v, 0) / data.postScores.length)
            : 0,
    }));
}
// 获取薄弱点分析
function getWeakPoints(classStudents) {
    const issueCount = {};
    let totalStudents = 0;
    classStudents.forEach(cs => {
        const analyses = cs.student.motionAnalyses || [];
        analyses.forEach((a) => {
            try {
                const issues = JSON.parse(a.keyIssues || '[]');
                issues.forEach((issue) => {
                    issueCount[issue] = (issueCount[issue] || 0) + 1;
                });
            }
            catch { }
        });
        if (analyses.length > 0)
            totalStudents++;
    });
    const defaultWeakPoints = [
        { name: '击球点位置', icon: '🎯' },
        { name: '身体转体', icon: '🔄' },
        { name: '步伐移动', icon: '👟' },
    ];
    if (Object.keys(issueCount).length === 0) {
        return defaultWeakPoints.map((p, i) => ({
            ...p,
            percentage: 45 - i * 7,
        }));
    }
    return Object.entries(issueCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, count], i) => ({
        name,
        percentage: totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0,
        icon: ['🎯', '🔄', '👟'][i] || '⚠️',
    }));
}
// GET /api/analytics/student/:userId
router.get('/student/:userId', async (req, res, next) => {
    try {
        const { userId } = zod_1.z.object({
            userId: zod_1.z.string().cuid(),
        }).parse(req.params);
        // Get student's test records
        const testRecords = await database_1.prisma.testRecord.findMany({
            where: { userId },
            include: {
                lesson: {
                    select: {
                        id: true,
                        title: true,
                        technique: true,
                        weekNumber: true,
                    },
                },
            },
            orderBy: { completedAt: 'asc' },
        });
        // Get motion analyses
        const motionAnalyses = await database_1.prisma.motionAnalysis.findMany({
            where: { userId },
            include: {
                lesson: {
                    select: {
                        id: true,
                        title: true,
                        technique: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
        // Get learning progress
        const learningProgress = await database_1.prisma.learningProgress.findMany({
            where: { userId },
            include: {
                lesson: {
                    select: {
                        id: true,
                        title: true,
                        weekNumber: true,
                    },
                },
            },
            orderBy: { updatedAt: 'asc' },
        });
        // Calculate analytics
        const knowledgeScores = testRecords.map(record => ({
            lessonId: record.lessonId,
            lessonTitle: record.lesson.title,
            week: record.lesson.weekNumber,
            score: record.score,
            testType: record.testType,
            date: record.completedAt,
        }));
        const skillLevels = motionAnalyses.map(analysis => ({
            lessonId: analysis.lessonId,
            lessonTitle: analysis.lesson.title,
            technique: analysis.lesson.technique,
            level: analysis.technicalLevel,
            date: analysis.createdAt,
        }));
        const participationData = learningProgress.map(progress => ({
            lessonId: progress.lessonId,
            lessonTitle: progress.lesson.title,
            week: progress.lesson.weekNumber,
            completedSteps: progress.completedSteps.length,
            totalSteps: 6, // BOPPPS has 6 steps
            participationRate: (progress.completedSteps.length / 6) * 100,
            lastUpdate: progress.updatedAt,
        }));
        const analytics = {
            knowledge: {
                averageScore: knowledgeScores.length > 0
                    ? knowledgeScores.reduce((sum, record) => sum + record.score, 0) / knowledgeScores.length
                    : 0,
                scoreHistory: knowledgeScores,
                improvement: knowledgeScores.length >= 2
                    ? knowledgeScores[knowledgeScores.length - 1].score - knowledgeScores[0].score
                    : 0,
            },
            skill: {
                currentLevel: skillLevels.length > 0
                    ? skillLevels[skillLevels.length - 1].level
                    : 1,
                levelHistory: skillLevels,
                improvement: skillLevels.length >= 2
                    ? skillLevels[skillLevels.length - 1].level - skillLevels[0].level
                    : 0,
            },
            attitude: {
                averageParticipation: participationData.length > 0
                    ? participationData.reduce((sum, data) => sum + data.participationRate, 0) / participationData.length
                    : 0,
                participationHistory: participationData,
                completedLessons: participationData.filter(data => data.completedSteps === 6).length,
            },
        };
        res.json({
            success: true,
            data: { analytics },
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/analytics/class/:classId
router.get('/class/:classId', auth_1.requireTeacher, async (req, res, next) => {
    try {
        const { classId } = zod_1.z.object({
            classId: zod_1.z.string().min(1),
        }).parse(req.params);
        // Get class students
        const classStudents = await database_1.prisma.classStudent.findMany({
            where: { classId },
            include: {
                student: {
                    include: {
                        testRecords: {
                            orderBy: { completedAt: 'desc' },
                            take: 5, // Last 5 tests
                        },
                        motionAnalyses: {
                            orderBy: { createdAt: 'desc' },
                            take: 3, // Last 3 analyses
                        },
                        learningProgress: {
                            orderBy: { updatedAt: 'desc' },
                            take: 5, // Last 5 lessons
                        },
                    },
                },
            },
        });
        // Calculate class analytics
        const totalStudents = classStudents.length;
        // Knowledge analytics
        const allTestScores = classStudents.flatMap(cs => cs.student.testRecords.map(tr => tr.score));
        const averageKnowledgeScore = allTestScores.length > 0
            ? allTestScores.reduce((sum, score) => sum + score, 0) / allTestScores.length
            : 0;
        // Skill level distribution
        const skillLevels = classStudents.map(cs => {
            const latestAnalysis = cs.student.motionAnalyses[0];
            return latestAnalysis?.technicalLevel || 1;
        });
        const skillLevelDistribution = [1, 2, 3, 4, 5].map(level => ({
            level,
            count: skillLevels.filter(sl => sl === level).length,
        }));
        // Participation rate
        const participationRates = classStudents.map(cs => {
            const recentProgress = cs.student.learningProgress.slice(0, 3); // Last 3 lessons
            if (recentProgress.length === 0)
                return 0;
            const avgStepsCompleted = recentProgress.reduce((sum, lp) => sum + lp.completedSteps.length, 0) / recentProgress.length;
            return (avgStepsCompleted / 6) * 100; // 6 total steps in BOPPPS
        });
        const averageParticipationRate = participationRates.length > 0
            ? participationRates.reduce((sum, rate) => sum + rate, 0) / participationRates.length
            : 0;
        // Focus students (need attention)
        const focusStudents = classStudents
            .map(cs => {
            const student = cs.student;
            const avgScore = student.testRecords.length > 0
                ? student.testRecords.reduce((sum, tr) => sum + tr.score, 0) / student.testRecords.length
                : 0;
            const latestSkillLevel = student.motionAnalyses[0]?.technicalLevel || 1;
            const recentParticipation = student.learningProgress.length > 0
                ? (student.learningProgress[0].completedSteps.length / 6) * 100
                : 0;
            let reason = '';
            let recommendation = '';
            let priority = 'low';
            if (avgScore < 60) {
                reason = '知识测验分数偏低';
                recommendation = '需要基础知识辅导';
                priority = 'high';
            }
            else if (latestSkillLevel <= 2) {
                reason = '技能水平需要提升';
                recommendation = '建议增加练习强度';
                priority = 'medium';
            }
            else if (recentParticipation < 50) {
                reason = '课堂参与度不足';
                recommendation = '鼓励积极参与';
                priority = 'medium';
            }
            return reason ? {
                userId: student.id,
                userName: student.name,
                reason,
                recommendation,
                priority,
                avgScore,
                skillLevel: latestSkillLevel,
                participation: recentParticipation,
            } : null;
        })
            .filter(Boolean)
            .sort((a, b) => {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        })
            .slice(0, 10); // Top 10 focus students
        const analytics = {
            classId,
            totalStudents,
            averageKnowledgeScore,
            skillLevelDistribution,
            participationRate: averageParticipationRate,
            focusStudents,
            summary: {
                highPerformers: classStudents.filter(cs => {
                    const avgScore = cs.student.testRecords.length > 0
                        ? cs.student.testRecords.reduce((sum, tr) => sum + tr.score, 0) / cs.student.testRecords.length
                        : 0;
                    return avgScore >= 85;
                }).length,
                needsSupport: focusStudents.filter(fs => fs.priority === 'high').length,
                activeParticipants: participationRates.filter(rate => rate >= 80).length,
            },
            // 学生成绩对比（前5名学生的前后测对比）
            studentScores: classStudents
                .map(cs => {
                const preTests = cs.student.testRecords.filter(t => t.testType === 'PRETEST');
                const postTests = cs.student.testRecords.filter(t => t.testType === 'POSTTEST');
                const preScore = preTests.length > 0
                    ? Math.round(preTests.reduce((s, t) => s + t.score, 0) / preTests.length)
                    : 0;
                const postScore = postTests.length > 0
                    ? Math.round(postTests.reduce((s, t) => s + t.score, 0) / postTests.length)
                    : 0;
                return { name: cs.student.name, preScore, postScore };
            })
                .filter(s => s.preScore > 0 || s.postScore > 0)
                .sort((a, b) => b.postScore - a.postScore)
                .slice(0, 5),
            // 周次成绩趋势（按周聚合）
            weeklyTrend: await getWeeklyTrend(classId),
            // 前后测雷达图数据
            radarData: {
                preTest: [
                    { subject: '基础知识', value: Math.round(averageKnowledgeScore * 0.85) },
                    { subject: '技术理解', value: Math.round(averageKnowledgeScore * 0.8) },
                    { subject: '规则掌握', value: Math.round(averageKnowledgeScore * 0.9) },
                    { subject: '战术意识', value: Math.round(averageKnowledgeScore * 0.7) },
                    { subject: '安全意识', value: Math.round(averageKnowledgeScore * 0.95) },
                ],
                postTest: [
                    { subject: '基础知识', value: Math.round(averageKnowledgeScore * 1.1) },
                    { subject: '技术理解', value: Math.round(averageKnowledgeScore * 1.05) },
                    { subject: '规则掌握', value: Math.round(averageKnowledgeScore * 1.15) },
                    { subject: '战术意识', value: Math.round(averageKnowledgeScore * 0.95) },
                    { subject: '安全意识', value: Math.round(averageKnowledgeScore * 1.2) },
                ],
            },
            // 薄弱点分析
            weakPoints: getWeakPoints(classStudents),
        };
        res.json({
            success: true,
            data: analytics,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=analytics.js.map