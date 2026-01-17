"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("@/middleware/auth");
const authorization_1 = require("@/middleware/authorization");
const api_response_1 = require("@/utils/api-response");
const errors_1 = require("@/utils/errors");
const logger_1 = require("@/utils/logger");
const router = (0, express_1.Router)();
// 所有教学驾驶舱路由都需要认证和教师权限
router.use(auth_1.authMiddleware);
router.use(authorization_1.requireTeacher);
/**
 * GET /api/teaching-cockpit/class/:classId
 * Get class overview
 * 需要教师权限且验证班级所有权
 */
router.get('/class/:classId', (0, authorization_1.requireClassOwnership)(), async (req, res, next) => {
    try {
        const { classId } = req.params;
        logger_1.logger.info('Class overview requested', { classId });
        (0, api_response_1.sendSuccess)(res, {
            classId,
            className: 'Class Name',
            teacherId: req.user?.id,
            studentCount: 0,
            averagePerformance: 0,
            averageEngagement: 0,
            completionRate: 0,
            recentActivities: [],
            topPerformers: [],
            needsAttention: [],
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/teaching-cockpit/heatmap/:classId
 * Get class heatmap data with support for different metrics
 * Query params:
 *   - metric: 'performance' | 'engagement' | 'progress' (default: 'performance')
 *   - studentIds: comma-separated student IDs (optional)
 * 需要教师权限且验证班级所有权
 */
router.get('/heatmap/:classId', (0, authorization_1.requireClassOwnership)(), async (req, res, next) => {
    try {
        const { classId } = req.params;
        const { metric = 'performance', studentIds } = req.query;
        logger_1.logger.info('Heatmap data requested', { classId, metric, studentIds });
        // Parse student IDs if provided
        const studentIdArray = studentIds
            ? String(studentIds).split(',').filter(Boolean)
            : [];
        // Generate mock data based on metric type
        // In a real implementation, this would query the Student Analytics DB
        const skills = [
            '正手发球', '反手发球', '高远球', '吊球', '杀球',
            '网前球', '步伐移动', '接发球', '双打配合', '战术意识'
        ];
        const students = studentIdArray.length > 0
            ? studentIdArray
            : ['student1', 'student2', 'student3', 'student4', 'student5'];
        // Generate data based on metric type
        const generateValue = (studentIdx, skillIdx) => {
            const base = Math.random();
            switch (metric) {
                case 'engagement':
                    // Engagement tends to be higher
                    return Math.min(0.95, base * 0.5 + 0.4);
                case 'progress':
                    // Progress has more variation
                    return base * 0.8 + 0.1;
                case 'performance':
                default:
                    // Performance is normally distributed
                    return Math.min(0.95, Math.max(0.1, base * 0.7 + 0.2));
            }
        };
        const data = students.map((_, studentIdx) => skills.map((_, skillIdx) => generateValue(studentIdx, skillIdx)));
        // Identify weak skills (average < 0.5)
        const weakSkills = skills.filter((skill, idx) => {
            const avg = data.reduce((sum, row) => sum + row[idx], 0) / data.length;
            return avg < 0.5;
        });
        // Generate skill details
        const skillDetails = {};
        skills.forEach((skill, idx) => {
            const values = data.map(row => row[idx]);
            const avgMastery = values.reduce((sum, v) => sum + v, 0) / values.length;
            skillDetails[skill] = {
                avgMastery,
                studentCount: students.length,
                commonMistakes: avgMastery < 0.6 ? [
                    { id: '1', name: '动作不规范', category: '技术', description: '需要纠正基本动作' },
                    { id: '2', name: '力量控制', category: '技术', description: '力量使用不当' }
                ] : []
            };
        });
        (0, api_response_1.sendSuccess)(res, {
            metric,
            skills,
            students,
            data,
            weakSkills,
            skillDetails,
            scale: { min: 0, max: 1 },
            timestamp: new Date(),
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/teaching-cockpit/student/:studentId
 * Get student analytics
 */
router.get('/student/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        logger_1.logger.info('Student analytics requested', { studentId });
        (0, api_response_1.sendSuccess)(res, {
            studentId,
            studentName: 'Student Name',
            overallProgress: 0,
            performanceMetrics: [],
            learningPatterns: [],
            strengths: [],
            weaknesses: [],
            recentActivities: [],
            recommendations: [],
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/teaching-cockpit/lesson-prep
 * Get lesson preparation suggestions
 */
router.post('/lesson-prep', async (req, res, next) => {
    try {
        const { classId, topicId, duration } = req.body;
        if (!classId || !topicId || !duration) {
            throw new errors_1.AppError('Class ID, Topic ID, and duration are required', 400, 'VALIDATION_ERROR');
        }
        logger_1.logger.info('Lesson prep requested', { classId, topicId, duration });
        (0, api_response_1.sendSuccess)(res, {
            topicId,
            duration,
            objectives: [],
            activities: [],
            resources: [],
            assessmentSuggestions: [],
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/teaching-cockpit/resources
 * Get teaching resources
 * Query params:
 *   - category: filter by category (optional)
 *   - search: search in title, description, or tags (optional)
 */
router.get('/resources', async (req, res, next) => {
    try {
        const { category, search } = req.query;
        logger_1.logger.info('Teaching resources requested', { category, search });
        // Mock teaching resources data
        // In a real implementation, this would query the Course Resource DB
        const allResources = [
            {
                id: '1',
                title: 'Badminton Forehand Technique Tutorial',
                type: 'video',
                category: 'Techniques',
                url: 'https://example.com/videos/forehand-technique',
                description: 'Comprehensive video tutorial on proper forehand technique including grip, stance, and swing mechanics',
                tags: ['forehand', 'technique', 'beginner', 'fundamentals'],
            },
            {
                id: '2',
                title: 'Footwork Drills and Patterns',
                type: 'document',
                category: 'Training',
                url: 'https://example.com/docs/footwork-drills',
                description: 'Detailed guide covering essential footwork patterns and progressive drills for all skill levels',
                tags: ['footwork', 'drills', 'training', 'movement'],
            },
            {
                id: '3',
                title: 'Serve Techniques Presentation',
                type: 'presentation',
                category: 'Techniques',
                url: 'https://example.com/presentations/serve-techniques',
                description: 'Visual presentation explaining different types of serves: high serve, low serve, flick serve, and drive serve',
                tags: ['serve', 'technique', 'advanced', 'strategy'],
            },
            {
                id: '4',
                title: 'Smash Power Development Exercise',
                type: 'exercise',
                category: 'Training',
                url: 'https://example.com/exercises/smash-power',
                description: 'Progressive exercise program to develop explosive power and accuracy in smash shots',
                tags: ['smash', 'exercise', 'intermediate', 'power'],
            },
            {
                id: '5',
                title: 'Backhand Clear Technique Video',
                type: 'video',
                category: 'Techniques',
                url: 'https://example.com/videos/backhand-clear',
                description: 'Step-by-step instruction on executing effective backhand clear shots with proper form',
                tags: ['backhand', 'clear', 'technique', 'intermediate'],
            },
            {
                id: '6',
                title: 'Doubles Strategy Guide',
                type: 'document',
                category: 'Strategy',
                url: 'https://example.com/docs/doubles-strategy',
                description: 'Comprehensive guide to doubles play including formations, rotations, and communication',
                tags: ['doubles', 'strategy', 'tactics', 'teamwork'],
            },
            {
                id: '7',
                title: 'Net Play Techniques Presentation',
                type: 'presentation',
                category: 'Techniques',
                url: 'https://example.com/presentations/net-play',
                description: 'Detailed breakdown of net shots, net kills, and net defense techniques',
                tags: ['net-play', 'technique', 'advanced', 'finesse'],
            },
            {
                id: '8',
                title: 'Endurance Training Program',
                type: 'exercise',
                category: 'Training',
                url: 'https://example.com/exercises/endurance',
                description: 'Structured endurance training program to improve stamina and court coverage',
                tags: ['endurance', 'fitness', 'training', 'conditioning'],
            },
            {
                id: '9',
                title: 'Drop Shot Mastery Video',
                type: 'video',
                category: 'Techniques',
                url: 'https://example.com/videos/drop-shot',
                description: 'Master the art of deceptive drop shots with timing, touch, and placement techniques',
                tags: ['drop-shot', 'technique', 'intermediate', 'deception'],
            },
            {
                id: '10',
                title: 'Match Analysis Template',
                type: 'document',
                category: 'Analysis',
                url: 'https://example.com/docs/match-analysis',
                description: 'Template and guidelines for analyzing match performance and identifying improvement areas',
                tags: ['analysis', 'performance', 'strategy', 'improvement'],
            },
            {
                id: '11',
                title: 'Defensive Techniques Workshop',
                type: 'presentation',
                category: 'Techniques',
                url: 'https://example.com/presentations/defensive-techniques',
                description: 'Workshop materials covering defensive positioning, shot selection, and recovery',
                tags: ['defense', 'technique', 'positioning', 'intermediate'],
            },
            {
                id: '12',
                title: 'Agility Ladder Drills',
                type: 'exercise',
                category: 'Training',
                url: 'https://example.com/exercises/agility-ladder',
                description: 'Collection of agility ladder drills to improve foot speed and coordination',
                tags: ['agility', 'footwork', 'training', 'speed'],
            },
            {
                id: '13',
                title: 'Singles Strategy Video Series',
                type: 'video',
                category: 'Strategy',
                url: 'https://example.com/videos/singles-strategy',
                description: 'Multi-part video series on singles play strategy, court positioning, and shot selection',
                tags: ['singles', 'strategy', 'tactics', 'advanced'],
            },
            {
                id: '14',
                title: 'Warm-up Routine Guide',
                type: 'document',
                category: 'Training',
                url: 'https://example.com/docs/warmup-routine',
                description: 'Comprehensive warm-up routine to prevent injuries and optimize performance',
                tags: ['warm-up', 'injury-prevention', 'training', 'beginner'],
            },
            {
                id: '15',
                title: 'Advanced Grip Techniques',
                type: 'presentation',
                category: 'Techniques',
                url: 'https://example.com/presentations/grip-techniques',
                description: 'Detailed presentation on grip variations and when to use each type',
                tags: ['grip', 'technique', 'fundamentals', 'advanced'],
            },
        ];
        // Apply filters
        let filteredResources = allResources;
        // Filter by category
        if (category && category !== 'all') {
            filteredResources = filteredResources.filter(resource => resource.category.toLowerCase() === String(category).toLowerCase());
        }
        // Filter by search query
        if (search) {
            const searchLower = String(search).toLowerCase();
            filteredResources = filteredResources.filter(resource => resource.title.toLowerCase().includes(searchLower) ||
                resource.description.toLowerCase().includes(searchLower) ||
                resource.tags.some(tag => tag.toLowerCase().includes(searchLower)));
        }
        (0, api_response_1.sendSuccess)(res, filteredResources);
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/teaching-cockpit/activity/:classId
 * Get real-time activity
 * 需要教师权限且验证班级所有权
 */
router.get('/activity/:classId', (0, authorization_1.requireClassOwnership)(), async (req, res, next) => {
    try {
        const { classId } = req.params;
        logger_1.logger.info('Real-time activity requested', { classId });
        (0, api_response_1.sendSuccess)(res, []);
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=teaching-cockpit.js.map