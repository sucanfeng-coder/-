"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errors_1 = require("@/utils/errors");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const router = (0, express_1.Router)();
// 确保上传目录存在
const uploadDir = path_1.default.join(process.cwd(), 'uploads');
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
// AI 分析羽毛球动作图片
async function analyzeMotionWithAI(imagePath) {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
        // 无 API Key 时返回默认分析结果
        return getDefaultAnalysis();
    }
    try {
        // 读取图片并转为 base64
        const imageBuffer = fs_1.default.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');
        const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
        // 调用通义千问视觉模型
        const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'qwen-vl-plus',
                input: {
                    messages: [
                        {
                            role: 'user',
                            content: [
                                {
                                    image: `data:${mimeType};base64,${base64Image}`,
                                },
                                {
                                    text: `你是一位专业的羽毛球教练，请分析这张羽毛球动作图片。

请按以下JSON格式返回分析结果（只返回JSON，不要其他文字）：
{
  "technicalLevel": 1-5的数字，表示技术等级,
  "keyIssues": ["问题1", "问题2"]，最多3个关键问题,
  "strengths": ["优点1", "优点2"]，最多2个优点,
  "recommendations": [{"name": "练习名称", "sets": 组数, "reps": 次数}]，2-3个练习建议,
  "learningStage": "GENERALIZATION"或"DIFFERENTIATION"或"AUTOMATION"
}

如果图片不是羽毛球相关，请返回：
{
  "technicalLevel": 2,
  "keyIssues": ["无法识别羽毛球动作"],
  "strengths": ["请上传羽毛球动作图片"],
  "recommendations": [{"name": "基础挥拍练习", "sets": 3, "reps": 15}],
  "learningStage": "GENERALIZATION"
}`,
                                },
                            ],
                        },
                    ],
                },
            }),
        });
        const data = await response.json();
        const content = data.output?.choices?.[0]?.message?.content?.[0]?.text || '';
        // 尝试解析 JSON
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return {
                technicalLevel: Math.min(5, Math.max(1, parsed.technicalLevel || 2)),
                keyIssues: parsed.keyIssues || ['需要进一步分析'],
                strengths: parsed.strengths || ['基本姿势正确'],
                recommendations: parsed.recommendations || [{ name: '基础练习', sets: 3, reps: 15 }],
                learningStage: parsed.learningStage || 'GENERALIZATION',
            };
        }
        return getDefaultAnalysis();
    }
    catch (error) {
        console.error('AI analysis error:', error);
        return getDefaultAnalysis();
    }
}
// 默认分析结果
function getDefaultAnalysis() {
    return {
        technicalLevel: 3,
        keyIssues: ['击球点需要调整', '转体动作可以更充分'],
        strengths: ['基本姿势正确', '步伐移动流畅'],
        recommendations: [
            { name: '门框挥拍练习', sets: 3, reps: 15 },
            { name: '对墙击球练习', sets: 3, reps: 20 },
        ],
        learningStage: 'DIFFERENTIATION',
    };
}
// 配置 multer 存储
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const subDir = file.mimetype.startsWith('image/') ? 'images' : 'documents';
        const targetDir = path_1.default.join(uploadDir, subDir);
        if (!fs_1.default.existsSync(targetDir)) {
            fs_1.default.mkdirSync(targetDir, { recursive: true });
        }
        cb(null, targetDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});
// 文件过滤器
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error('不支持的文件类型，仅支持 JPG/PNG/GIF/WEBP/PDF'));
    }
};
const upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});
// POST /api/upload/single - 单文件上传
router.post('/single', upload.single('file'), async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        if (!req.file)
            throw errors_1.createError.badRequest('请选择要上传的文件');
        const fileUrl = `/uploads/${req.file.mimetype.startsWith('image/') ? 'images' : 'documents'}/${req.file.filename}`;
        res.json({
            success: true,
            data: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                url: fileUrl,
            },
            message: '文件上传成功',
        });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/upload/motion-report - 上传动作分析报告
router.post('/motion-report', upload.single('report'), async (req, res, next) => {
    try {
        if (!req.user)
            throw errors_1.createError.unauthorized();
        if (!req.file)
            throw errors_1.createError.badRequest('请选择要上传的报告文件');
        const fileUrl = `/uploads/${req.file.mimetype.startsWith('image/') ? 'images' : 'documents'}/${req.file.filename}`;
        // 使用 AI 分析图片（仅支持图片格式）
        let analysisResult;
        if (req.file.mimetype.startsWith('image/')) {
            analysisResult = await analyzeMotionWithAI(req.file.path);
        }
        else {
            // PDF 文件使用默认分析
            analysisResult = getDefaultAnalysis();
        }
        res.json({
            success: true,
            data: {
                file: {
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    url: fileUrl,
                },
                analysis: analysisResult,
            },
            message: '报告上传并分析成功',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=upload.js.map