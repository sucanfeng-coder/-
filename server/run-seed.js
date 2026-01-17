const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const studentNames = [
  '林子轩', '苏雨晴', '陈思远', '何嘉琪', '吴俊杰', '郑雅文', '黄浩然', '徐梦瑶',
  '周子涵', '王诗琪', '李泽宇', '张雨萱', '刘浩宇', '杨紫萱', '赵子墨', '孙雨桐',
  '钱思涵', '吴梓涵', '郑宇轩', '冯雨欣', '陈子豪', '褚雅琪', '卫思源', '蒋雨泽',
  '沈嘉怡', '韩子睿', '杨雨彤', '朱浩轩', '秦雨萌', '尤子琪', '许浩然', '何雨欣',
  '吕子轩', '施雨晴', '张子涵', '孔雨萱', '曹浩宇', '严紫萱', '华子墨', '金雨桐',
  '魏思涵', '陶梓涵', '姜宇轩', '戚雨欣', '谢子豪', '邹雅琪', '喻思源', '柏雨泽',
  '水嘉怡', '窦子睿', '章雨彤', '云浩轩', '苏雨萌', '潘子琪', '葛浩然', '奚雨欣',
  '范子轩', '彭雨晴', '郎子涵', '鲁雨萱', '韦浩宇', '昌紫萱', '马子墨', '苗雨桐',
  '凤思涵', '花梓涵', '方宇轩', '俞雨欣', '任子豪', '袁雅琪', '柳思源', '酆雨泽',
  '鲍嘉怡', '史子睿', '唐雨彤', '费浩轩', '廉雨萌', '岑子琪', '薛浩然', '雷雨欣',
  '贺子轩', '倪雨晴', '汤子涵', '滕雨萱', '殷浩宇', '罗紫萱', '毕子墨', '郝雨桐',
  '邬思涵', '安梓涵', '常宇轩', '乐雨欣', '于子豪', '时雅琪', '傅思源', '皮雨泽',
  '卞嘉怡', '齐子睿', '康雨彤', '伍浩轩'
];

