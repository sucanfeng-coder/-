"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 知识图谱 API 路由
 * 提供学习路径推荐、纠错建议、技能图谱等功能
 *
 * 数据来源：
 * - 技能结构、关系、错误纠正：Neo4j 知识图谱
 * - 学生掌握度、练习记录：SQLite 数据库（通过 skill-mastery.service）
 */
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const learningPathService = __importStar(require("../services/learning-path.service"));
const correctionService = __importStar(require("../services/correction.service"));
const skillGraphService = __importStar(require("../services/skill-graph.service"));
const skillMasteryService = __importStar(require("../services/skill-mastery.service"));
const lessonSkillService = __importStar(require("../services/lesson-skill.service"));
const router = (0, express_1.Router)();
// 所有知识图谱路由都需要认证
router.use(auth_1.authMiddleware);
// ============ 学生仪表盘 ============
/**
 * 获取学生技能仪表盘数据
 * GET /api/knowledge-graph/dashboard/:studentId
 */
router.get('/dashboard/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const dashboard = await skillGraphService.getStudentDashboard(studentId);
        res.json({
            success: true,
            data: dashboard
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ 学习路径相关 ============
/**
 * 获取学生的学习路径推荐
 * GET /api/knowledge-graph/learning-path/:studentId
 */
router.get('/learning-path/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const learningPath = await learningPathService.getRecommendedPath(studentId);
        res.json({
            success: true,
            data: learningPath
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能的前置依赖链
 * GET /api/knowledge-graph/prerequisites/:skillId
 */
router.get('/prerequisites/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const prerequisites = await learningPathService.getPrerequisiteChain(skillId);
        res.json({
            success: true,
            data: prerequisites
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取学生可学习的技能列表
 * GET /api/knowledge-graph/available-skills/:studentId
 */
router.get('/available-skills/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const availableSkills = await learningPathService.getAvailableSkills(studentId);
        res.json({
            success: true,
            data: availableSkills
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 检查学生是否满足技能的前置条件
 * GET /api/knowledge-graph/check-prerequisites/:studentId/:skillId
 */
router.get('/check-prerequisites/:studentId/:skillId', async (req, res, next) => {
    try {
        const { studentId, skillId } = req.params;
        const result = await learningPathService.checkPrerequisites(studentId, skillId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能详情
 * GET /api/knowledge-graph/skill/:skillId
 */
router.get('/skill/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const skillDetails = await learningPathService.getSkillDetails(skillId);
        if (!skillDetails) {
            return res.status(404).json({
                success: false,
                error: 'Skill not found'
            });
        }
        res.json({
            success: true,
            data: skillDetails
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
// ============ 纠错建议相关 ============
/**
 * 获取纠错建议
 * POST /api/knowledge-graph/corrections
 * Body: { errorTags: string[] }
 */
router.post('/corrections', async (req, res, next) => {
    try {
        const { errorTags } = req.body;
        if (!errorTags || !Array.isArray(errorTags)) {
            return res.status(400).json({
                success: false,
                error: 'errorTags must be an array of strings'
            });
        }
        const suggestions = await correctionService.getCorrectionSuggestions(errorTags);
        res.json({
            success: true,
            data: suggestions
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能的常见错误
 * GET /api/knowledge-graph/mistakes/:skillId
 */
router.get('/mistakes/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const mistakes = await correctionService.getCommonMistakes(skillId);
        res.json({
            success: true,
            data: mistakes
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取完整纠错链路
 * GET /api/knowledge-graph/correction-chain/:mistakeId
 */
router.get('/correction-chain/:mistakeId', async (req, res, next) => {
    try {
        const { mistakeId } = req.params;
        const chain = await correctionService.getCorrectionChain(mistakeId);
        if (!chain) {
            return res.status(404).json({
                success: false,
                error: 'Mistake not found'
            });
        }
        res.json({
            success: true,
            data: chain
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能的针对性纠错建议
 * POST /api/knowledge-graph/skill-corrections/:skillId
 * Body: { errorTags: string[] }
 */
router.post('/skill-corrections/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const { errorTags } = req.body;
        const suggestions = await correctionService.getSkillCorrectionSuggestions(skillId, errorTags || []);
        res.json({
            success: true,
            data: suggestions
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取错误详情
 * GET /api/knowledge-graph/mistake/:mistakeId
 */
router.get('/mistake/:mistakeId', async (req, res, next) => {
    try {
        const { mistakeId } = req.params;
        const details = await correctionService.getMistakeDetails(mistakeId);
        if (!details) {
            return res.status(404).json({
                success: false,
                error: 'Mistake not found'
            });
        }
        res.json({
            success: true,
            data: details
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 搜索错误
 * GET /api/knowledge-graph/search-mistakes?q=query
 */
router.get('/search-mistakes', async (req, res, next) => {
    try {
        const query = req.query.q;
        if (!query) {
            return res.status(400).json({
                success: false,
                error: 'Query parameter q is required'
            });
        }
        const mistakes = await correctionService.searchMistakes(query);
        res.json({
            success: true,
            data: mistakes
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ 技能图谱相关 ============
/**
 * 获取学生的技能掌握图谱
 * GET /api/knowledge-graph/skill-graph/:studentId
 */
router.get('/skill-graph/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const skillGraph = await skillGraphService.getStudentSkillGraph(studentId);
        res.json({
            success: true,
            data: skillGraph
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取班级技能热力图
 * GET /api/knowledge-graph/class-heatmap/:classId
 * Query: studentIds (comma-separated)
 */
router.get('/class-heatmap/:classId', async (req, res, next) => {
    try {
        const { classId } = req.params;
        const studentIdsParam = req.query.studentIds;
        if (!studentIdsParam) {
            return res.status(400).json({
                success: false,
                error: 'studentIds query parameter is required'
            });
        }
        const studentIds = studentIdsParam.split(',').map(id => id.trim()).filter(id => id);
        if (studentIds.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'At least one studentId is required'
            });
        }
        const heatmap = await skillGraphService.getClassHeatmap(classId, studentIds);
        // 将 Map 转换为普通对象以便 JSON 序列化
        const skillDetailsObj = {};
        heatmap.skillDetails.forEach((value, key) => {
            skillDetailsObj[key] = value;
        });
        res.json({
            success: true,
            data: {
                ...heatmap,
                skillDetails: skillDetailsObj
            }
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 更新学生技能掌握度（使用 SQLite）
 * PUT /api/knowledge-graph/mastery
 * Body: { studentId, skillId, mastery }
 */
router.put('/mastery', async (req, res, next) => {
    try {
        const { studentId, skillId, mastery } = req.body;
        if (!studentId || !skillId || mastery === undefined) {
            return res.status(400).json({
                success: false,
                error: 'studentId, skillId, and mastery are required'
            });
        }
        if (typeof mastery !== 'number' || mastery < 0 || mastery > 1) {
            return res.status(400).json({
                success: false,
                error: 'mastery must be a number between 0 and 1'
            });
        }
        await skillMasteryService.updateSkillMastery(studentId, skillId, mastery);
        res.json({
            success: true,
            message: 'Mastery updated successfully'
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 批量更新学生技能掌握度（使用 SQLite）
 * PUT /api/knowledge-graph/mastery/batch
 * Body: { updates: [{ studentId, skillId, mastery }] }
 */
router.put('/mastery/batch', async (req, res, next) => {
    try {
        const { updates } = req.body;
        if (!updates || !Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'updates must be a non-empty array'
            });
        }
        // 验证每个更新项
        for (const update of updates) {
            if (!update.studentId || !update.skillId || update.mastery === undefined) {
                return res.status(400).json({
                    success: false,
                    error: 'Each update must have studentId, skillId, and mastery'
                });
            }
            if (typeof update.mastery !== 'number' || update.mastery < 0 || update.mastery > 1) {
                return res.status(400).json({
                    success: false,
                    error: 'mastery must be a number between 0 and 1'
                });
            }
        }
        // 转换为 batchUpdateSkillMastery 需要的格式（userId 而不是 studentId）
        const batchUpdates = updates.map((u) => ({
            userId: u.studentId,
            skillId: u.skillId,
            mastery: u.mastery
        }));
        await skillMasteryService.batchUpdateSkillMastery(batchUpdates);
        res.json({
            success: true,
            message: `${updates.length} mastery records updated successfully`
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取学生的技能掌握详情（从 SQLite）
 * GET /api/knowledge-graph/mastery/:studentId/:skillId
 */
router.get('/mastery/:studentId/:skillId', async (req, res, next) => {
    try {
        const { studentId, skillId } = req.params;
        const details = await skillMasteryService.getSkillMastery(studentId, skillId);
        res.json({
            success: true,
            data: details
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能的学生掌握分布
 * GET /api/knowledge-graph/skill-distribution/:skillId
 * Query: studentIds (optional, comma-separated)
 */
router.get('/skill-distribution/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const studentIdsParam = req.query.studentIds;
        const studentIds = studentIdsParam
            ? studentIdsParam.split(',').map(id => id.trim()).filter(id => id)
            : undefined;
        const distribution = await skillGraphService.getSkillMasteryDistribution(skillId, studentIds);
        res.json({
            success: true,
            data: distribution
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ 能力-练习推荐相关 ============
/**
 * 获取能力相关的推荐练习
 * GET /api/knowledge-graph/ability-drills/:abilityId
 */
router.get('/ability-drills/:abilityId', async (req, res, next) => {
    try {
        const { abilityId } = req.params;
        const result = await learningPathService.getAbilityDrills(abilityId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取学生的能力进度
 * GET /api/knowledge-graph/ability-progress/:studentId/:abilityId
 */
router.get('/ability-progress/:studentId/:abilityId', async (req, res, next) => {
    try {
        const { studentId, abilityId } = req.params;
        const result = await learningPathService.getAbilityProgress(studentId, abilityId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取所有能力列表
 * GET /api/knowledge-graph/abilities
 */
router.get('/abilities', async (req, res, next) => {
    try {
        const abilities = await learningPathService.getAllAbilities();
        res.json({
            success: true,
            data: abilities
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取学生所有能力的进度概览
 * GET /api/knowledge-graph/abilities-overview/:studentId
 */
router.get('/abilities-overview/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const overview = await learningPathService.getStudentAbilitiesOverview(studentId);
        res.json({
            success: true,
            data: overview
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ 课时-技能关联相关 ============
/**
 * 获取课时覆盖的技能
 * GET /api/knowledge-graph/lesson-skills/:lessonId
 */
router.get('/lesson-skills/:lessonId', async (req, res, next) => {
    try {
        const { lessonId } = req.params;
        const result = await lessonSkillService.getLessonSkills(lessonId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取技能关联的课时
 * GET /api/knowledge-graph/skill-lessons/:skillId
 */
router.get('/skill-lessons/:skillId', async (req, res, next) => {
    try {
        const { skillId } = req.params;
        const result = await lessonSkillService.getSkillLessons(skillId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取课程计划
 * GET /api/knowledge-graph/course-plan/:courseId
 */
router.get('/course-plan/:courseId', async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const result = await lessonSkillService.getCoursePlan(courseId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 验证课程顺序
 * POST /api/knowledge-graph/validate-course-order
 * Body: { lessonIds: string[] }
 */
router.post('/validate-course-order', async (req, res, next) => {
    try {
        const { lessonIds } = req.body;
        if (!lessonIds || !Array.isArray(lessonIds)) {
            return res.status(400).json({
                success: false,
                error: 'lessonIds must be an array of strings'
            });
        }
        const result = await lessonSkillService.validateCourseOrder(lessonIds);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取学生在课时中的技能掌握情况
 * GET /api/knowledge-graph/lesson-progress/:studentId/:lessonId
 */
router.get('/lesson-progress/:studentId/:lessonId', async (req, res, next) => {
    try {
        const { studentId, lessonId } = req.params;
        const result = await lessonSkillService.getStudentLessonProgress(studentId, lessonId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取推荐的下一课时
 * GET /api/knowledge-graph/recommended-lesson/:studentId
 * Query: courseId (optional)
 */
router.get('/recommended-lesson/:studentId', async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const courseId = req.query.courseId;
        const result = await lessonSkillService.getRecommendedNextLesson(studentId, courseId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取所有课程列表
 * GET /api/knowledge-graph/courses
 */
router.get('/courses', async (req, res, next) => {
    try {
        const cypher = `
      MATCH (c:Course)
      OPTIONAL MATCH (c)-[:HAS_LESSON]->(l:Lesson)
      WITH c, count(l) as lessonCount
      RETURN c {
        .id, .name, .description, .level, .totalWeeks, .hoursPerWeek,
        lessonCount: lessonCount
      } as course
      ORDER BY 
        CASE c.level 
          WHEN 'beginner' THEN 1 
          WHEN 'intermediate' THEN 2 
          WHEN 'advanced' THEN 3 
          ELSE 4 
        END
    `;
        const { runQuery } = require('../utils/neo4j');
        const results = await runQuery(cypher, {});
        res.json({
            success: true,
            data: results.map((r) => r.course)
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=knowledge-graph.js.map