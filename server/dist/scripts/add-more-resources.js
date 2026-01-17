"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 大量补充课程资源数据脚本
 * 添加更多视频、题库、练习等数据
 *
 * 运行方式: npx tsx src/scripts/add-more-resources.ts
 */
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
async function addMoreResources() {
    console.log('🏸 开始大量补充课程资源数据...\n');
    const teacher = await prisma.user.findFirst({
        where: { role: 'TEACHER' }
    });
    if (!teacher) {
        console.error('❌ 未找到教师账户');
        return;
    }
    console.log('✅ 找到教师:', teacher.name);
    // 1. 添加更多视频资源
    console.log('\n📹 添加更多视频资源...');
    const moreVideos = [
        // 纠正方法视频
        { title: '握拍错误纠正 - 握拍过紧', description: '针对握拍过紧的问题，讲解如何放松握拍，提高灵活性', category: '基础技术', technique: '握拍纠正', difficulty: '初级', duration: 300, fileUrl: '/videos/correct-grip-tight.mp4', filename: 'correct-grip-tight.mp4', tags: JSON.stringify(['纠正', '握拍', '放松']), uploadedBy: teacher.id },
        { title: '步法错误纠正 - 启动慢', description: '分析启动慢的原因，提供针对性训练方法', category: '基础技术', technique: '步法纠正', difficulty: '初级', duration: 360, fileUrl: '/videos/correct-footwork-slow.mp4', filename: 'correct-footwork-slow.mp4', tags: JSON.stringify(['纠正', '步法', '启动']), uploadedBy: teacher.id },
        { title: '步法错误纠正 - 步伐不到位', description: '讲解如何判断步伐距离，提高移动精准度', category: '基础技术', technique: '步法纠正', difficulty: '中级', duration: 420, fileUrl: '/videos/correct-footwork-distance.mp4', filename: 'correct-footwork-distance.mp4', tags: JSON.stringify(['纠正', '步法', '距离']), uploadedBy: teacher.id },
        { title: '正手高远球纠正 - 击球点偏低', description: '纠正击球点过低的问题，提高击球质量', category: '基础技术', technique: '正手高远球纠正', difficulty: '中级', duration: 480, fileUrl: '/videos/correct-clear-low.mp4', filename: 'correct-clear-low.mp4', tags: JSON.stringify(['纠正', '高远球', '击球点']), uploadedBy: teacher.id },
        { title: '正手高远球纠正 - 转体不充分', description: '强调转体的重要性，讲解正确的转体动作', category: '基础技术', technique: '正手高远球纠正', difficulty: '中级', duration: 420, fileUrl: '/videos/correct-clear-rotation.mp4', filename: 'correct-clear-rotation.mp4', tags: JSON.stringify(['纠正', '高远球', '转体']), uploadedBy: teacher.id },
        { title: '反手高远球纠正 - 握拍转换慢', description: '加快握拍转换速度的训练方法', category: '基础技术', technique: '反手高远球纠正', difficulty: '中级', duration: 360, fileUrl: '/videos/correct-backhand-grip.mp4', filename: 'correct-backhand-grip.mp4', tags: JSON.stringify(['纠正', '反手', '握拍']), uploadedBy: teacher.id },
        { title: '发球错误纠正 - 击球点过高', description: '纠正发球击球点过高的违例动作', category: '基础技术', technique: '发球纠正', difficulty: '初级', duration: 300, fileUrl: '/videos/correct-serve-high.mp4', filename: 'correct-serve-high.mp4', tags: JSON.stringify(['纠正', '发球', '规则']), uploadedBy: teacher.id },
        { title: '杀球错误纠正 - 击球点不够高', description: '提高杀球击球点，增强杀球威力', category: '进阶技术', technique: '杀球纠正', difficulty: '中级', duration: 480, fileUrl: '/videos/correct-smash-point.mp4', filename: 'correct-smash-point.mp4', tags: JSON.stringify(['纠正', '杀球', '击球点']), uploadedBy: teacher.id },
        { title: '网前球纠正 - 手腕僵硬', description: '放松手腕，提高网前球的灵活性和控制力', category: '进阶技术', technique: '网前球纠正', difficulty: '中级', duration: 360, fileUrl: '/videos/correct-net-wrist.mp4', filename: 'correct-net-wrist.mp4', tags: JSON.stringify(['纠正', '网前', '手腕']), uploadedBy: teacher.id },
        { title: '防守错误纠正 - 重心过高', description: '降低重心，提高防守稳定性和反应速度', category: '进阶技术', technique: '防守纠正', difficulty: '中级', duration: 420, fileUrl: '/videos/correct-defense-center.mp4', filename: 'correct-defense-center.mp4', tags: JSON.stringify(['纠正', '防守', '重心']), uploadedBy: teacher.id },
        // 多球训练视频
        { title: '多球训练 - 正手高远球定点练习', description: '通过多球训练提高正手高远球的稳定性', category: '基础技术', technique: '多球训练', difficulty: '初级', duration: 600, fileUrl: '/videos/multi-forehand-clear.mp4', filename: 'multi-forehand-clear.mp4', tags: JSON.stringify(['多球', '高远球', '训练']), uploadedBy: teacher.id },
        { title: '多球训练 - 反手高远球定点练习', description: '反手高远球的多球训练方法', category: '基础技术', technique: '多球训练', difficulty: '中级', duration: 600, fileUrl: '/videos/multi-backhand-clear.mp4', filename: 'multi-backhand-clear.mp4', tags: JSON.stringify(['多球', '反手', '训练']), uploadedBy: teacher.id },
        { title: '多球训练 - 四点步法练习', description: '通过多球训练提高四点步法的速度和准确性', category: '基础技术', technique: '多球训练', difficulty: '中级', duration: 720, fileUrl: '/videos/multi-four-corners.mp4', filename: 'multi-four-corners.mp4', tags: JSON.stringify(['多球', '步法', '四点']), uploadedBy: teacher.id },
        { title: '多球训练 - 网前球连续练习', description: '网前球的多球连续训练，提高手感和控制力', category: '进阶技术', technique: '多球训练', difficulty: '中级', duration: 540, fileUrl: '/videos/multi-net-continuous.mp4', filename: 'multi-net-continuous.mp4', tags: JSON.stringify(['多球', '网前', '连续']), uploadedBy: teacher.id },
        { title: '多球训练 - 杀球连续练习', description: '杀球的多球训练，提高杀球的连续性和稳定性', category: '进阶技术', technique: '多球训练', difficulty: '高级', duration: 600, fileUrl: '/videos/multi-smash-continuous.mp4', filename: 'multi-smash-continuous.mp4', tags: JSON.stringify(['多球', '杀球', '连续']), uploadedBy: teacher.id },
        { title: '多球训练 - 全场移动组合练习', description: '全场移动的多球组合训练，提高体能和技术衔接', category: '进阶技术', technique: '多球训练', difficulty: '高级', duration: 900, fileUrl: '/videos/multi-full-court.mp4', filename: 'multi-full-court.mp4', tags: JSON.stringify(['多球', '全场', '组合']), uploadedBy: teacher.id },
        { title: '多球训练 - 接杀球专项练习', description: '接杀球的多球专项训练，提高防守能力', category: '进阶技术', technique: '多球训练', difficulty: '中级', duration: 600, fileUrl: '/videos/multi-receive-smash.mp4', filename: 'multi-receive-smash.mp4', tags: JSON.stringify(['多球', '接杀', '防守']), uploadedBy: teacher.id },
        { title: '多球训练 - 平抽快挡练习', description: '平抽快挡的多球训练，提高中场对抗能力', category: '进阶技术', technique: '多球训练', difficulty: '中级', duration: 540, fileUrl: '/videos/multi-flat-drive.mp4', filename: 'multi-flat-drive.mp4', tags: JSON.stringify(['多球', '平抽', '快挡']), uploadedBy: teacher.id },
        // 专项练习视频
        { title: '专项练习 - 手腕力量训练', description: '针对手腕力量的专项训练方法', category: '基础技术', technique: '专项练习', difficulty: '初级', duration: 480, fileUrl: '/videos/drill-wrist-strength.mp4', filename: 'drill-wrist-strength.mp4', tags: JSON.stringify(['练习', '手腕', '力量']), uploadedBy: teacher.id },
        { title: '专项练习 - 核心力量训练', description: '羽毛球专项核心力量训练动作', category: '基础技术', technique: '专项练习', difficulty: '初级', duration: 600, fileUrl: '/videos/drill-core-strength.mp4', filename: 'drill-core-strength.mp4', tags: JSON.stringify(['练习', '核心', '力量']), uploadedBy: teacher.id },
        { title: '专项练习 - 腿部力量训练', description: '提高腿部爆发力和耐力的训练方法', category: '基础技术', technique: '专项练习', difficulty: '初级', duration: 540, fileUrl: '/videos/drill-leg-strength.mp4', filename: 'drill-leg-strength.mp4', tags: JSON.stringify(['练习', '腿部', '力量']), uploadedBy: teacher.id },
        { title: '专项练习 - 反应速度训练', description: '提高反应速度和启动速度的训练', category: '基础技术', technique: '专项练习', difficulty: '中级', duration: 480, fileUrl: '/videos/drill-reaction-speed.mp4', filename: 'drill-reaction-speed.mp4', tags: JSON.stringify(['练习', '反应', '速度']), uploadedBy: teacher.id },
        { title: '专项练习 - 耐力训练', description: '羽毛球专项耐力训练方法', category: '基础技术', technique: '专项练习', difficulty: '中级', duration: 720, fileUrl: '/videos/drill-endurance.mp4', filename: 'drill-endurance.mp4', tags: JSON.stringify(['练习', '耐力', '体能']), uploadedBy: teacher.id },
        { title: '专项练习 - 灵敏性训练', description: '提高身体灵敏性和协调性的训练', category: '基础技术', technique: '专项练习', difficulty: '中级', duration: 540, fileUrl: '/videos/drill-agility.mp4', filename: 'drill-agility.mp4', tags: JSON.stringify(['练习', '灵敏', '协调']), uploadedBy: teacher.id },
        { title: '专项练习 - 柔韧性训练', description: '羽毛球运动员的柔韧性训练方法', category: '基础技术', technique: '专项练习', difficulty: '初级', duration: 480, fileUrl: '/videos/drill-flexibility.mp4', filename: 'drill-flexibility.mp4', tags: JSON.stringify(['练习', '柔韧', '拉伸']), uploadedBy: teacher.id },
        { title: '专项练习 - 步法速度训练', description: '提高步法移动速度的专项训练', category: '基础技术', technique: '专项练习', difficulty: '中级', duration: 600, fileUrl: '/videos/drill-footwork-speed.mp4', filename: 'drill-footwork-speed.mp4', tags: JSON.stringify(['练习', '步法', '速度']), uploadedBy: teacher.id },
        // 单项技术深度讲解
        { title: '正手吊球技术细节分析', description: '正手吊球的细节技术和变化球路', category: '进阶技术', technique: '正手吊球', difficulty: '中级', duration: 540, fileUrl: '/videos/forehand-drop-detail.mp4', filename: 'forehand-drop-detail.mp4', tags: JSON.stringify(['吊球', '正手', '细节']), uploadedBy: teacher.id },
        { title: '正手劈吊技术', description: '正手劈吊的技术要领和应用时机', category: '进阶技术', technique: '正手劈吊', difficulty: '高级', duration: 480, fileUrl: '/videos/forehand-slice-drop.mp4', filename: 'forehand-slice-drop.mp4', tags: JSON.stringify(['劈吊', '正手', '变化']), uploadedBy: teacher.id },
        { title: '反手劈吊技术', description: '反手劈吊的技术动作和战术运用', category: '进阶技术', technique: '反手劈吊', difficulty: '高级', duration: 480, fileUrl: '/videos/backhand-slice-drop.mp4', filename: 'backhand-slice-drop.mp4', tags: JSON.stringify(['劈吊', '反手', '变化']), uploadedBy: teacher.id },
        { title: '头顶吊球技术', description: '头顶位置的吊球技术和发力方法', category: '进阶技术', technique: '头顶吊球', difficulty: '中级', duration: 480, fileUrl: '/videos/overhead-drop.mp4', filename: 'overhead-drop.mp4', tags: JSON.stringify(['吊球', '头顶', '后场']), uploadedBy: teacher.id },
        { title: '头顶杀球技术', description: '头顶位置的杀球技术和力量传递', category: '进阶技术', technique: '头顶杀球', difficulty: '中级', duration: 540, fileUrl: '/videos/overhead-smash.mp4', filename: 'overhead-smash.mp4', tags: JSON.stringify(['杀球', '头顶', '后场']), uploadedBy: teacher.id },
        { title: '反手杀球技术', description: '反手杀球的技术要领和训练方法', category: '进阶技术', technique: '反手杀球', difficulty: '高级', duration: 600, fileUrl: '/videos/backhand-smash.mp4', filename: 'backhand-smash.mp4', tags: JSON.stringify(['杀球', '反手', '进攻']), uploadedBy: teacher.id },
        { title: '网前挑球技术', description: '网前挑球的技术动作和球路控制', category: '进阶技术', technique: '网前挑球', difficulty: '中级', duration: 420, fileUrl: '/videos/net-lift.mp4', filename: 'net-lift.mp4', tags: JSON.stringify(['挑球', '网前', '防守']), uploadedBy: teacher.id },
        { title: '网前放网技术', description: '网前放网的细腻手感和控制技巧', category: '进阶技术', technique: '网前放网', difficulty: '中级', duration: 360, fileUrl: '/videos/net-drop.mp4', filename: 'net-drop.mp4', tags: JSON.stringify(['放网', '网前', '控制']), uploadedBy: teacher.id },
        { title: '中场抽球技术', description: '中场抽球的技术要领和节奏控制', category: '进阶技术', technique: '中场抽球', difficulty: '中级', duration: 480, fileUrl: '/videos/mid-court-drive.mp4', filename: 'mid-court-drive.mp4', tags: JSON.stringify(['抽球', '中场', '对抗']), uploadedBy: teacher.id },
        { title: '后场平高球技术', description: '后场平高球的技术和战术应用', category: '进阶技术', technique: '平高球', difficulty: '中级', duration: 420, fileUrl: '/videos/flat-clear.mp4', filename: 'flat-clear.mp4', tags: JSON.stringify(['平高球', '后场', '进攻']), uploadedBy: teacher.id },
        // 双打专项技术
        { title: '双打发球抢攻战术', description: '双打发球后的抢攻套路和配合', category: '战术讲解', technique: '双打发球', difficulty: '中级', duration: 720, fileUrl: '/videos/doubles-serve-attack.mp4', filename: 'doubles-serve-attack.mp4', tags: JSON.stringify(['双打', '发球', '抢攻']), uploadedBy: teacher.id },
        { title: '双打接发球战术', description: '双打接发球的技术选择和战术意图', category: '战术讲解', technique: '双打接发', difficulty: '中级', duration: 660, fileUrl: '/videos/doubles-receive-tactics.mp4', filename: 'doubles-receive-tactics.mp4', tags: JSON.stringify(['双打', '接发', '战术']), uploadedBy: teacher.id },
        { title: '双打前后场配合', description: '双打前后场的站位轮转和配合技巧', category: '战术讲解', technique: '双打配合', difficulty: '中级', duration: 780, fileUrl: '/videos/doubles-front-back.mp4', filename: 'doubles-front-back.mp4', tags: JSON.stringify(['双打', '配合', '轮转']), uploadedBy: teacher.id },
        { title: '双打平抽对抗技巧', description: '双打中场平抽对抗的技术和策略', category: '战术讲解', technique: '双打平抽', difficulty: '高级', duration: 600, fileUrl: '/videos/doubles-flat-battle.mp4', filename: 'doubles-flat-battle.mp4', tags: JSON.stringify(['双打', '平抽', '对抗']), uploadedBy: teacher.id },
        { title: '双打封网技术', description: '双打前场封网的技术和意识培养', category: '战术讲解', technique: '双打封网', difficulty: '中级', duration: 540, fileUrl: '/videos/doubles-net-kill.mp4', filename: 'doubles-net-kill.mp4', tags: JSON.stringify(['双打', '封网', '前场']), uploadedBy: teacher.id },
        // 规则与裁判
        { title: '羽毛球比赛规则详解', description: '详细讲解羽毛球比赛的各项规则', category: '基础技术', technique: '规则知识', difficulty: '初级', duration: 900, fileUrl: '/videos/rules-detailed.mp4', filename: 'rules-detailed.mp4', tags: JSON.stringify(['规则', '比赛', '知识']), uploadedBy: teacher.id },
        { title: '常见违例动作分析', description: '分析比赛中常见的违例动作和判罚', category: '基础技术', technique: '规则知识', difficulty: '初级', duration: 600, fileUrl: '/videos/rules-violations.mp4', filename: 'rules-violations.mp4', tags: JSON.stringify(['规则', '违例', '判罚']), uploadedBy: teacher.id },
        { title: '羽毛球裁判手势与判罚', description: '学习裁判的手势和判罚标准', category: '基础技术', technique: '规则知识', difficulty: '初级', duration: 480, fileUrl: '/videos/rules-referee.mp4', filename: 'rules-referee.mp4', tags: JSON.stringify(['规则', '裁判', '手势']), uploadedBy: teacher.id },
        // 装备与保养
        { title: '羽毛球拍的选择与保养', description: '如何选择适合自己的球拍和日常保养方法', category: '基础技术', technique: '装备知识', difficulty: '初级', duration: 540, fileUrl: '/videos/equipment-racket.mp4', filename: 'equipment-racket.mp4', tags: JSON.stringify(['装备', '球拍', '保养']), uploadedBy: teacher.id },
        { title: '羽毛球鞋的选择', description: '羽毛球鞋的特点和选择要点', category: '基础技术', technique: '装备知识', difficulty: '初级', duration: 360, fileUrl: '/videos/equipment-shoes.mp4', filename: 'equipment-shoes.mp4', tags: JSON.stringify(['装备', '球鞋', '选择']), uploadedBy: teacher.id },
        { title: '球线的选择与拉线磅数', description: '不同球线的特点和拉线磅数的选择', category: '基础技术', technique: '装备知识', difficulty: '中级', duration: 480, fileUrl: '/videos/equipment-string.mp4', filename: 'equipment-string.mp4', tags: JSON.stringify(['装备', '球线', '磅数']), uploadedBy: teacher.id },
    ];
    let videoCount = 0;
    for (const video of moreVideos) {
        try {
            await prisma.video.create({ data: video });
            videoCount++;
        }
        catch (error) {
            // 忽略重复数据
        }
    }
    console.log(`✅ 添加视频: ${videoCount} 个`);
    // 2. 添加更多题库数据
    console.log('\n📝 添加更多题库数据...');
    const moreQuestions = [
        // 纠正方法相关题目
        { technique: '握拍纠正', questionType: 'SINGLE_CHOICE', content: '握拍过紧会导致什么问题？', options: JSON.stringify(['手腕灵活性下降', '力量增加', '控制更好', '没有影响']), correctAnswer: 'A', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '步法纠正', questionType: 'SINGLE_CHOICE', content: '启动慢的主要原因是？', options: JSON.stringify(['准备姿势不对', '体能不足', '反应慢', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '步法纠正', questionType: 'SINGLE_CHOICE', content: '步伐不到位会影响什么？', options: JSON.stringify(['击球质量', '回位速度', '身体平衡', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '正手高远球纠正', questionType: 'SINGLE_CHOICE', content: '击球点偏低会导致球的飞行轨迹？', options: JSON.stringify(['过高', '过平', '过短', '正常']), correctAnswer: 'C', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '正手高远球纠正', questionType: 'SINGLE_CHOICE', content: '转体不充分会影响什么？', options: JSON.stringify(['发力效果', '击球距离', '动作连贯性', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '反手高远球纠正', questionType: 'SINGLE_CHOICE', content: '反手握拍转换慢会导致？', options: JSON.stringify(['错过最佳击球时机', '击球无力', '动作变形', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '发球纠正', questionType: 'SINGLE_CHOICE', content: '发球击球点过高属于？', options: JSON.stringify(['违例', '合法', '警告', '无所谓']), correctAnswer: 'A', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '杀球纠正', questionType: 'SINGLE_CHOICE', content: '杀球击球点不够高会导致？', options: JSON.stringify(['杀球角度小', '杀球无力', '容易下网', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        // 多球训练相关题目
        { technique: '多球训练', questionType: 'SINGLE_CHOICE', content: '多球训练的主要目的是？', options: JSON.stringify(['提高技术稳定性', '增加训练强度', '培养肌肉记忆', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '多球训练', questionType: 'SINGLE_CHOICE', content: '多球训练中，送球者应该注意什么？', options: JSON.stringify(['球的落点准确', '送球节奏稳定', '球的高度合适', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '多球训练', questionType: 'SINGLE_CHOICE', content: '四点步法练习主要训练什么？', options: JSON.stringify(['移动速度', '步法准确性', '体能耐力', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        // 专项练习相关题目
        { technique: '专项练习', questionType: 'SINGLE_CHOICE', content: '手腕力量训练对哪些技术最重要？', options: JSON.stringify(['网前球', '高远球', '杀球', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '专项练习', questionType: 'SINGLE_CHOICE', content: '核心力量训练主要锻炼哪些部位？', options: JSON.stringify(['腹部', '腰部', '背部', '以上都是']), correctAnswer: 'D', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '专项练习', questionType: 'SINGLE_CHOICE', content: '羽毛球运动员最需要的体能素质是？', options: JSON.stringify(['力量', '速度', '耐力', '以上都需要']), correctAnswer: 'D', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '专项练习', questionType: 'SINGLE_CHOICE', content: '柔韧性训练的最佳时间是？', options: JSON.stringify(['运动前', '运动后', '运动中', '任何时候']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        // 单项技术题目
        { technique: '正手吊球', questionType: 'SINGLE_CHOICE', content: '正手吊球的击球动作应该？', options: JSON.stringify(['与高远球相似', '完全不同', '更用力', '更放松']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '正手劈吊', questionType: 'SINGLE_CHOICE', content: '劈吊的特点是？', options: JSON.stringify(['球速快', '落点刁钻', '对手难判断', '以上都是']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '头顶吊球', questionType: 'SINGLE_CHOICE', content: '头顶吊球主要用于？', options: JSON.stringify(['左场区', '右场区', '中场', '前场']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '头顶杀球', questionType: 'SINGLE_CHOICE', content: '头顶杀球的难点是？', options: JSON.stringify(['击球点判断', '身体平衡', '发力方向', '以上都是']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '反手杀球', questionType: 'SINGLE_CHOICE', content: '反手杀球相比正手杀球？', options: JSON.stringify(['更难', '力量更小', '使用较少', '以上都是']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '网前挑球', questionType: 'SINGLE_CHOICE', content: '网前挑球的主要作用是？', options: JSON.stringify(['防守反击', '调动对手', '争取时间', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '网前放网', questionType: 'SINGLE_CHOICE', content: '放网球的关键是？', options: JSON.stringify(['手腕控制', '力量适中', '落点准确', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '中场抽球', questionType: 'SINGLE_CHOICE', content: '中场抽球的击球点应该在？', options: JSON.stringify(['肩部以上', '胸部高度', '腰部高度', '膝盖高度']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '平高球', questionType: 'SINGLE_CHOICE', content: '平高球的飞行轨迹特点是？', options: JSON.stringify(['高而远', '平而快', '低而短', '弧线大']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        // 双打专项题目
        { technique: '双打发球', questionType: 'SINGLE_CHOICE', content: '双打发球后，发球方通常采用什么站位？', options: JSON.stringify(['前后站位', '左右站位', '一前一后', '随意站位']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '双打接发', questionType: 'SINGLE_CHOICE', content: '双打接发球时，最常用的技术是？', options: JSON.stringify(['推球', '挑球', '扑球', '放网']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '双打配合', questionType: 'SINGLE_CHOICE', content: '双打中，前场队员的主要职责是？', options: JSON.stringify(['封网', '防守', '高远球', '杀球']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '双打配合', questionType: 'SINGLE_CHOICE', content: '双打中，后场队员的主要职责是？', options: JSON.stringify(['封网', '进攻', '放网', '搓球']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '双打平抽', questionType: 'SINGLE_CHOICE', content: '双打平抽对抗中，最重要的是？', options: JSON.stringify(['力量', '速度', '节奏', '以上都是']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '双打封网', questionType: 'SINGLE_CHOICE', content: '双打封网时，站位应该？', options: JSON.stringify(['靠近网前', '站在中场', '站在后场', '随意站位']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        // 规则知识题目
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '羽毛球比赛中，每局先得多少分且领先对手2分的一方获胜？', options: JSON.stringify(['11分', '15分', '21分', '25分']), correctAnswer: 'C', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '当比分打到20平后，先多得几分的一方获胜？', options: JSON.stringify(['1分', '2分', '3分', '5分']), correctAnswer: 'B', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '当比分打到29平后，先得多少分的一方获胜？', options: JSON.stringify(['29分', '30分', '31分', '32分']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '发球时，球拍击球瞬间整个球应该低于发球员的？', options: JSON.stringify(['肩部', '胸部', '腰部', '膝盖']), correctAnswer: 'C', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '发球时，球拍杆应该指向？', options: JSON.stringify(['向上', '向下', '水平', '任意方向']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '比赛中，球触网后落入对方场区内，应判？', options: JSON.stringify(['违例', '重发', '有效', '失分']), correctAnswer: 'C', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '比赛中，球拍脱手飞出，应判？', options: JSON.stringify(['违例', '重发', '继续比赛', '警告']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '单打比赛中，发球方得分为偶数时，应在哪个发球区发球？', options: JSON.stringify(['左发球区', '右发球区', '任意发球区', '中间']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '规则知识', questionType: 'SINGLE_CHOICE', content: '双打比赛中，接发球方得分后，应由谁发球？', options: JSON.stringify(['原发球员', '原接发球员', '搭档', '任意一人']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        // 装备知识题目
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '初学者选择球拍时，应该选择？', options: JSON.stringify(['重拍', '轻拍', '硬拍', '软拍']), correctAnswer: 'B', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '球拍的拉线磅数越高，说明？', options: JSON.stringify(['弹性越好', '控制越好', '力量越大', '耐用性越好']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '羽毛球鞋最重要的特点是？', options: JSON.stringify(['轻便', '防滑', '减震', '以上都是']), correctAnswer: 'D', difficultyLevel: 1, createdBy: teacher.id },
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '球拍的平衡点靠近拍头，属于？', options: JSON.stringify(['头重拍', '头轻拍', '平衡拍', '无所谓']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '进攻型球员通常选择？', options: JSON.stringify(['头重拍', '头轻拍', '平衡拍', '都可以']), correctAnswer: 'A', difficultyLevel: 2, createdBy: teacher.id },
        { technique: '装备知识', questionType: 'SINGLE_CHOICE', content: '防守型球员通常选择？', options: JSON.stringify(['头重拍', '头轻拍', '平衡拍', '都可以']), correctAnswer: 'B', difficultyLevel: 2, createdBy: teacher.id },
        // 综合应用题目
        { technique: '综合技术', questionType: 'SINGLE_CHOICE', content: '比赛中，对手连续杀球，最好的应对方式是？', options: JSON.stringify(['硬接', '挑后场', '放网', '根据情况选择']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '综合技术', questionType: 'SINGLE_CHOICE', content: '当自己体能下降时，应该采用什么战术？', options: JSON.stringify(['加快节奏', '放慢节奏', '多打高远球', 'B和C']), correctAnswer: 'D', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '综合技术', questionType: 'SINGLE_CHOICE', content: '对付网前技术好的对手，应该？', options: JSON.stringify(['多打网前', '多打后场', '多打平抽', '随意打']), correctAnswer: 'B', difficultyLevel: 3, createdBy: teacher.id },
        { technique: '综合技术', questionType: 'SINGLE_CHOICE', content: '比赛中落后时，应该？', options: JSON.stringify(['保持冷静', '调整战术', '稳定心态', '以上都是']), correctAnswer: 'D', difficultyLevel: 2, createdBy: teacher.id },
    ];
    let questionCount = 0;
    for (const question of moreQuestions) {
        try {
            await prisma.question.create({ data: question });
            questionCount++;
        }
        catch (error) {
            // 忽略重复数据
        }
    }
    console.log(`✅ 添加题目: ${questionCount} 道`);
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
    questionsByTechnique.slice(0, 20).forEach(q => {
        console.log(`    - ${q.technique}: ${q._count.id} 道`);
    });
    if (questionsByTechnique.length > 20) {
        console.log(`    ... 还有 ${questionsByTechnique.length - 20} 个分类`);
    }
    console.log('\n✅ 课程资源大量补充完成!');
}
addMoreResources()
    .catch(err => {
    console.error('❌ 脚本执行失败:', err);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=add-more-resources.js.map