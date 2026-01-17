"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const router = (0, express_1.Router)();
// GET /api/gamification/leaderboard - 获取排行榜和成就
router.get('/leaderboard', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { type = 'total' } = req.query;
        // 获取所有学生的学习数据
        const students = await database_1.prisma.user.findMany({
            where: { role: 'STUDENT' },
            select: {
                id: true,
                name: true,
                username: true,
                points: true,
                totalPoints: true,
                testRecords: { orderBy: { completedAt: 'desc' }, take: 20 },
                motionAnalyses: { orderBy: { createdAt: 'desc' }, take: 20 },
                learningProgress: true,
            },
        });
        // 计算每个学生的各维度分数
        const leaderboardData = students.map(student => {
            // 总积分（使用数据库存储的积分）
            const totalScore = student.points || 0;
            // 技能分：基于动作分析的技术等级
            const avgTechLevel = student.motionAnalyses.length > 0
                ? student.motionAnalyses.reduce((sum, a) => sum + a.technicalLevel, 0) / student.motionAnalyses.length
                : 1;
            const skillScore = Math.round(avgTechLevel * 20); // 1-5级 -> 20-100分
            // 体能分：模拟（基于完成课时和测试表现）
            const fitnessBase = Math.min(100, 50 + student.learningProgress.length * 5);
            const fitnessScore = Math.round(fitnessBase + (Math.random() * 10 - 5));
            // 勤奋度：基于学习进度和参与度
            const diligenceScore = Math.min(100, Math.round(student.learningProgress.length * 12.5));
            // 胜率：模拟（基于测试成绩）
            const avgTestScore = student.testRecords.length > 0
                ? student.testRecords.reduce((sum, t) => sum + t.score, 0) / student.testRecords.length
                : 50;
            const winRate = Math.round(Math.min(95, Math.max(30, avgTestScore * 0.8 + 10)));
            // 成长值：基于前后测进步
            const preTests = student.testRecords.filter(t => t.testType === 'PRETEST');
            const postTests = student.testRecords.filter(t => t.testType === 'POSTTEST');
            const avgPre = preTests.length > 0 ? preTests.reduce((s, t) => s + t.score, 0) / preTests.length : 50;
            const avgPost = postTests.length > 0 ? postTests.reduce((s, t) => s + t.score, 0) / postTests.length : 50;
            const growthScore = Math.round(Math.min(100, 50 + (avgPost - avgPre) * 2));
            return {
                id: student.id,
                name: student.name || student.username,
                total: totalScore,
                skill: skillScore,
                fitness: fitnessScore,
                diligence: diligenceScore,
                winrate: winRate,
                growth: growthScore,
            };
        });
        // 根据类型排序
        const sortKey = type;
        const validKeys = ['total', 'skill', 'fitness', 'diligence', 'winrate', 'growth'];
        const actualKey = validKeys.includes(type) ? sortKey : 'total';
        leaderboardData.sort((a, b) => b[actualKey] - a[actualKey]);
        const leaderboard = leaderboardData.map((item, index) => ({
            id: item.id,
            name: item.name,
            score: item[actualKey],
            rank: index + 1,
        }));
        // 找到当前用户的排名
        const myData = leaderboardData.find(item => item.id === req.user.id);
        const myRankIndex = leaderboard.findIndex(item => item.id === req.user.id);
        const myRank = myData ? {
            id: myData.id,
            name: myData.name,
            score: myData[actualKey],
            rank: myRankIndex >= 0 ? myRankIndex + 1 : leaderboard.length + 1,
            // 返回所有维度分数供前端使用
            allScores: {
                total: myData.total,
                skill: myData.skill,
                fitness: myData.fitness,
                diligence: myData.diligence,
                winrate: myData.winrate,
                growth: myData.growth,
            }
        } : {
            id: req.user.id,
            name: req.user.username,
            score: 0,
            rank: leaderboard.length + 1,
            allScores: { total: 0, skill: 20, fitness: 50, diligence: 0, winrate: 50, growth: 50 }
        };
        // 获取用户成就数据
        const userTests = await database_1.prisma.testRecord.findMany({ where: { userId: req.user.id } });
        const userAnalyses = await database_1.prisma.motionAnalysis.findMany({ where: { userId: req.user.id } });
        const userProgress = await database_1.prisma.learningProgress.findMany({ where: { userId: req.user.id } });
        const maxTestScore = userTests.length > 0 ? Math.max(...userTests.map(t => t.score)) : 0;
        const maxTechLevel = userAnalyses.length > 0 ? Math.max(...userAnalyses.map(a => a.technicalLevel)) : 0;
        const completedLessons = userProgress.length;
        const streak = Math.min(30, completedLessons);
        const achievements = [
            { id: '1', name: '初出茅庐', description: '完成第一节课程', icon: '🎓', unlocked: completedLessons >= 1, progress: Math.min(1, completedLessons), maxProgress: 1 },
            { id: '2', name: '勤学苦练', description: '连续学习7天', icon: '🔥', unlocked: streak >= 7, progress: streak, maxProgress: 7 },
            { id: '3', name: '知识达人', description: '测试得分超过90分', icon: '📚', unlocked: maxTestScore >= 90, progress: maxTestScore, maxProgress: 90 },
            { id: '4', name: '技术新星', description: '技能等级达到3级', icon: '⭐', unlocked: maxTechLevel >= 3, progress: maxTechLevel, maxProgress: 3 },
            { id: '5', name: '羽球高手', description: '技能等级达到5级', icon: '🏆', unlocked: maxTechLevel >= 5, progress: maxTechLevel, maxProgress: 5 },
            { id: '6', name: '坚持不懈', description: '连续学习30天', icon: '💪', unlocked: streak >= 30, progress: streak, maxProgress: 30 },
            { id: '7', name: '全能选手', description: '完成所有技术课程', icon: '🎯', unlocked: completedLessons >= 8, progress: completedLessons, maxProgress: 8 },
            { id: '8', name: '满分学霸', description: '测试获得满分', icon: '💯', unlocked: maxTestScore >= 100, progress: maxTestScore, maxProgress: 100 },
        ];
        res.json({
            success: true,
            data: {
                leaderboard: leaderboard.slice(0, 20),
                myRank,
                achievements,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=gamification.js.map