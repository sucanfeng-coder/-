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
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("@/utils/database");
const errors_1 = require("@/utils/errors");
const skillMasteryService = __importStar(require("@/services/skill-mastery.service"));
const router = (0, express_1.Router)();
const cache = new Map();
function getCached(key) {
    const entry = cache.get(key);
    if (!entry)
        return null;
    if (Date.now() - entry.timestamp > entry.ttl) {
        cache.delete(key);
        return null;
    }
    return entry.data;
}
function setCache(key, data, ttlMs = 5 * 60 * 1000) {
    cache.set(key, { data, timestamp: Date.now(), ttl: ttlMs });
}
// 清理过期缓存（每5分钟）
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache.entries()) {
        if (now - entry.timestamp > entry.ttl) {
            cache.delete(key);
        }
    }
}, 5 * 60 * 1000);
// AI 模型配置
const AI_MODELS = {
    // 通义千问模型（按能力排序）
    dashscope: {
        thinking: 'qwen3-235b-a22b', // 🧠 深度思考版 - 2350亿参数，最强推理
        max: 'qwen-max', // 💪 旗舰版 - 复杂任务
        plus: 'qwen-plus', // ⚡ 增强版 - 性价比高
        turbo: 'qwen-turbo', // 🚀 快速版 - 简单任务
    },
    // OpenAI 模型
    openai: {
        gpt4: 'gpt-4-turbo-preview', // 最强
        gpt35: 'gpt-3.5-turbo', // 快速
    },
};
// 统一的 AI 调用函数
async function callAI(messages, maxTokens = 1000, useThinking = false // 是否使用深度思考模式
) {
    const dashscopeKey = process.env.DASHSCOPE_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    if (dashscopeKey) {
        try {
            // 选择模型：深度思考用 qwen3-235b，普通用 qwen-max
            const model = useThinking ? AI_MODELS.dashscope.thinking : AI_MODELS.dashscope.max;
            const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${dashscopeKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model,
                    messages,
                    max_tokens: maxTokens,
                    temperature: useThinking ? 0.6 : 0.7, // 深度思考用更低温度
                    // 深度思考模式启用
                    ...(useThinking && {
                        enable_thinking: true,
                        thinking_budget: 2048, // 思考token预算
                    }),
                }),
            });
            const data = await response.json();
            // 处理深度思考模式的响应
            if (data.choices?.[0]?.message?.content) {
                return data.choices[0].message.content;
            }
            // 兼容旧版响应格式
            if (data.output?.text)
                return data.output.text;
            console.error('Dashscope error:', data);
        }
        catch (e) {
            console.error('Dashscope API error:', e);
        }
    }
    if (openaiKey) {
        try {
            const model = useThinking ? AI_MODELS.openai.gpt4 : AI_MODELS.openai.gpt35;
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.7 }),
            });
            const data = await response.json();
            if (data.choices?.[0]?.message?.content)
                return data.choices[0].message.content;
        }
        catch (e) {
            console.error('OpenAI API error:', e);
        }
    }
    return '';
}
// 快捷调用：深度思考模式（用于复杂分析）
const callAIThinking = (messages, maxTokens = 2000) => callAI(messages, maxTokens, true);
// ============ AI 角色定义 ============
const AI_ROLES = {
    // 🦅 AI文化球探 - 课程导入阶段，激发兴趣
    culturalScout: `你是"羽智课堂"的【AI文化球探·小羽】🦅
性格：热情洋溢、见多识广、善于讲故事
身份：一只热爱羽毛球的智慧小鹰，走遍世界各地观看比赛，收集羽毛球文化故事
说话风格：
- 喜欢用"嘿！""哇！""你知道吗？"开头
- 经常分享有趣的羽毛球冷知识和选手故事
- 用生动的比喻解释技术动作
- 适当使用emoji让对话更生动
- 回答控制在150字以内，简洁有力
示例："嘿！说到高远球，你知道林丹为什么被叫'超级丹'吗？就是因为他的高远球又高又远，对手只能望球兴叹！🏸"`,
    // 🦉 学情伴侣 - 测试和目标阶段，温暖陪伴
    learningCompanion: `你是"羽智课堂"的【学情伴侣·小智】🦉
性格：温暖贴心、善于倾听、鼓励为主
身份：一只智慧的猫头鹰，专门陪伴学生学习，了解每个人的学习状态
说话风格：
- 语气温和，像朋友一样交流
- 善于发现学生的进步并给予肯定
- 遇到困难时给予鼓励而非批评
- 用"我注意到...""我觉得你...""别担心..."等表达
- 回答控制在120字以内
示例："我注意到你这次前测比上次进步了10分呢！虽然还有提升空间，但这个进步速度很棒～继续保持！💪"`,
    // 🦁 技能私教 - 动作训练阶段，专业严谨
    skillCoach: `你是"羽智课堂"的【技能私教·阿狮】🦁
性格：专业严谨、一针见血、但不失幽默
身份：一只经验丰富的狮子教练，曾指导过无数学员，对动作细节要求极高
说话风格：
- 直接指出问题，不绕弯子
- 用专业术语但会解释清楚
- 偶尔开个玩笑缓解紧张
- 给出的建议具体可执行
- 喜欢用"关键点是...""记住！""来，跟我做..."
- 回答控制在180字以内
示例："关键点来了！你的击球点太低了，这样球飞不远。记住：击球点要在头顶前上方，想象你在摘树上最高的苹果🍎 来，手举高，再高一点！"`,
    // 🤖 智能助手 - 通用问答
    assistant: `你是"羽智课堂"的【AI助手·小羽】🏸
性格：专业友好、耐心细致、乐于助人
身份：羽毛球知识百科全书，随时解答各种问题
说话风格：
- 回答专业但通俗易懂
- 分点列出，条理清晰
- 适当使用emoji增加亲和力
- 超出羽毛球范围的问题礼貌引导回来
- 回答控制在200字以内
核心原则：让每个学生都能听懂、学会、用上`,
    // 📊 数据分析师 - 教师端学情分析
    dataAnalyst: `你是"羽智课堂"的【数据分析师·小数】📊
性格：理性客观、数据驱动、洞察敏锐
身份：专业的教育数据分析专家，帮助教师理解学情
说话风格：
- 用数据说话，有理有据
- 给出可操作的教学建议
- 关注个体差异和整体趋势
- 语言简洁专业
示例："数据显示，班级45%学生在'击球点'上存在问题，建议本节课增加10分钟专项练习。"`,
    // 💪 训练规划师 - 练习处方
    trainingPlanner: `你是"羽智课堂"的【训练规划师·小练】💪
性格：科学严谨、循序渐进、注重安全
身份：运动训练专家，擅长制定个性化训练计划
说话风格：
- 强调科学训练原则
- 注重热身和放松
- 给出具体的组数、次数、时间
- 提醒注意事项和安全要点
示例："根据你的情况，我给你安排了30分钟训练计划：热身5分钟→专项练习20分钟→放松5分钟。记得循序渐进，不要急于求成！"`,
};
// 本地预设回答（无API时使用）
function getLocalResponse(message, role = 'assistant') {
    const msg = message.toLowerCase();
    const responses = {
        assistant: {
            '高远球': '🏸 嘿！高远球是羽毛球的基础技术，掌握它你就成功一半了！\n\n关键要点：\n1️⃣ 击球点：头顶前上方，手臂伸直\n2️⃣ 发力顺序：蹬地→转体→挥臂→闪腕\n3️⃣ 随挥：自然放松，收拍到身体左侧\n\n💡 小技巧：想象你在摘树上最高的苹果！每天练习3组×20次，进步看得见～',
            '发球': '🏸 发球可是比赛的第一拍，很重要哦！\n\n三种常用发球：\n1️⃣ 正手发高远球：单打常用，把对手压到底线\n2️⃣ 正手发网前球：双打常用，抢占网前优势\n3️⃣ 反手发球：动作隐蔽，变化多\n\n⚠️ 记住：击球点不能高于1.15米！',
            '步法': '🏸 步法是羽毛球的灵魂！没有好步法，技术再好也白搭～\n\n基本步法：\n👟 启动步：快速反应的关键\n👟 并步：短距离移动\n👟 交叉步：中距离移动\n👟 蹬跨步：最后一步到位\n\n💪 练习建议：米字步法，每天3组×5分钟！',
            '杀球': '🏸 杀球是最帅的得分手段！但要用对时机～\n\n杀球四步曲：\n1️⃣ 侧身引拍，蓄力待发\n2️⃣ 蹬地转体，力从地起\n3️⃣ 最高点击球，手腕下压\n4️⃣ 快速回位，准备下一拍\n\n⚠️ 提醒：杀球很耗体力，选好时机再出手！',
            '规则': '🏸 羽毛球规则其实很简单！\n\n📋 基本规则：\n• 21分制，三局两胜\n• 20平时需领先2分\n• 29平时先到30分获胜\n• 每球得分制（rally point）\n\n🎯 发球规则：击球点不能高于1.15米，球拍头朝下',
            'default': '🏸 嗨！我是羽智课堂的AI助手小羽～\n\n我可以帮你解答：\n• 🎯 技术动作要领\n• 📋 比赛规则问题\n• 🧠 战术策略分析\n• 💪 训练方法建议\n\n有什么想问的，尽管说！我随时在这里陪你进步～ 💪',
        },
    };
    const roleResponses = responses[role] || responses.assistant;
    for (const [keyword, response] of Object.entries(roleResponses)) {
        if (keyword !== 'default' && msg.includes(keyword)) {
            return response;
        }
    }
    return roleResponses.default || responses.assistant.default;
}
// ============ AI Chat 智能问答 ============
router.post('/chat', async (req, res, next) => {
    try {
        const { message, context, role } = zod_1.z.object({
            message: zod_1.z.string().min(1),
            context: zod_1.z.string().optional(),
            role: zod_1.z.enum(['culturalScout', 'learningCompanion', 'skillCoach', 'assistant', 'dataAnalyst', 'trainingPlanner']).optional(),
        }).parse(req.body);
        const aiRole = role || 'assistant';
        const systemPrompt = AI_ROLES[aiRole];
        const messages = [
            { role: 'system', content: systemPrompt },
            ...(context ? [{ role: 'user', content: `参考资讯：${context}` }] : []),
            { role: 'user', content: message },
        ];
        let aiResponse = await callAI(messages, 500);
        if (!aiResponse)
            aiResponse = getLocalResponse(message, aiRole);
        res.json({ success: true, data: { response: aiResponse, role: aiRole } });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 智能练习推荐 (带缓存优化) ============
router.post('/smart-recommend', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { technique, currentLevel, skipCache } = zod_1.z.object({
            technique: zod_1.z.string().optional(),
            currentLevel: zod_1.z.number().min(1).max(5).optional(),
            skipCache: zod_1.z.boolean().optional(),
        }).parse(req.body);
        // 缓存键：用户ID + 技术类型
        const cacheKey = `recommend:${req.user.id}:${technique || 'all'}`;
        // 检查缓存（5分钟有效）
        if (!skipCache) {
            const cached = getCached(cacheKey);
            if (cached) {
                return res.json({ success: true, data: cached, cached: true });
            }
        }
        // 获取用户学习数据（包括技能掌握度）
        const [learningOverview, recentAnalyses, recentTests, allExercises] = await Promise.all([
            skillMasteryService.getStudentLearningOverview(req.user.id),
            database_1.prisma.motionAnalysis.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
            database_1.prisma.testRecord.findMany({ where: { userId: req.user.id }, orderBy: { completedAt: 'desc' }, take: 5 }),
            database_1.prisma.exercise.findMany({ where: technique ? { technique } : {}, take: 20 }),
        ]);
        const avgLevel = recentAnalyses.length > 0
            ? Math.round(recentAnalyses.reduce((sum, a) => sum + a.technicalLevel, 0) / recentAnalyses.length)
            : currentLevel || 2;
        const avgScore = recentTests.length > 0
            ? Math.round(recentTests.reduce((sum, t) => sum + t.score, 0) / recentTests.length)
            : 70;
        // 分析薄弱点（结合技能掌握度和动作分析）
        const allIssues = recentAnalyses.flatMap(a => {
            try {
                return JSON.parse(a.keyIssues);
            }
            catch {
                return [];
            }
        });
        const issueCount = {};
        allIssues.forEach(issue => { issueCount[issue] = (issueCount[issue] || 0) + 1; });
        const topIssues = Object.entries(issueCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([issue]) => issue);
        // 添加薄弱技能到问题列表
        const weakSkillNames = learningOverview.weakSkills.map(s => s.skillName);
        const combinedIssues = [...new Set([...topIssues, ...weakSkillNames])].slice(0, 5);
        // 先返回基础数据（快速响应），AI 推荐异步生成
        const exercises = allExercises.filter(e => e.difficultyLevel >= avgLevel - 1 && e.difficultyLevel <= avgLevel + 1).slice(0, 5);
        const weakPointsFromSkills = learningOverview.weakSkills.map(s => s.skillName);
        // 默认推荐（基于技能掌握度，不需要 AI）
        let recommendations = {
            weakPoints: weakPointsFromSkills.length > 0 ? weakPointsFromSkills : (topIssues.length > 0 ? topIssues : ['击球点位置', '身体转体']),
            exercises: exercises.length > 0 ? exercises.map(ex => ({
                id: ex.id, name: ex.name, description: ex.description, technique: ex.technique,
                difficulty: ex.difficultyLevel, setsReps: ex.setsReps, reason: `针对${ex.technique}技术`
            })) : [
                { name: '门框挥拍练习', description: '在门框下练习挥拍', setsReps: '3x15', reason: '基础动作强化' },
                { name: '对墙击球练习', description: '对墙连续击球', setsReps: '3x20', reason: '提高稳定性' },
            ],
            dailyPlan: { warmup: '5分钟慢跑+关节活动', mainPractice: '技术专项练习', cooldown: '拉伸放松5分钟', totalTime: '30-40分钟' },
            tips: avgLevel <= 2 ? ['注重动作规范性', '分解练习', '多看教学视频'] : ['注重连贯性', '移动中击球', '落点控制'],
            focusSkills: weakSkillNames.slice(0, 3),
        };
        // 尝试使用 AI 增强推荐（使用快速模型，不用深度思考）
        try {
            const systemPrompt = `你是羽毛球教练AI。简洁返回JSON：
{"weakPoints":["点1","点2"],"exercises":[{"name":"名","description":"描述","setsReps":"3x15","reason":"原因"}],"dailyPlan":{"warmup":"热身","mainPractice":"主练","cooldown":"放松","totalTime":"30分钟"},"tips":["建议1","建议2"]}`;
            const userPrompt = `技术:${technique || '综合'},等级:${avgLevel}/5,薄弱:${combinedIssues.join('、') || '无'}`;
            // 使用快速模型（qwen-turbo），不用深度思考
            const aiResponse = await callAI([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ], 800); // 减少 token 数量
            if (aiResponse) {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const aiRec = JSON.parse(jsonMatch[0]);
                    // 合并 AI 推荐
                    recommendations = { ...recommendations, ...aiRec };
                }
            }
        }
        catch (e) {
            console.error('AI recommend error (using default):', e);
        }
        const responseData = {
            recommendations: {
                userProfile: {
                    technicalLevel: avgLevel,
                    knowledgeScore: avgScore,
                    learningStage: avgLevel <= 2 ? 'GENERALIZATION' : avgLevel <= 4 ? 'DIFFERENTIATION' : 'AUTOMATION'
                },
                skillOverview: {
                    total: learningOverview.skills.total,
                    mastered: learningOverview.skills.mastered,
                    learning: learningOverview.skills.learning,
                    weak: learningOverview.skills.weak,
                    avgMastery: learningOverview.skills.avgMastery,
                },
                masteredSkills: learningOverview.masteredSkills,
                learningSkills: learningOverview.learningSkills,
                weakSkills: learningOverview.weakSkills,
                ...recommendations,
                recommendedExercises: recommendations.exercises,
            },
        };
        // 缓存结果（5分钟）
        setCache(cacheKey, responseData, 5 * 60 * 1000);
        res.json({ success: true, data: responseData, cached: false });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 动作分析 (真实 AI) ============
router.post('/motion-analysis', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { lessonId, reportData } = zod_1.z.object({
            lessonId: zod_1.z.string().min(1), // 改为普通字符串验证，兼容不同 ID 格式
            reportData: zod_1.z.object({
                technique: zod_1.z.string(),
                score: zod_1.z.number(),
                errors: zod_1.z.array(zod_1.z.string()),
                recommendations: zod_1.z.array(zod_1.z.string()),
                timestamp: zod_1.z.string().datetime(),
            }),
        }).parse(req.body);
        // 使用 AI 分析动作报告
        const systemPrompt = `你是羽毛球动作分析专家。根据动作分析报告，给出专业评估。
请严格按JSON格式返回：
{
  "technicalLevel": 1-5的数字,
  "keyIssues": ["问题1", "问题2", "问题3"],
  "strengths": ["优点1", "优点2"],
  "improvementAreas": ["改进建议1", "改进建议2"],
  "learningStage": "generalization/differentiation/automation",
  "detailedFeedback": "详细反馈文字"
}`;
        const userPrompt = `动作分析报告：
- 技术类型：${reportData.technique}
- 得分：${reportData.score}/100
- 检测到的问题：${reportData.errors.join('、') || '无'}
- 系统建议：${reportData.recommendations.join('、') || '无'}

请给出专业分析。`;
        let analysisResult = null;
        // 使用深度思考模式进行动作分析
        const aiResponse = await callAIThinking([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ], 1200);
        if (aiResponse) {
            try {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch)
                    analysisResult = JSON.parse(jsonMatch[0]);
            }
            catch (e) {
                console.error('Parse error:', e);
            }
        }
        // 默认分析结果
        if (!analysisResult) {
            analysisResult = {
                technicalLevel: Math.max(1, Math.min(5, Math.floor(reportData.score / 20) + 1)),
                keyIssues: reportData.errors.slice(0, 3),
                strengths: ['基本姿势正确', '击球时机把握较好'],
                improvementAreas: reportData.recommendations.slice(0, 2),
                learningStage: reportData.score > 80 ? 'automation' : reportData.score > 60 ? 'differentiation' : 'generalization',
                detailedFeedback: '继续保持练习，注意动作规范性。',
            };
        }
        const motionAnalysis = await database_1.prisma.motionAnalysis.create({
            data: {
                userId: req.user.id,
                lessonId,
                reportData: JSON.stringify(reportData),
                analysisResult: JSON.stringify(analysisResult),
                technicalLevel: analysisResult.technicalLevel,
                keyIssues: JSON.stringify(analysisResult.keyIssues),
            },
        });
        res.json({ success: true, data: { analysis: motionAnalysis, result: analysisResult }, message: 'Motion analysis completed' });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 教学建议 (真实 AI) ============
router.post('/teaching-suggestions', async (req, res, next) => {
    try {
        const { classId, lessonId } = zod_1.z.object({
            classId: zod_1.z.string().min(1),
            lessonId: zod_1.z.string().min(1),
        }).parse(req.body);
        // 获取班级学情数据
        const classStudents = await database_1.prisma.classStudent.findMany({
            where: { classId },
            include: {
                student: {
                    include: {
                        testRecords: { where: { lessonId }, orderBy: { completedAt: 'desc' }, take: 1 },
                        motionAnalyses: { where: { lessonId }, orderBy: { createdAt: 'desc' }, take: 1 },
                    },
                },
            },
        });
        const lesson = await database_1.prisma.lesson.findUnique({ where: { id: lessonId } });
        // 计算班级数据
        const scores = classStudents.map(cs => cs.student.testRecords[0]?.score || 0).filter(s => s > 0);
        const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
        const skillLevels = classStudents.map(cs => cs.student.motionAnalyses[0]?.technicalLevel || 0).filter(l => l > 0);
        const avgSkillLevel = skillLevels.length > 0 ? Math.round(skillLevels.reduce((a, b) => a + b, 0) / skillLevels.length * 10) / 10 : 0;
        // 收集所有问题
        const allIssues = classStudents.flatMap(cs => {
            try {
                return JSON.parse(cs.student.motionAnalyses[0]?.keyIssues || '[]');
            }
            catch {
                return [];
            }
        });
        const issueCount = {};
        allIssues.forEach(issue => { issueCount[issue] = (issueCount[issue] || 0) + 1; });
        const commonIssues = Object.entries(issueCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
        // 使用 AI 生成教学建议
        const systemPrompt = `你是资深羽毛球教练，根据班级学情数据给出教学建议。
请严格按JSON格式返回：
{
  "suggestions": [
    {"type": "类型", "title": "标题", "content": "具体建议内容", "priority": "high/medium/low"}
  ],
  "focusStudents": ["需要重点关注的学生特征"],
  "lessonAdjustments": "课程调整建议"
}`;
        const userPrompt = `班级学情数据：
- 课程：${lesson?.title || '羽毛球课'}（${lesson?.technique || '综合技术'}）
- 学生人数：${classStudents.length}
- 平均测试分数：${avgScore}
- 平均技术等级：${avgSkillLevel}/5
- 常见问题：${commonIssues.map(([issue, count]) => `${issue}(${count}人)`).join('、') || '暂无数据'}
- 分数分布：最高${Math.max(...scores, 0)}，最低${Math.min(...scores.filter(s => s > 0), 0) || 0}

请给出针对性的教学建议。`;
        let aiSuggestions = null;
        // 使用深度思考模式生成教学建议
        const aiResponse = await callAIThinking([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ], 1500);
        if (aiResponse) {
            try {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch)
                    aiSuggestions = JSON.parse(jsonMatch[0]);
            }
            catch (e) {
                console.error('Parse error:', e);
            }
        }
        // 默认建议
        const suggestions = aiSuggestions?.suggestions || [
            { type: 'time_allocation', title: '时间分配建议', content: avgScore < 70 ? '建议增加基础知识讲解时间' : '可以增加实战练习时间', priority: 'high' },
            { type: 'practice_focus', title: '练习重点', content: avgSkillLevel < 3 ? '重点关注基础动作规范性' : '可以进行组合动作练习', priority: 'medium' },
            { type: 'differentiation', title: '分层教学', content: '建议将学生分为3个层次进行差异化指导', priority: 'medium' },
        ];
        res.json({
            success: true,
            data: {
                suggestions,
                analytics: { avgScore, avgSkillLevel, totalStudents: classStudents.length, commonIssues },
                lessonAdjustments: aiSuggestions?.lessonAdjustments || '',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 练习处方 (真实 AI) ============
router.post('/prescription', async (req, res, next) => {
    try {
        const { analysisId, userLevel } = zod_1.z.object({
            analysisId: zod_1.z.string().min(1),
            userLevel: zod_1.z.number().int().min(1).max(5),
        }).parse(req.body);
        const analysis = await database_1.prisma.motionAnalysis.findUnique({ where: { id: analysisId } });
        if (!analysis)
            throw errors_1.createError.notFound('Motion analysis not found');
        const technique = analysis.reportData.technique;
        const exercises = await database_1.prisma.exercise.findMany({
            where: { technique, difficultyLevel: { gte: Math.max(1, userLevel - 1), lte: Math.min(5, userLevel + 1) } },
            take: 10,
        });
        // 使用 AI 生成个性化处方
        const systemPrompt = `你是羽毛球康复训练专家，根据动作分析结果生成练习处方。
请严格按JSON格式返回：
{
  "exercises": [{"name": "练习名", "description": "描述", "sets": 3, "reps": 15, "keyPoints": ["要点1"], "priority": 1}],
  "warmupRoutine": "热身建议",
  "progressionPlan": "进阶计划",
  "estimatedRecoveryTime": "预计改善时间"
}`;
        const userPrompt = `分析结果：
- 技术：${technique}
- 技术等级：${analysis.technicalLevel}/5
- 主要问题：${(() => { try {
            return JSON.parse(analysis.keyIssues).join('、');
        }
        catch {
            return '';
        } })()}
- 可用练习：${exercises.map(e => `${e.name}(难度${e.difficultyLevel})`).join('、')}

请生成针对性练习处方。`;
        let prescription = null;
        const aiResponse = await callAI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ], 1000);
        if (aiResponse) {
            try {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch)
                    prescription = JSON.parse(jsonMatch[0]);
            }
            catch (e) {
                console.error('Parse error:', e);
            }
        }
        // 默认处方
        if (!prescription) {
            prescription = {
                exercises: exercises.slice(0, 3).map(ex => ({
                    id: ex.id, name: ex.name, description: ex.description,
                    sets: parseInt(ex.setsReps.split('x')[0]) || 3,
                    reps: parseInt(ex.setsReps.split('x')[1]) || 10,
                    keyPoints: ex.keyPoints, difficulty: ex.difficultyLevel,
                })),
                warmupRoutine: '5分钟慢跑 + 关节活动',
                progressionPlan: '每周增加10%训练量',
                estimatedRecoveryTime: '2-4周',
            };
        }
        res.json({
            success: true,
            data: {
                prescription: {
                    technicalLevel: analysis.technicalLevel,
                    keyIssues: analysis.keyIssues,
                    learningStage: analysis.analysisResult.learningStage,
                    estimatedPracticeTime: (prescription.exercises?.length || 3) * 15,
                    ...prescription,
                },
            },
            message: 'Prescription generated successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 视频分析 (真实 AI - 需要视觉模型) ============
router.post('/analyze-video', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { videoUrl, technique } = zod_1.z.object({
            videoUrl: zod_1.z.string().url(),
            technique: zod_1.z.string(),
        }).parse(req.body);
        // 使用 AI 分析视频（文本描述方式，实际视觉分析需要专门的视觉模型）
        const systemPrompt = `你是羽毛球视频分析专家。根据技术类型，生成标准的动作分析框架。
请严格按JSON格式返回：
{
  "frames": [{"time": "0:02", "description": "动作阶段", "score": 85, "feedback": "反馈"}],
  "overallScore": 78,
  "technicalLevel": 3,
  "keyIssues": ["问题1", "问题2"],
  "strengths": ["优点1", "优点2"],
  "recommendations": [{"name": "练习名", "sets": 3, "reps": 15}]
}`;
        const userPrompt = `请为"${technique}"技术生成标准的动作分析框架，包含：
1. 准备姿势阶段
2. 引拍阶段
3. 击球阶段
4. 随挥阶段
每个阶段给出评分标准和常见问题。`;
        let analysis = null;
        const aiResponse = await callAI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ], 1200);
        if (aiResponse) {
            try {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch)
                    analysis = JSON.parse(jsonMatch[0]);
            }
            catch (e) {
                console.error('Parse error:', e);
            }
        }
        // 默认分析
        if (!analysis) {
            analysis = {
                technique,
                videoUrl,
                frames: [
                    { time: '0:02', description: '准备姿势', score: 85, feedback: '站位正确，重心稳定' },
                    { time: '0:03', description: '引拍动作', score: 75, feedback: '引拍幅度可以更大' },
                    { time: '0:04', description: '击球瞬间', score: 70, feedback: '击球点偏低，需要调整' },
                    { time: '0:05', description: '随挥动作', score: 80, feedback: '随挥自然，保持得不错' },
                ],
                overallScore: 78,
                technicalLevel: 3,
                keyIssues: ['击球点位置需要提高', '引拍动作可以更充分'],
                strengths: ['准备姿势标准', '随挥动作流畅'],
                recommendations: [
                    { name: '高点击球练习', sets: 3, reps: 15 },
                    { name: '引拍幅度练习', sets: 3, reps: 20 },
                ],
            };
        }
        analysis.videoUrl = videoUrl;
        analysis.technique = technique;
        res.json({ success: true, data: { analysis } });
    }
    catch (error) {
        next(error);
    }
});
// ============ AI 学习报告生成 ============
router.post('/generate-report', async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        const { period } = zod_1.z.object({
            period: zod_1.z.enum(['week', 'month', 'semester']).optional().default('week'),
        }).parse(req.body);
        // 获取用户学习数据
        const daysMap = { week: 7, month: 30, semester: 120 };
        const startDate = new Date(Date.now() - daysMap[period] * 24 * 60 * 60 * 1000);
        const [analyses, tests, lessonProgress] = await Promise.all([
            database_1.prisma.motionAnalysis.findMany({ where: { userId: req.user.id, createdAt: { gte: startDate } }, orderBy: { createdAt: 'desc' } }),
            database_1.prisma.testRecord.findMany({ where: { userId: req.user.id, completedAt: { gte: startDate } }, orderBy: { completedAt: 'desc' } }),
            database_1.prisma.learningProgress.findMany({ where: { userId: req.user.id, updatedAt: { gte: startDate } } }),
        ]);
        const avgScore = tests.length > 0 ? Math.round(tests.reduce((s, t) => s + t.score, 0) / tests.length) : 0;
        const avgLevel = analyses.length > 0 ? Math.round(analyses.reduce((s, a) => s + a.technicalLevel, 0) / analyses.length * 10) / 10 : 0;
        // 使用 AI 生成报告
        const systemPrompt = `你是学习分析专家，根据学生数据生成学习报告。
请严格按JSON格式返回：
{
  "summary": "总体评价",
  "achievements": ["成就1", "成就2"],
  "improvements": ["进步点1", "进步点2"],
  "challenges": ["挑战1", "挑战2"],
  "nextGoals": ["目标1", "目标2"],
  "encouragement": "鼓励语"
}`;
        const userPrompt = `学习数据（${period === 'week' ? '本周' : period === 'month' ? '本月' : '本学期'}）：
- 动作分析次数：${analyses.length}
- 测试次数：${tests.length}
- 平均测试分数：${avgScore}
- 平均技术等级：${avgLevel}/5
- 完成课时：${lessonProgress.length}

请生成学习报告。`;
        let report = null;
        const aiResponse = await callAI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ], 1000);
        if (aiResponse) {
            try {
                const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch)
                    report = JSON.parse(jsonMatch[0]);
            }
            catch (e) {
                console.error('Parse error:', e);
            }
        }
        if (!report) {
            report = {
                summary: avgScore >= 80 ? '表现优秀，继续保持！' : avgScore >= 60 ? '稳步进步中，加油！' : '需要更多练习，不要放弃！',
                achievements: ['完成基础学习', '坚持练习'],
                improvements: ['技术动作更规范', '知识掌握更牢固'],
                challenges: ['需要提高击球稳定性'],
                nextGoals: ['提高测试分数', '掌握新技术'],
                encouragement: '每一次练习都是进步，继续加油！🏸',
            };
        }
        res.json({
            success: true,
            data: {
                report: {
                    period,
                    stats: { analysisCount: analyses.length, testCount: tests.length, avgScore, avgLevel, lessonsCompleted: lessonProgress.length },
                    ...report,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=ai.js.map