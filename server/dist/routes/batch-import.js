"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 批量导入 API 路由
 * 提供教师批量导入学生成绩功能
 */
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const database_1 = require("../utils/database");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
// 所有批量导入路由都需要认证
router.use(auth_1.authMiddleware);
// 单条成绩记录验证
const scoreRecordSchema = zod_1.z.object({
    studentUsername: zod_1.z.string().min(1),
    skillId: zod_1.z.string().min(1),
    hitCount: zod_1.z.number().int().min(0),
    total: zod_1.z.number().int().min(1),
    week: zod_1.z.number().int().optional(),
    errorTag1: zod_1.z.string().optional(),
    errorTag2: zod_1.z.string().optional()
});
// 批量导入请求验证
const batchImportSchema = zod_1.z.object({
    records: zod_1.z.array(scoreRecordSchema).min(1).max(500)
});
// 技能名称映射
const skillNames = {
    'S01': '正手发长球',
    'S02': '反手发短球',
    'S03': '正手高远球',
    'S04': '网前搓球',
    'S05': '网前挑球',
    'S06': '后场吊球',
    'S07': '扣杀球',
    'S08': '接杀挡网',
    'S09': '平抽挡',
    'S10': '步法移动',
    'T01': '单打-拉吊突击',
    'T02': '双打-进攻前后站位',
    'T03': '双打-防守平行站位'
};
/**
 * 批量导入学生成绩
 * POST /api/batch-import/scores
 */
router.post('/scores', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user || user.role !== 'TEACHER') {
            return res.status(403).json({
                success: false,
                error: 'Only teachers can import scores'
            });
        }
        // 验证输入
        const validation = batchImportSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                error: 'Invalid input',
                details: validation.error.errors
            });
        }
        const { records } = validation.data;
        const results = {
            success: 0,
            failed: 0,
            errors: []
        };
        // 预先查询所有学生
        const usernames = [...new Set(records.map(r => r.studentUsername))];
        const students = await database_1.prisma.user.findMany({
            where: { username: { in: usernames }, role: 'STUDENT' },
            select: { id: true, username: true }
        });
        const studentMap = new Map(students.map(s => [s.username, s.id]));
        // 处理每条记录
        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            try {
                // 查找学生
                const studentId = studentMap.get(record.studentUsername);
                if (!studentId) {
                    results.failed++;
                    results.errors.push({ index: i, reason: `Student not found: ${record.studentUsername}` });
                    continue;
                }
                // 验证技能ID
                if (!skillNames[record.skillId]) {
                    results.failed++;
                    results.errors.push({ index: i, reason: `Invalid skill ID: ${record.skillId}` });
                    continue;
                }
                const score = (record.hitCount / record.total) * 100;
                // 保存练习尝试记录
                await database_1.prisma.practiceAttempt.create({
                    data: {
                        userId: studentId,
                        skillId: record.skillId,
                        hitCount: record.hitCount,
                        total: record.total,
                        score,
                        week: record.week,
                        errorTag1: record.errorTag1,
                        errorTag2: record.errorTag2
                    }
                });
                // 更新技能掌握度
                const existingMastery = await database_1.prisma.skillMastery.findUnique({
                    where: { userId_skillId: { userId: studentId, skillId: record.skillId } }
                });
                if (existingMastery) {
                    const newTotalHits = existingMastery.totalHits + record.hitCount;
                    const newTotalTrials = existingMastery.totalTrials + record.total;
                    const newMastery = newTotalTrials > 0 ? newTotalHits / newTotalTrials : 0;
                    await database_1.prisma.skillMastery.update({
                        where: { userId_skillId: { userId: studentId, skillId: record.skillId } },
                        data: {
                            mastery: newMastery,
                            attempts: existingMastery.attempts + 1,
                            totalHits: newTotalHits,
                            totalTrials: newTotalTrials,
                            lastScore: score,
                            lastPracticeAt: new Date()
                        }
                    });
                }
                else {
                    await database_1.prisma.skillMastery.create({
                        data: {
                            userId: studentId,
                            skillId: record.skillId,
                            skillName: skillNames[record.skillId],
                            mastery: record.hitCount / record.total,
                            attempts: 1,
                            totalHits: record.hitCount,
                            totalTrials: record.total,
                            lastScore: score,
                            lastPracticeAt: new Date()
                        }
                    });
                }
                results.success++;
            }
            catch (error) {
                results.failed++;
                results.errors.push({ index: i, reason: error.message || 'Unknown error' });
            }
        }
        res.json({
            success: true,
            data: results
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * 获取导入模板
 * GET /api/batch-import/template
 */
router.get('/template', async (req, res) => {
    const template = {
        description: '批量导入成绩模板',
        fields: {
            studentUsername: '学生用户名 (必填)',
            skillId: '技能ID (必填, 如 S01, S02)',
            hitCount: '命中数 (必填, 整数)',
            total: '总数 (必填, 整数)',
            week: '周次 (可选, 整数)',
            errorTag1: '错误标签1 (可选)',
            errorTag2: '错误标签2 (可选)'
        },
        skillIds: Object.entries(skillNames).map(([id, name]) => ({ id, name })),
        example: {
            records: [
                { studentUsername: 'student1', skillId: 'S01', hitCount: 8, total: 10, week: 1 },
                { studentUsername: 'student2', skillId: 'S03', hitCount: 6, total: 10, week: 1, errorTag1: '击球点靠后' }
            ]
        }
    };
    res.json({ success: true, data: template });
});
exports.default = router;
//# sourceMappingURL=batch-import.js.map