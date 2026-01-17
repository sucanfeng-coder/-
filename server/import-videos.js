const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// 视频分类和技术映射
const videoCategories = [
  { category: '基础技术', techniques: ['正手高远球', '反手高远球', '发球', '握拍', '步法'] },
  { category: '进阶技术', techniques: ['杀球', '吊球', '网前技术', '挑球'] },
  { category: '战术讲解', techniques: ['单打战术', '双打战术', '战术'] },
  { category: '比赛分析', techniques: ['比赛', '实战'] },
];

const videoTitles = [
  { title: '正手高远球完整教学', technique: '正手高远球', category: '基础技术', difficulty: '初级' },
  { title: '正手高远球动作分解', technique: '正手高远球', category: '基础技术', difficulty: '初级' },
  { title: '正手高远球常见错误', technique: '正手高远球', category: '基础技术', difficulty: '初级' },
  { title: '反手高远球技术要点', technique: '反手高远球', category: '基础技术', difficulty: '初级' },
  { title: '反手高远球发力技巧', technique: '反手高远球', category: '基础技术', difficulty: '中级' },
  { title: '发球技术全解析', technique: '发球', category: '基础技术', difficulty: '初级' },
  { title: '正手发高远球', technique: '发球', category: '基础技术', difficulty: '初级' },
  { title: '反手发球技巧', technique: '发球', category: '基础技术', difficulty: '初级' },
  { title: '握拍基础教学', technique: '握拍', category: '基础技术', difficulty: '初级' },
  { title: '正手握拍与反手握拍', technique: '握拍', category: '基础技术', difficulty: '初级' },
  { title: '米字步法训练', technique: '步法', category: '基础技术', difficulty: '初级' },
  { title: '基础步法移动', technique: '步法', category: '基础技术', difficulty: '初级' },
  { title: '步法与击球配合', technique: '步法', category: '基础技术', difficulty: '中级' },
  { title: '杀球技术与时机', technique: '杀球', category: '进阶技术', difficulty: '中级' },
  { title: '杀球发力要点', technique: '杀球', category: '进阶技术', difficulty: '中级' },
  { title: '跳杀技术教学', technique: '杀球', category: '进阶技术', difficulty: '高级' },
  { title: '吊球与假动作', technique: '吊球', category: '进阶技术', difficulty: '中级' },
  { title: '网前搓球技术', technique: '网前技术', category: '进阶技术', difficulty: '中级' },
  { title: '网前勾球技巧', technique: '网前技术', category: '进阶技术', difficulty: '中级' },
  { title: '挑球技术要领', technique: '挑球', category: '进阶技术', difficulty: '中级' },
  { title: '单打战术基础', technique: '单打战术', category: '战术讲解', difficulty: '高级' },
  { title: '单打进攻战术', technique: '单打战术', category: '战术讲解', difficulty: '高级' },
  { title: '单打防守战术', technique: '单打战术', category: '战术讲解', difficulty: '高级' },
  { title: '双打配合与站位', technique: '双打战术', category: '战术讲解', difficulty: '高级' },
  { title: '双打轮转技巧', technique: '双打战术', category: '战术讲解', difficulty: '高级' },
  { title: '混双战术分析', technique: '双打战术', category: '战术讲解', difficulty: '高级' },
  { title: '比赛精彩回顾', technique: '比赛', category: '比赛分析', difficulty: '高级' },
  { title: '世界冠军技术分析', technique: '比赛', category: '比赛分析', difficulty: '高级' },
  { title: '实战对抗技巧', technique: '实战', category: '比赛分析', difficulty: '高级' },
  { title: '正手高远球进阶', technique: '正手高远球', category: '基础技术', difficulty: '中级' },
  { title: '反手技术综合', technique: '反手高远球', category: '基础技术', difficulty: '中级' },
  { title: '发球变化技巧', technique: '发球', category: '基础技术', difficulty: '中级' },
  { title: '步法速度训练', technique: '步法', category: '基础技术', difficulty: '中级' },
  { title: '杀球落点控制', technique: '杀球', category: '进阶技术', difficulty: '高级' },
  { title: '网前细腻技术', technique: '网前技术', category: '进阶技术', difficulty: '高级' },
  { title: '战术意识培养', technique: '战术', category: '战术讲解', difficulty: '高级' },
  { title: '比赛心理调节', technique: '比赛', category: '比赛分析', difficulty: '高级' },
  { title: '体能训练方法', technique: '步法', category: '基础技术', difficulty: '中级' },
  { title: '热身与拉伸', technique: '步法', category: '基础技术', difficulty: '初级' },
  { title: '伤病预防知识', technique: '步法', category: '基础技术', difficulty: '初级' },
  { title: '高远球对练', technique: '正手高远球', category: '基础技术', difficulty: '中级' },
  { title: '多球训练方法', technique: '步法', category: '基础技术', difficulty: '中级' },
  { title: '接杀球技术', technique: '杀球', category: '进阶技术', difficulty: '中级' },
  { title: '平抽快挡', technique: '网前技术', category: '进阶技术', difficulty: '中级' },
  { title: '后场被动球处理', technique: '反手高远球', category: '进阶技术', difficulty: '高级' },
  { title: '前场主动进攻', technique: '网前技术', category: '进阶技术', difficulty: '高级' },
  { title: '综合技术串联', technique: '战术', category: '战术讲解', difficulty: '高级' },
];

async function main() {
  console.log('📹 开始导入视频数据...\n');

  // 获取视频文件列表
  const videosDir = path.join(__dirname, 'uploads/videos');
  const files = fs.readdirSync(videosDir).filter(f => f.endsWith('.mp4'));
  
  console.log(`找到 ${files.length} 个视频文件`);

  // 获取教师ID
  const teacher = await prisma.user.findFirst({ where: { role: 'TEACHER' } });
  if (!teacher) {
    console.error('未找到教师账户');
    return;
  }

  let imported = 0;
  for (let i = 0; i < files.length && i < videoTitles.length; i++) {
    const file = files[i];
    const videoInfo = videoTitles[i];
    const fileUrl = `/uploads/videos/${file}`;
    
    // 获取文件大小估算时长
    const filePath = path.join(videosDir, file);
    const stats = fs.statSync(filePath);
    const sizeMB = stats.size / (1024 * 1024);
    const estimatedSeconds = Math.max(180, Math.round(sizeMB * 4)); // 约4秒/MB

    try {
      await prisma.video.create({
        data: {
          title: videoInfo.title,
          description: `${videoInfo.technique}教学视频，${videoInfo.difficulty}难度`,
          filename: file,
          fileUrl,
          duration: estimatedSeconds,
          fileSize: Math.round(stats.size),
          category: videoInfo.category,
          technique: videoInfo.technique,
          difficulty: videoInfo.difficulty,
          views: Math.floor(Math.random() * 3000) + 500,
          rating: 4 + Math.random(),
          uploader: { connect: { id: teacher.id } },
        },
      });
      imported++;
      console.log(`  ✓ ${videoInfo.title}`);
    } catch (e) {
      console.log(`  ✗ ${videoInfo.title}`);
      console.log(`    Error: ${e.message}`);
      if (i === 0) console.log(e); // 只打印第一个完整错误
    }
  }

  console.log(`\n✅ 成功导入 ${imported} 个视频`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
