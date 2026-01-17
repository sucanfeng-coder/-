"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 数据看板 API - 用于 PPT 汇报展示
 * 汇总知识图谱、学生学情、课程资源三大数据
 * 已优化：添加缓存支持提升性能
 */
const express_1 = require("express");
const database_1 = require("@/utils/database");
const neo4j_1 = require("@/utils/neo4j");
const cache_1 = require("@/utils/cache");
const router = (0, express_1.Router)();
// GET /api/dashboard/overview - 获取数据总览（已缓存）
router.get('/overview', async (req, res, next) => {
    try {
        // 使用缓存获取数据，TTL 15分钟
        const data = await cache_1.CacheService.getOrSet(cache_1.DashboardCacheKeys.overview(), async () => {
            // 1. 知识图谱数据 (Neo4j)
            let knowledgeGraph = {
                totalNodes: 0,
                totalRelationships: 0,
                skills: 0,
                scenarios: 0,
                categories: 0,
                skillDistribution: []
            };
            const neo4jHealthy = await (0, neo4j_1.healthCheck)();
            if (neo4jHealthy) {
                try {
                    // 获取节点统计
                    const nodeStats = await (0, neo4j_1.runQuery)(`
              MATCH (n)
              WITH labels(n) as labels, count(*) as count
              UNWIND labels as label
              RETURN label, sum(count) as count
            `);
                    // 获取关系数量
                    const relStats = await (0, neo4j_1.runQuery)(`
              MATCH ()-[r]->()
              RETURN count(r) as count
            `);
                    // 获取技能分类分布
                    const skillDist = await (0, neo4j_1.runQuery)(`
              MATCH (n)
              WITH labels(n)[0] as category, count(*) as count
              WHERE category IS NOT NULL
              RETURN category, count
              ORDER BY count DESC
              LIMIT 6
            `);
                    knowledgeGraph.totalNodes = nodeStats.reduce((sum, n) => sum + n.count, 0);
                    knowledgeGraph.totalRelationships = relStats[0]?.count || 0;
                    knowledgeGraph.skills = nodeStats.find(n => n.label === 'Skill')?.count || 0;
                    knowledgeGraph.scenarios = nodeStats.find(n => n.label === 'Scenario')?.count || 0;
                    knowledgeGraph.categories = nodeStats.find(n => n.label === 'Category')?.count || 0;
                    knowledgeGraph.skillDistribution = skillDist.map(s => ({
                        name: s.category || '未分类',
                        value: s.count
                    }));
                }
                catch (e) {
                    console.error('Neo4j query error:', e);
                }
            }
            // 2. 学生学情数据 (SQLite) - 使用 select 优化查询
            const totalStudents = await database_1.prisma.user.count({
                where: { role: 'STUDENT' }
            });
            const skillMasteryData = await database_1.prisma.skillMastery.findMany({
                select: { mastery: true, attempts: true, userId: true }
            });
            const avgMastery = skillMasteryData.length > 0
                ? Math.round(skillMasteryData.reduce((sum, s) => sum + s.mastery, 0) / skillMasteryData.length * 100)
                : 0;
            const activeStudents = await database_1.prisma.skillMastery.groupBy({
                by: ['userId'],
                where: { attempts: { gt: 0 } }
            });
            // 掌握度分布
            const masteryRanges = [
                { range: '0-20%', min: 0, max: 0.2, count: 0 },
                { range: '20-40%', min: 0.2, max: 0.4, count: 0 },
                { range: '40-60%', min: 0.4, max: 0.6, count: 0 },
                { range: '60-80%', min: 0.6, max: 0.8, count: 0 },
                { range: '80-100%', min: 0.8, max: 1.01, count: 0 }
            ];
            skillMasteryData.forEach(s => {
                const range = masteryRanges.find(r => s.mastery >= r.min && s.mastery < r.max);
                if (range)
                    range.count++;
            });
            // 3. 课程资源数据 (SQLite)
            const totalCourses = await database_1.prisma.course.count();
            const totalLessons = await database_1.prisma.lesson.count();
            const totalVideos = await database_1.prisma.video.count();
            const totalQuestions = await database_1.prisma.question.count();
            // 视频分类统计
            const videosByCategory = await database_1.prisma.video.groupBy({
                by: ['category'],
                _count: { id: true }
            });
            // 题库分类统计
            const questionsByTechnique = await database_1.prisma.question.groupBy({
                by: ['technique'],
                _count: { id: true }
            });
            // 合并资源分布
            const resourceCategories = new Map();
            videosByCategory.forEach(v => {
                const cat = v.category || '其他';
                if (!resourceCategories.has(cat)) {
                    resourceCategories.set(cat, { videos: 0, questions: 0 });
                }
                resourceCategories.get(cat).videos = v._count.id;
            });
            questionsByTechnique.forEach(q => {
                const cat = q.technique || '其他';
                if (!resourceCategories.has(cat)) {
                    resourceCategories.set(cat, { videos: 0, questions: 0 });
                }
                resourceCategories.get(cat).questions = q._count.id;
            });
            const resourceDistribution = Array.from(resourceCategories.entries())
                .map(([category, data]) => ({ category, ...data }))
                .sort((a, b) => (b.videos + b.questions) - (a.videos + a.questions))
                .slice(0, 6);
            return {
                knowledgeGraph,
                studentLearning: {
                    totalStudents,
                    avgMastery,
                    activeStudents: activeStudents.length,
                    totalSkillRecords: skillMasteryData.length,
                    masteryDistribution: masteryRanges.map(r => ({
                        range: r.range,
                        count: r.count
                    }))
                },
                courseResources: {
                    totalCourses,
                    totalLessons,
                    totalVideos,
                    totalQuestions,
                    resourceDistribution
                },
                generatedAt: new Date().toISOString()
            };
        }, cache_1.CacheTTL.STATS // 15分钟缓存
        );
        res.json({
            success: true,
            data
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
// GET /api/dashboard/knowledge-graph-stats - 获取知识图谱详细统计
router.get('/knowledge-graph-stats', async (req, res, next) => {
    try {
        const neo4jHealthy = await (0, neo4j_1.healthCheck)();
        if (!neo4jHealthy) {
            return res.status(503).json({
                success: false,
                error: 'Neo4j database is not available'
            });
        }
        // 1. 节点统计（按标签分组，排除练习记录）
        const nodesByLabel = await (0, neo4j_1.runQuery)(`
      MATCH (n)
      WITH labels(n) as labels
      UNWIND labels as label
      WITH label WHERE label <> 'KGNode' AND label <> 'Attempt'
      RETURN label, count(*) as count
      ORDER BY count DESC
    `);
        // 2. 关系统计（按类型分组）
        const relationshipsByType = await (0, neo4j_1.runQuery)(`
      MATCH ()-[r]->()
      RETURN type(r) as type, count(r) as count
      ORDER BY count DESC
    `);
        // 3. 技能详情
        const skillsData = await (0, neo4j_1.runQuery)(`
      MATCH (s:Skill)
      RETURN s.id as id, s.name as name, s.level as level
      ORDER BY s.id
    `);
        const skillsByLevel = await (0, neo4j_1.runQuery)(`
      MATCH (s:Skill)
      RETURN s.level as level, count(*) as count
      ORDER BY count DESC
    `);
        // 4. 错误统计
        const mistakesData = await (0, neo4j_1.runQuery)(`
      MATCH (m:Mistake)
      RETURN m.category as category, count(*) as count
      ORDER BY count DESC
    `);
        const totalMistakes = await (0, neo4j_1.runQuery)(`
      MATCH (m:Mistake) RETURN count(m) as count
    `);
        // 5. 纠正方法统计
        const totalCorrections = await (0, neo4j_1.runQuery)(`
      MATCH (c:Correction) RETURN count(c) as count
    `);
        // 6. 练习统计
        const totalDrills = await (0, neo4j_1.runQuery)(`
      MATCH (d:Drill) RETURN count(d) as count
    `);
        // 7. 课程统计
        const coursesData = await (0, neo4j_1.runQuery)(`
      MATCH (c:Course)
      OPTIONAL MATCH (c)-[:HAS_LESSON]->(l:Lesson)
      WITH c, count(l) as lessonCount
      RETURN c.id as id, c.name as name, c.level as level, lessonCount
      ORDER BY 
        CASE c.level 
          WHEN 'beginner' THEN 1 
          WHEN 'intermediate' THEN 2 
          WHEN 'advanced' THEN 3 
          ELSE 4 
        END
    `);
        const totalCourses = await (0, neo4j_1.runQuery)(`
      MATCH (c:Course) RETURN count(c) as count
    `);
        const totalLessons = await (0, neo4j_1.runQuery)(`
      MATCH (l:Lesson) RETURN count(l) as count
    `);
        // 计算总节点和关系数
        const totalNodes = nodesByLabel.reduce((sum, n) => sum + n.count, 0);
        const totalRelationships = relationshipsByType.reduce((sum, r) => sum + r.count, 0);
        res.json({
            success: true,
            data: {
                totalNodes,
                totalRelationships,
                nodesByLabel: nodesByLabel.map(n => ({
                    label: n.label,
                    count: typeof n.count === 'object' ? n.count.low || n.count : n.count
                })),
                relationshipsByType: relationshipsByType.map(r => ({
                    type: r.type,
                    count: typeof r.count === 'object' ? r.count.low || r.count : r.count
                })),
                skills: {
                    total: skillsData.length,
                    byLevel: skillsByLevel.map(s => ({
                        level: s.level || '未分类',
                        count: typeof s.count === 'object' ? s.count.low || s.count : s.count
                    })),
                    list: skillsData
                },
                mistakes: {
                    total: totalMistakes[0]?.count || 0,
                    byCategory: mistakesData.map(m => ({
                        category: m.category || '未分类',
                        count: typeof m.count === 'object' ? m.count.low || m.count : m.count
                    }))
                },
                corrections: {
                    total: totalCorrections[0]?.count || 0
                },
                drills: {
                    total: totalDrills[0]?.count || 0
                },
                courses: {
                    total: totalCourses[0]?.count || 0,
                    list: coursesData.map(c => ({
                        ...c,
                        lessonCount: typeof c.lessonCount === 'object' ? c.lessonCount.low || c.lessonCount : c.lessonCount
                    }))
                },
                lessons: {
                    total: totalLessons[0]?.count || 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/dashboard/student-learning-stats - 获取学生学情详细统计
router.get('/student-learning-stats', async (req, res, next) => {
    try {
        // 学生总数
        const totalStudents = await database_1.prisma.user.count({
            where: { role: 'STUDENT' }
        });
        // 技能掌握度数据
        const skillMasteryData = await database_1.prisma.skillMastery.findMany({
            include: { user: { select: { name: true } } }
        });
        // 按技能分组统计
        const skillStats = new Map();
        skillMasteryData.forEach(sm => {
            if (!skillStats.has(sm.skillId)) {
                skillStats.set(sm.skillId, { total: 0, sum: 0, students: 0 });
            }
            const stat = skillStats.get(sm.skillId);
            stat.total++;
            stat.sum += sm.mastery;
            if (sm.mastery > 0)
                stat.students++;
        });
        const skillMasteryStats = Array.from(skillStats.entries()).map(([skillId, stat]) => ({
            skillId,
            skillName: skillMasteryData.find(s => s.skillId === skillId)?.skillName || skillId,
            avgMastery: stat.total > 0 ? Math.round(stat.sum / stat.total * 100) : 0,
            studentCount: stat.students
        })).sort((a, b) => b.avgMastery - a.avgMastery);
        // 练习记录统计
        const practiceStats = await database_1.prisma.practiceAttempt.aggregate({
            _count: { id: true },
            _avg: { score: true }
        });
        // 最近7天活跃度
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentActivity = await database_1.prisma.practiceAttempt.groupBy({
            by: ['userId'],
            where: { createdAt: { gte: sevenDaysAgo } }
        });
        // 掌握度分布
        const masteryRanges = [
            { range: '0-20%', min: 0, max: 0.2, count: 0 },
            { range: '20-40%', min: 0.2, max: 0.4, count: 0 },
            { range: '40-60%', min: 0.4, max: 0.6, count: 0 },
            { range: '60-80%', min: 0.6, max: 0.8, count: 0 },
            { range: '80-100%', min: 0.8, max: 1.01, count: 0 }
        ];
        skillMasteryData.forEach(s => {
            const range = masteryRanges.find(r => s.mastery >= r.min && s.mastery < r.max);
            if (range)
                range.count++;
        });
        res.json({
            success: true,
            data: {
                totalStudents,
                avgMastery: skillMasteryData.length > 0
                    ? Math.round(skillMasteryData.reduce((sum, s) => sum + s.mastery, 0) / skillMasteryData.length * 100)
                    : 0,
                totalSkillRecords: skillMasteryData.length,
                totalPracticeAttempts: practiceStats._count.id,
                avgPracticeScore: Math.round(practiceStats._avg.score || 0),
                activeStudentsLast7Days: recentActivity.length,
                masteryDistribution: masteryRanges.map(r => ({ range: r.range, count: r.count })),
                skillMasteryStats: skillMasteryStats.slice(0, 10),
                topStudents: [] // 可以添加排行榜
            }
        });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/dashboard/course-resources-stats - 获取课程资源详细统计
router.get('/course-resources-stats', async (req, res, next) => {
    try {
        // 课程统计
        const courses = await database_1.prisma.course.findMany({
            include: {
                _count: { select: { lessons: true } }
            }
        });
        // 课时统计
        const lessons = await database_1.prisma.lesson.findMany({
            select: { id: true, title: true, courseId: true }
        });
        // 视频统计
        const videos = await database_1.prisma.video.findMany({
            select: { id: true, title: true, category: true, duration: true }
        });
        const videosByCategory = await database_1.prisma.video.groupBy({
            by: ['category'],
            _count: { id: true },
            _sum: { duration: true }
        });
        // 题库统计
        const questions = await database_1.prisma.question.findMany({
            select: { id: true, technique: true, difficultyLevel: true }
        });
        const questionsByDifficulty = await database_1.prisma.question.groupBy({
            by: ['difficultyLevel'],
            _count: { id: true }
        });
        const questionsByTechnique = await database_1.prisma.question.groupBy({
            by: ['technique'],
            _count: { id: true }
        });
        res.json({
            success: true,
            data: {
                courses: {
                    total: courses.length,
                    list: courses.map(c => ({
                        id: c.id,
                        name: c.name,
                        description: c.description,
                        lessonCount: c._count.lessons
                    }))
                },
                lessons: {
                    total: lessons.length
                },
                videos: {
                    total: videos.length,
                    totalDuration: videos.reduce((sum, v) => sum + (v.duration || 0), 0),
                    byCategory: videosByCategory.map(v => ({
                        category: v.category || '未分类',
                        count: v._count.id,
                        duration: v._sum.duration || 0
                    }))
                },
                questions: {
                    total: questions.length,
                    byDifficulty: questionsByDifficulty.map(q => ({
                        difficulty: q.difficultyLevel?.toString() || '未分类',
                        count: q._count?.id || 0
                    })),
                    byTechnique: questionsByTechnique.map(q => ({
                        technique: q.technique || '未分类',
                        count: q._count.id
                    })).slice(0, 10)
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=dashboard.js.map