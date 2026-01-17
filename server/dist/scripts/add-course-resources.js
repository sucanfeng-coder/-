"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 补充课程资源数据脚本
 * 添加更多视频和题库数据
 *
 * 运行方式: npx tsx src/scripts/add-course-resources.ts
 */
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
async function addCourseResources() {
    console.log('🏸 开始补充课程资源数据...\n');
    // 获取教师ID
    const teacher = await prisma.user.findFirst({
        where: { role: 'TEACHER' }
    });
    if (!teacher) {
        console.error('❌ 未找到教师账户');
        return;
    }
    console.log('✅ 找到教师:', teacher.name);
    // 1. 添加视频资源
    console.log('\n📹 添加视频资源...');
    const videos = [
        // 基础技术视频
        {
            title: '羽毛球握拍技术详解',
            description: '详细讲解正手握拍和反手握拍的要领，包括握拍位置、力度控制等',
            category: '基础技术',
            technique: '握拍',
            difficulty: '初级',
            duration: 480,
            fileUrl: '/videos/grip-technique.mp4',
            filename: 'grip-technique.mp4',
            tags: JSON.stringify(['握拍', '基础', '入门']),
            uploadedBy: teacher.id
        },
        {
            title: '羽毛球基本站位与准备姿势',
            description: '学习正确的站位姿势，包括双脚距离、重心分配、持拍准备等',
            category: '基础技术',
            technique: '站位',
            difficulty: '初级',
            duration: 360,
            fileUrl: '/videos/basic-stance.mp4',
            filename: 'basic-stance.mp4',
            tags: JSON.stringify(['站位', '基础', '姿势']),
            uploadedBy: teacher.id
        },
        {
            title: '羽毛球步法基础训练',
            description: '包括前后场步法、米字步、并步、交叉步等基础步法练习',
            category: '基础技术',
            technique: '步法',
            difficulty: '初级',
            duration: 720,
            fileUrl: '/videos/footwork-basic.mp4',
            filename: 'footwork-basic.mp4',
            tags: JSON.stringify(['步法', '移动', '基础']),
            uploadedBy: teacher.id
        },
        // 正手技术视频
        {
            title: '正手高远球技术教学',
            description: '从准备动作到击球完成，详细分解正手高远球的每个环节',
            category: '基础技术',
            technique: '正手高远球',
            difficulty: '初级',
            duration: 600,
            fileUrl: '/videos/forehand-clear.mp4',
            filename: 'forehand-clear.mp4',
            tags: JSON.stringify(['正手', '高远球', '后场']),
            uploadedBy: teacher.id
        },
        {
            title: '正手高远球常见错误纠正',
            description: '分析正手高远球的常见错误动作，并提供纠正方法',
            category: '基础技术',
            technique: '正手高远球',
            difficulty: '中级',
            duration: 540,
            fileUrl: '/videos/forehand-clear-corrections.mp4',
            filename: 'forehand-clear-corrections.mp4',
            tags: JSON.stringify(['正手', '纠错', '提高']),
            uploadedBy: teacher.id
        },
        {
            title: '正手吊球技术详解',
            description: '学习正手吊球的技术要领，包括直线吊球和斜线吊球',
            category: '进阶技术',
            technique: '正手吊球',
            difficulty: '中级',
            duration: 480,
            fileUrl: '/videos/forehand-drop.mp4',
            filename: 'forehand-drop.mp4',
            tags: JSON.stringify(['正手', '吊球', '网前']),
            uploadedBy: teacher.id
        },
        // 反手技术视频
        {
            title: '反手高远球技术教学',
            description: '反手高远球的握拍转换、发力技巧和击球时机',
            category: '基础技术',
            technique: '反手高远球',
            difficulty: '中级',
            duration: 600,
            fileUrl: '/videos/backhand-clear.mp4',
            filename: 'backhand-clear.mp4',
            tags: JSON.stringify(['反手', '高远球', '后场']),
            uploadedBy: teacher.id
        },
        {
            title: '反手吊球与反手放网',
            description: '学习反手吊球和反手放网的技术动作和应用场景',
            category: '进阶技术',
            technique: '反手吊球',
            difficulty: '中级',
            duration: 540,
            fileUrl: '/videos/backhand-drop-net.mp4',
            filename: 'backhand-drop-net.mp4',
            tags: JSON.stringify(['反手', '吊球', '放网']),
            uploadedBy: teacher.id
        },
        // 发球技术视频
        {
            title: '正手发高远球技术',
            description: '正手发高远球的站位、挥拍轨迹和击球点控制',
            category: '基础技术',
            technique: '发球',
            difficulty: '初级',
            duration: 420,
            fileUrl: '/videos/serve-high.mp4',
            filename: 'serve-high.mp4',
            tags: JSON.stringify(['发球', '高远球', '单打']),
            uploadedBy: teacher.id
        },
        {
            title: '正手发小球技术',
            description: '正手发小球的技术要领，包括发网前球和发平快球',
            category: '基础技术',
            technique: '发球',
            difficulty: '中级',
            duration: 480,
            fileUrl: '/videos/serve-short.mp4',
            filename: 'serve-short.mp4',
            tags: JSON.stringify(['发球', '小球', '双打']),
            uploadedBy: teacher.id
        },
        {
            title: '反手发球技术详解',
            description: '反手发球的握拍、站位和发力技巧',
            category: '进阶技术',
            technique: '发球',
            difficulty: '中级',
            duration: 360,
            fileUrl: '/videos/serve-backhand.mp4',
            filename: 'serve-backhand.mp4',
            tags: JSON.stringify(['发球', '反手', '双打']),
            uploadedBy: teacher.id
        },
        // 杀球技术视频
        {
            title: '正手杀球技术教学',
            description: '正手杀球的起跳、挥拍和击球点控制技术',
            category: '进阶技术',
            technique: '杀球',
            difficulty: '中级',
            duration: 600,
            fileUrl: '/videos/smash-forehand.mp4',
            filename: 'smash-forehand.mp4',
            tags: JSON.stringify(['杀球', '进攻', '正手']),
            uploadedBy: teacher.id
        },
        {
            title: '跳杀技术与力量训练',
            description: '学习跳杀技术，包括起跳时机、空中姿势和落地保护',
            category: '进阶技术',
            technique: '杀球',
            difficulty: '高级',
            duration: 720,
            fileUrl: '/videos/jump-smash.mp4',
            filename: 'jump-smash.mp4',
            tags: JSON.stringify(['跳杀', '进攻', '力量']),
            uploadedBy: teacher.id
        },
        {
            title: '杀球后的连贯技术',
            description: '杀球后的回位、防守准备和连续进攻技术',
            category: '进阶技术',
            technique: '杀球',
            difficulty: '高级',
            duration: 540,
            fileUrl: '/videos/smash-follow-up.mp4',
            filename: 'smash-follow-up.mp4',
            tags: JSON.stringify(['杀球', '连贯', '战术']),
            uploadedBy: teacher.id
        },
        // 网前技术视频
        {
            title: '网前搓球技术',
            description: '学习正反手搓球的手腕控制和球路变化',
            category: '进阶技术',
            technique: '网前球',
            difficulty: '中级',
            duration: 480,
            fileUrl: '/videos/net-spin.mp4',
            filename: 'net-spin.mp4',
            tags: JSON.stringify(['网前', '搓球', '技巧']),
            uploadedBy: teacher.id
        },
        {
            title: '网前推球与扑球',
            description: '网前推球和扑球的技术要领和应用时机',
            category: '进阶技术',
            technique: '网前球',
            difficulty: '中级',
            duration: 420,
            fileUrl: '/videos/net-push-kill.mp4',
            filename: 'net-push-kill.mp4',
            tags: JSON.stringify(['网前', '推球', '扑球']),
            uploadedBy: teacher.id
        },
        {
            title: '网前勾对角技术',
            description: '学习网前勾对角的手腕技巧和球路控制',
            category: '进阶技术',
            technique: '网前球',
            difficulty: '高级',
            duration: 360,
            fileUrl: '/videos/net-cross.mp4',
            filename: 'net-cross.mp4',
            tags: JSON.stringify(['网前', '勾对角', '变化']),
            uploadedBy: teacher.id
        },
        // 防守技术视频
        {
            title: '接杀球技术',
            description: '接杀球的站位、反应和回球技术',
            category: '进阶技术',
            technique: '防守',
            difficulty: '中级',
            duration: 540,
            fileUrl: '/videos/defense-receive.mp4',
            filename: 'defense-receive.mp4',
            tags: JSON.stringify(['防守', '接杀', '反击']),
            uploadedBy: teacher.id
        },
        {
            title: '平抽快挡技术',
            description: '中场平抽快挡的技术要领和节奏控制',
            category: '进阶技术',
            technique: '平抽',
            difficulty: '中级',
            duration: 480,
            fileUrl: '/videos/flat-drive.mp4',
            filename: 'flat-drive.mp4',
            tags: JSON.stringify(['平抽', '快挡', '中场']),
            uploadedBy: teacher.id
        },
        // 战术讲解视频
        {
            title: '单打战术基础',
            description: '单打的基本战术思路，包括四方球、压后场等',
            category: '战术讲解',
            technique: '单打战术',
            difficulty: '中级',
            duration: 900,
            fileUrl: '/videos/singles-tactics.mp4',
            filename: 'singles-tactics.mp4',
            tags: JSON.stringify(['单打', '战术', '策略']),
            uploadedBy: teacher.id
        },
        {
            title: '双打战术与配合',
            description: '双打的站位、轮转和配合技巧',
            category: '战术讲解',
            technique: '双打战术',
            difficulty: '中级',
            duration: 960,
            fileUrl: '/videos/doubles-tactics.mp4',
            filename: 'doubles-tactics.mp4',
            tags: JSON.stringify(['双打', '配合', '战术']),
            uploadedBy: teacher.id
        },
        {
            title: '混双战术详解',
            description: '混合双打的特点、站位和进攻防守转换',
            category: '战术讲解',
            technique: '混双战术',
            difficulty: '高级',
            duration: 840,
            fileUrl: '/videos/mixed-doubles.mp4',
            filename: 'mixed-doubles.mp4',
            tags: JSON.stringify(['混双', '战术', '配合']),
            uploadedBy: teacher.id
        },
        // 比赛分析视频
        {
            title: '世界冠军技术分析 - 林丹',
            description: '分析林丹的技术特点和比赛策略',
            category: '比赛分析',
            technique: '综合技术',
            difficulty: '高级',
            duration: 1200,
            fileUrl: '/videos/analysis-lindan.mp4',
            filename: 'analysis-lindan.mp4',
            tags: JSON.stringify(['比赛', '分析', '林丹']),
            uploadedBy: teacher.id
        },
        {
            title: '世界冠军技术分析 - 谌龙',
            description: '分析谌龙的防守反击和技术运用',
            category: '比赛分析',
            technique: '综合技术',
            difficulty: '高级',
            duration: 1080,
            fileUrl: '/videos/analysis-chenlong.mp4',
            filename: 'analysis-chenlong.mp4',
            tags: JSON.stringify(['比赛', '分析', '谌龙']),
            uploadedBy: teacher.id
        },
        {
            title: '经典比赛回顾与战术分析',
            description: '回顾经典比赛，分析双方的战术运用和技术特点',
            category: '比赛分析',
            technique: '综合技术',
            difficulty: '高级',
            duration: 1500,
            fileUrl: '/videos/classic-match.mp4',
            filename: 'classic-match.mp4',
            tags: JSON.stringify(['比赛', '经典', '战术']),
            uploadedBy: teacher.id
        },
        // 体能训练视频
        {
            title: '羽毛球专项体能训练',
            description: '针对羽毛球运动的力量、速度、耐力训练方法',
            category: '基础技术',
            technique: '体能训练',
            difficulty: '初级',
            duration: 720,
            fileUrl: '/videos/fitness-training.mp4',
            filename: 'fitness-training.mp4',
            tags: JSON.stringify(['体能', '训练', '力量']),
            uploadedBy: teacher.id
        },
        {
            title: '羽毛球损伤预防与康复',
            description: '常见运动损伤的预防方法和康复训练',
            category: '基础技术',
            technique: '损伤预防',
            difficulty: '初级',
            duration: 600,
            fileUrl: '/videos/injury-prevention.mp4',
            filename: 'injury-prevention.mp4',
            tags: JSON.stringify(['损伤', '预防', '康复']),
            uploadedBy: teacher.id
        }
    ];
    let videoCount = 0;
    for (const video of videos) {
        try {
            await prisma.video.create({ data: video });
            videoCount++;
        }
        catch (error) {
            // 忽略重复数据
        }
    }
    console.log(`✅ 添加视频: ${videoCount} 个`);
    // 2. 添加题库数据
    console.log('\n📝 添加题库数据...');
    const questions = [
        // 基础知识题
        {
            technique: '基础知识',
            questionType: 'SINGLE_CHOICE',
            content: '羽毛球比赛中，单打场地的宽度是多少米？',
            options: JSON.stringify(['5.18米', '6.10米', '13.40米', '10.05米']),
            correctAnswer: 'A',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        {
            technique: '基础知识',
            questionType: 'SINGLE_CHOICE',
            content: '羽毛球比赛采用几局几胜制？',
            options: JSON.stringify(['三局两胜', '五局三胜', '两局一胜', '七局四胜']),
            correctAnswer: 'A',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        {
            technique: '基础知识',
            questionType: 'SINGLE_CHOICE',
            content: '羽毛球比赛每局先得多少分的一方获胜？',
            options: JSON.stringify(['15分', '21分', '25分', '30分']),
            correctAnswer: 'B',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        // 握拍技术题
        {
            technique: '握拍',
            questionType: 'SINGLE_CHOICE',
            content: '正手握拍时，虎口应该对准拍柄的哪个位置？',
            options: JSON.stringify(['宽面', '窄面', '斜面', '任意位置']),
            correctAnswer: 'A',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        {
            technique: '握拍',
            questionType: 'SINGLE_CHOICE',
            content: '反手握拍时，大拇指应该如何放置？',
            options: JSON.stringify(['顶在拍柄宽面', '顶在拍柄窄面', '握住拍柄', '放松自然']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 步法题
        {
            technique: '步法',
            questionType: 'SINGLE_CHOICE',
            content: '羽毛球步法中，启动步的作用是什么？',
            options: JSON.stringify(['快速移动', '调整重心', '准备击球', '保持平衡']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '步法',
            questionType: 'SINGLE_CHOICE',
            content: '上网步法的最后一步通常是？',
            options: JSON.stringify(['并步', '跨步', '交叉步', '垫步']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 正手高远球题
        {
            technique: '正手高远球',
            questionType: 'SINGLE_CHOICE',
            content: '正手高远球的击球点应该在身体的哪个位置？',
            options: JSON.stringify(['头顶前上方', '身体右侧', '身体后方', '腰部高度']),
            correctAnswer: 'A',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        {
            technique: '正手高远球',
            questionType: 'SINGLE_CHOICE',
            content: '正手高远球击球时，主要发力部位是？',
            options: JSON.stringify(['手腕', '大臂', '腰腹核心', '小臂']),
            correctAnswer: 'C',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '正手高远球',
            questionType: 'SINGLE_CHOICE',
            content: '正手高远球的挥拍轨迹应该是？',
            options: JSON.stringify(['直线向前', '由后向前上方', '由上向下', '水平挥动']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 反手高远球题
        {
            technique: '反手高远球',
            questionType: 'SINGLE_CHOICE',
            content: '反手高远球时，握拍应该如何转换？',
            options: JSON.stringify(['不需要转换', '大拇指顶住拍柄', '食指发力', '手腕内旋']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '反手高远球',
            questionType: 'SINGLE_CHOICE',
            content: '反手高远球的发力顺序是？',
            options: JSON.stringify(['手腕-小臂-大臂', '大臂-小臂-手腕', '腰-肩-臂-腕', '手腕直接发力']),
            correctAnswer: 'C',
            difficultyLevel: 3,
            createdBy: teacher.id
        },
        // 发球题
        {
            technique: '发球',
            questionType: 'SINGLE_CHOICE',
            content: '发球时，球拍击球瞬间应该在腰部以下多少厘米？',
            options: JSON.stringify(['10厘米', '15厘米', '20厘米', '没有限制']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '发球',
            questionType: 'SINGLE_CHOICE',
            content: '单打发球时，通常发什么球？',
            options: JSON.stringify(['高远球', '平快球', '网前小球', '都可以']),
            correctAnswer: 'A',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        {
            technique: '发球',
            questionType: 'SINGLE_CHOICE',
            content: '双打发球时，通常发什么球？',
            options: JSON.stringify(['高远球', '平快球', '网前小球', '都可以']),
            correctAnswer: 'C',
            difficultyLevel: 1,
            createdBy: teacher.id
        },
        // 杀球题
        {
            technique: '杀球',
            questionType: 'SINGLE_CHOICE',
            content: '杀球时，击球点应该在身体的哪个位置？',
            options: JSON.stringify(['头顶正上方', '头顶前上方', '身体侧面', '身体后方']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '杀球',
            questionType: 'SINGLE_CHOICE',
            content: '跳杀时，起跳的时机应该是？',
            options: JSON.stringify(['球到达最高点', '球开始下落', '球落到肩部', '球落到腰部']),
            correctAnswer: 'B',
            difficultyLevel: 3,
            createdBy: teacher.id
        },
        {
            technique: '杀球',
            questionType: 'SINGLE_CHOICE',
            content: '杀球后应该如何回位？',
            options: JSON.stringify(['原地不动', '快速回中场', '后退防守', '上网封网']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 网前球题
        {
            technique: '网前球',
            questionType: 'SINGLE_CHOICE',
            content: '网前搓球的主要发力部位是？',
            options: JSON.stringify(['手腕', '小臂', '大臂', '肩膀']),
            correctAnswer: 'A',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '网前球',
            questionType: 'SINGLE_CHOICE',
            content: '网前扑球时，击球点应该在？',
            options: JSON.stringify(['网带上方', '网带平行', '网带下方', '都可以']),
            correctAnswer: 'A',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 防守题
        {
            technique: '防守',
            questionType: 'SINGLE_CHOICE',
            content: '接杀球时，拍面应该如何控制？',
            options: JSON.stringify(['向上仰', '向下压', '平行', '根据来球调整']),
            correctAnswer: 'D',
            difficultyLevel: 3,
            createdBy: teacher.id
        },
        {
            technique: '防守',
            questionType: 'SINGLE_CHOICE',
            content: '平抽快挡时，击球点应该在？',
            options: JSON.stringify(['肩部高度', '胸部高度', '腰部高度', '膝盖高度']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        // 战术题
        {
            technique: '单打战术',
            questionType: 'SINGLE_CHOICE',
            content: '单打中"四方球"战术的目的是？',
            options: JSON.stringify(['消耗对手体力', '展示技术', '快速得分', '保持节奏']),
            correctAnswer: 'A',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '双打战术',
            questionType: 'SINGLE_CHOICE',
            content: '双打中，前后站位通常用于？',
            options: JSON.stringify(['进攻', '防守', '发球', '接发球']),
            correctAnswer: 'B',
            difficultyLevel: 2,
            createdBy: teacher.id
        },
        {
            technique: '双打战术',
            questionType: 'SINGLE_CHOICE',
            content: '双打中，左右站位通常用于？',
            options: JSON.stringify(['进攻', '防守', '发球', '接发球']),
            correctAnswer: 'A',
            difficultyLevel: 2,
            createdBy: teacher.id
        }
    ];
    let questionCount = 0;
    for (const question of questions) {
        try {
            await prisma.question.create({ data: question });
            questionCount++;
        }
        catch (error) {
            // 忽略重复数据
        }
    }
    console.log(`✅ 添加题目: ${questionCount} 个`);
    // 3. 统计当前资源数量
    console.log('\n📊 当前资源统计:');
    const totalVideos = await prisma.video.count();
    const totalQuestions = await prisma.question.count();
    const totalCourses = await prisma.course.count();
    const totalLessons = await prisma.lesson.count();
    console.log(`  - 课程: ${totalCourses} 个`);
    console.log(`  - 课时: ${totalLessons} 节`);
    console.log(`  - 视频: ${totalVideos} 个`);
    console.log(`  - 题目: ${totalQuestions} 道`);
    // 按分类统计视频
    const videosByCategory = await prisma.video.groupBy({
        by: ['category'],
        _count: { id: true }
    });
    console.log('\n  视频分类:');
    videosByCategory.forEach(v => {
        console.log(`    - ${v.category}: ${v._count.id} 个`);
    });
    // 按技术统计题目
    const questionsByTechnique = await prisma.question.groupBy({
        by: ['technique'],
        _count: { id: true }
    });
    console.log('\n  题目分类:');
    questionsByTechnique.forEach(q => {
        console.log(`    - ${q.technique}: ${q._count.id} 道`);
    });
    console.log('\n✅ 课程资源补充完成!');
}
addCourseResources()
    .catch(err => {
    console.error('❌ 脚本执行失败:', err);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=add-course-resources.js.map