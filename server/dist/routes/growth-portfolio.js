"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("@/middleware/auth");
const authorization_1 = require("@/middleware/authorization");
const api_response_1 = require("@/utils/api-response");
const logger_1 = require("@/utils/logger");
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
/**
 * GET /api/growth-portfolio/:studentId
 * Get complete portfolio data
 * 需要认证，且只能访问自己的数据（学生）或教师可以访问
 */
router.get('/:studentId', (0, authorization_1.requireTeacherOrStudentOwner)(), async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const { startDate, endDate, category } = req.query;
        logger_1.logger.info('Portfolio data requested', { studentId, startDate, endDate, category });
        // Sample data for testing
        const sampleAchievements = [
            {
                id: 'ach-1',
                title: '初学者',
                description: '完成第一个学习任务',
                iconUrl: '🎯',
                unlockedAt: new Date('2024-01-15'),
                rarity: 'common',
            },
            {
                id: 'ach-2',
                title: '连续学习者',
                description: '连续7天完成学习任务',
                iconUrl: '🔥',
                unlockedAt: new Date('2024-01-22'),
                rarity: 'rare',
            },
            {
                id: 'ach-3',
                title: '技能大师',
                description: '掌握5项核心技能',
                iconUrl: '⭐',
                unlockedAt: new Date('2024-02-01'),
                rarity: 'epic',
            },
        ];
        const samplePointsHistory = [
            {
                date: new Date('2024-02-10'),
                points: 50,
                source: '完成关卡',
                description: '完成关卡1：基础握拍',
            },
            {
                date: new Date('2024-02-09'),
                points: 30,
                source: '每日签到',
                description: '连续签到奖励',
            },
            {
                date: new Date('2024-02-08'),
                points: 100,
                source: '解锁成就',
                description: '解锁成就：技能大师',
            },
            {
                date: new Date('2024-02-07'),
                points: 40,
                source: '完成练习',
                description: '完成AI教练推荐练习',
            },
            {
                date: new Date('2024-02-06'),
                points: 60,
                source: '完成关卡',
                description: '完成关卡2：正手发球',
            },
        ];
        // Sample skill mastery data with categories
        const sampleSkillMastery = [
            {
                skillName: '正手发球',
                category: '发球技术',
                masteryLevel: 75,
                practiceCount: 20,
                lastPracticed: new Date('2024-02-10'),
                trend: 'improving',
            },
            {
                skillName: '反手发球',
                category: '发球技术',
                masteryLevel: 60,
                practiceCount: 15,
                lastPracticed: new Date('2024-02-09'),
                trend: 'stable',
            },
            {
                skillName: '正手击球',
                category: '击球技术',
                masteryLevel: 80,
                practiceCount: 25,
                lastPracticed: new Date('2024-02-10'),
                trend: 'improving',
            },
            {
                skillName: '反手击球',
                category: '击球技术',
                masteryLevel: 65,
                practiceCount: 18,
                lastPracticed: new Date('2024-02-08'),
                trend: 'stable',
            },
            {
                skillName: '前场步法',
                category: '步法技术',
                masteryLevel: 70,
                practiceCount: 22,
                lastPracticed: new Date('2024-02-09'),
                trend: 'improving',
            },
            {
                skillName: '后场步法',
                category: '步法技术',
                masteryLevel: 55,
                practiceCount: 12,
                lastPracticed: new Date('2024-02-07'),
                trend: 'declining',
            },
        ];
        // Filter skill mastery by category if provided
        let filteredSkillMastery = sampleSkillMastery;
        if (category && category !== 'all') {
            filteredSkillMastery = sampleSkillMastery.filter(skill => skill.category === category);
        }
        // Filter points history by date range if provided
        let filteredPointsHistory = samplePointsHistory;
        if (startDate || endDate) {
            filteredPointsHistory = samplePointsHistory.filter(point => {
                const pointDate = new Date(point.date);
                if (startDate && pointDate < new Date(startDate))
                    return false;
                if (endDate && pointDate > new Date(endDate))
                    return false;
                return true;
            });
        }
        (0, api_response_1.sendSuccess)(res, {
            studentId,
            summary: {
                totalPoints: 280,
                totalAchievements: 3,
                levelsCompleted: 2,
                hoursLearned: 12,
                averageScore: 85.5,
                improvementRate: 15.2,
            },
            recentReports: [],
            skillMastery: filteredSkillMastery,
            achievements: sampleAchievements,
            pointsHistory: filteredPointsHistory,
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/growth-portfolio/reports/:studentId
 * Get learning reports
 */
router.get('/reports/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const { startDate, endDate } = req.query;
        logger_1.logger.info('Learning reports requested', { studentId, startDate, endDate });
        (0, api_response_1.sendSuccess)(res, []);
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/growth-portfolio/skills/:studentId
 * Get skill mastery data
 */
router.get('/skills/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        logger_1.logger.info('Skill mastery requested', { studentId });
        (0, api_response_1.sendSuccess)(res, []);
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/growth-portfolio/performance/:studentId
 * Get historical performance
 */
router.get('/performance/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const { period = 'week', startDate, endDate } = req.query;
        logger_1.logger.info('Performance history requested', { studentId, period, startDate, endDate });
        // Generate sample performance data based on period
        const generatePerformanceData = () => {
            const data = [];
            const now = new Date();
            let days = 7;
            if (period === 'month')
                days = 30;
            else if (period === 'year')
                days = 365;
            else if (period === 'week')
                days = 7;
            // If custom date range is provided, calculate days
            if (startDate && endDate) {
                const start = new Date(startDate);
                const end = new Date(endDate);
                days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            }
            for (let i = days - 1; i >= 0; i--) {
                const date = new Date(now);
                date.setDate(date.getDate() - i);
                data.push({
                    date,
                    score: 70 + Math.random() * 30,
                    activitiesCompleted: Math.floor(Math.random() * 5) + 1,
                    timeSpent: Math.floor(Math.random() * 120) + 30,
                    skillsImproved: ['正手发球', '反手击球', '步法'].slice(0, Math.floor(Math.random() * 3) + 1),
                });
            }
            return data;
        };
        (0, api_response_1.sendSuccess)(res, generatePerformanceData());
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=growth-portfolio.js.map