async function main() {
  console.log('🏸 开始初始化羽毛球教学系统数据...\n');

  const teacherPassword = await bcrypt.hash('teacher123', 12);
  const studentPassword = await bcrypt.hash('student123', 12);

  // 创建教师
  const teacher = await prisma.user.create({
    data: { username: 'teacher1', email: 'teacher@example.com', passwordHash: teacherPassword, role: 'TEACHER', name: '张老师' }
  });
  console.log('✅ 创建教师:', teacher.name);

  // 创建大佬账户
  const proPlayer = await prisma.user.create({
    data: { username: 'pro', email: 'pro@example.com', passwordHash: studentPassword, role: 'STUDENT', name: '羽神小王', points: 9999, totalPoints: 15000 }
  });
  console.log('✅ 创建大佬账户:', proPlayer.name);

  // 创建100个学生
  const allStudents = [proPlayer];
  for (let i = 0; i < 100; i++) {
    const student = await prisma.user.create({
      data: { username: `student${i + 1}`, email: `student${i + 1}@example.com`, passwordHash: studentPassword, role: 'STUDENT', name: studentNames[i] }
    });
    allStudents.push(student);
  }
  console.log('✅ 创建学生:', allStudents.length, '人');

  // 创建班级
  const classes = [
    { id: 'class-2024-spring-a', name: '2024春季羽毛球1班', semester: '2024春' },
    { id: 'class-2024-spring-b', name: '2024春季羽毛球2班', semester: '2024春' },
    { id: 'class-2024-spring-c', name: '2024春季羽毛球3班', semester: '2024春' },
    { id: 'class-2024-spring-d', name: '2024春季羽毛球4班', semester: '2024春' },
  ];

  for (const cls of classes) {
    await prisma.class.create({ data: { ...cls, teacherId: teacher.id } });
  }
  console.log('✅ 创建班级:', classes.length, '个');


  // 分配学生到班级
  for (let i = 0; i < allStudents.length; i++) {
    const classIndex = Math.min(Math.floor(i / 26), classes.length - 1);
    await prisma.classStudent.create({
      data: { classId: classes[classIndex].id, studentId: allStudents[i].id }
    });
  }
  console.log('✅ 分配学生到班级');

  // 创建课程
  const course = await prisma.course.create({
    data: { id: 'course-badminton-basic', name: '羽毛球基础技术', description: '公共体育羽毛球课程', totalWeeks: 16 }
  });
  console.log('✅ 创建课程:', course.name);

  // 创建课时
  const lessons = [
    { id: 'lesson-w1-intro', weekNumber: 1, title: '羽毛球运动入门', technique: '基础知识' },
    { id: 'lesson-w2-grip', weekNumber: 2, title: '握拍与基本站位', technique: '握拍' },
    { id: 'lesson-w3-footwork', weekNumber: 3, title: '基础步法训练', technique: '步法' },
    { id: 'lesson-w4-forehand', weekNumber: 4, title: '正手高远球基础', technique: '正手高远球' },
    { id: 'lesson-w5-forehand-adv', weekNumber: 5, title: '正手高远球提高', technique: '正手高远球' },
    { id: 'lesson-w6-backhand', weekNumber: 6, title: '反手高远球基础', technique: '反手高远球' },
    { id: 'lesson-w7-serve', weekNumber: 7, title: '发球技术', technique: '发球' },
    { id: 'lesson-w8-smash', weekNumber: 8, title: '杀球基础技术', technique: '杀球' },
  ];

  for (const lesson of lessons) {
    await prisma.lesson.create({
      data: { ...lesson, courseId: course.id, objectives: JSON.stringify({ knowledge: '掌握技术要领', skill: '完成标准动作', attitude: '积极参与' }) }
    });
  }
  console.log('✅ 创建课时:', lessons.length, '节');

  // 生成学生学习数据
  console.log('\n📊 开始生成学生学习数据...');
  
  for (let i = 0; i < allStudents.length; i++) {
    const student = allStudents[i];
    const isPro = student.username === 'pro';
    
    // 学生类型
    let studentType;
    if (isPro) studentType = 'pro';
    else if (i % 20 < 3) studentType = 'excellent';
    else if (i % 20 < 9) studentType = 'good';
    else if (i % 20 < 16) studentType = 'average';
    else studentType = 'struggling';

    const completedCount = { pro: 8, excellent: 7, good: 5, average: 4, struggling: 3 }[studentType];
    const scoreRange = { pro: { pre: 88, imp: 8 }, excellent: { pre: 78, imp: 12 }, good: { pre: 65, imp: 18 }, average: { pre: 55, imp: 20 }, struggling: { pre: 42, imp: 22 } }[studentType];
    const skillLevel = { pro: 5, excellent: 4, good: 3, average: 2, struggling: 1 }[studentType];

    for (let j = 0; j < completedCount && j < lessons.length; j++) {
      const lesson = lessons[j];

      await prisma.learningProgress.create({
        data: { userId: student.id, lessonId: lesson.id, currentStep: 'SUMMARY', completedSteps: JSON.stringify(['INTRODUCTION', 'OBJECTIVES', 'PRETEST', 'PRACTICE', 'POSTTEST', 'SUMMARY']), stepData: JSON.stringify({}) }
      });

      const preScore = Math.min(100, scoreRange.pre + Math.floor(Math.random() * 10) + j * 2);
      const postScore = Math.min(100, preScore + Math.floor(Math.random() * scoreRange.imp) + 5);

      await prisma.testRecord.create({ data: { userId: student.id, lessonId: lesson.id, testType: 'PRETEST', score: preScore, answers: JSON.stringify([]) } });
      await prisma.testRecord.create({ data: { userId: student.id, lessonId: lesson.id, testType: 'POSTTEST', score: postScore, answers: JSON.stringify([]) } });

      const keyIssues = isPro ? [] : ['需要加强练习'];
      await prisma.motionAnalysis.create({
        data: {
          userId: student.id, lessonId: lesson.id,
          reportData: JSON.stringify({ technique: lesson.technique, score: skillLevel * 20 }),
          analysisResult: JSON.stringify({ technicalLevel: skillLevel, keyIssues, strengths: ['学习态度好'] }),
          technicalLevel: Math.min(5, skillLevel + Math.floor(j / 3)),
          keyIssues: JSON.stringify(keyIssues),
        }
      });
    }

    // 更新积分
    const pointsRange = { pro: { min: 9999, max: 9999 }, excellent: { min: 600, max: 1000 }, good: { min: 400, max: 700 }, average: { min: 200, max: 500 }, struggling: { min: 100, max: 300 } }[studentType];
    const points = pointsRange.min + Math.floor(Math.random() * (pointsRange.max - pointsRange.min));
    const totalPoints = isPro ? 15000 : points + Math.floor(Math.random() * 500);

    await prisma.user.update({ where: { id: student.id }, data: { points, totalPoints } });

    if ((i + 1) % 25 === 0) console.log(`  进度: ${i + 1}/101 学生`);
  }
  console.log('✅ 学生学习数据生成完成');


  // 创建积分商城
  console.log('\n🛒 创建积分商城...');
  const shopItems = [
    { name: '瑞幸咖啡兑换券', description: '可兑换瑞幸任意中杯饮品', price: 200, stock: 50, isHot: true, category: 'SNACK', imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop&q=80' },
    { name: '脉动饮料', description: '500ml脉动运动饮料', price: 50, stock: 100, category: 'SNACK', imageUrl: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400&h=400&fit=crop&q=80' },
    { name: 'LABUBU盲盒', description: 'POP MART限定款盲盒', price: 800, stock: 10, isHot: true, isNew: true, category: 'GIFT', imageUrl: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400&h=400&fit=crop&q=80' },
    { name: '运动手环', description: '智能运动计步手环', price: 500, stock: 20, category: 'GIFT', imageUrl: 'https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?w=400&h=400&fit=crop&q=80' },
    { name: '平时分+5卡', description: '期末平时分加5分特权卡', price: 1000, stock: 20, isHot: true, category: 'PRIVILEGE', imageUrl: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&h=400&fit=crop&q=80' },
    { name: '免跑卡', description: '免除一次课外跑步', price: 1000, stock: 30, isHot: true, category: 'PRIVILEGE', imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80' },
    { name: '星巴克券', description: '星巴克中杯饮品兑换券', price: 300, stock: 30, isNew: true, category: 'SNACK', imageUrl: 'https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=400&h=400&fit=crop&q=80' },
    { name: '羽毛球拍套', description: '高颜值羽毛球拍保护套', price: 150, stock: 40, category: 'GIFT', imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400&h=400&fit=crop&q=80' },
  ];

  let sortOrder = 0;
  for (const item of shopItems) {
    await prisma.shopItem.create({ data: { ...item, sortOrder: sortOrder++ } });
  }
  console.log('✅ 创建商城商品:', shopItems.length, '个');

  console.log('\n✅ 数据初始化完成!');
  console.log('\n📋 测试账户:');
  console.log('  教师: teacher1 / teacher123');
  console.log('  学生: student1-100 / student123');
  console.log('  大佬: pro / student123');
}

main()
  .catch(e => { console.error('Error:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
