const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function fixAllData() {
  console.log('🔧 全面修复数据...\n')
  
  // 1. 获取教师
  let teacher = await prisma.user.findFirst({ where: { role: 'TEACHER' } })
  if (!teacher) {
    console.log('❌ 未找到教师账户，请先运行 seed')
    return
  }
  console.log('✅ 教师:', teacher.name)

  // 2. 检查并创建课程
  let course = await prisma.course.findFirst()
  if (!course) {
    console.log('📚 创建课程...')
    course = await prisma.course.create({
      data: { id: 'course-badminton-basic', name: '羽毛球公体课', description: '16周羽毛球基础课程', totalWeeks: 16 }
    })
  }
  console.log('✅ 课程:', course.name)

  // 3. 创建完整16周课时
  console.log('\n📖 创建/更新课时...')
  const lessons = [
    { id: 'lesson-w1', weekNumber: 1, title: '羽毛球运动入门', technique: '基础知识' },
    { id: 'lesson-w2', weekNumber: 2, title: '握拍与基本站位', technique: '握拍' },
    { id: 'lesson-w3', weekNumber: 3, title: '正手发高远球', technique: '发球' },
    { id: 'lesson-w4', weekNumber: 4, title: '正手高远球基础', technique: '正手高远球' },
    { id: 'lesson-w5', weekNumber: 5, title: '正手高远球与步法', technique: '正手高远球' },
    { id: 'lesson-w6', weekNumber: 6, title: '基础步法训练', technique: '步法' },
    { id: 'lesson-w7', weekNumber: 7, title: '反手发球技术', technique: '发球' },
    { id: 'lesson-w8', weekNumber: 8, title: '期中考核', technique: '综合' },
    { id: 'lesson-w9', weekNumber: 9, title: '网前挑球技术', technique: '挑球' },
    { id: 'lesson-w10', weekNumber: 10, title: '网前推球技术', technique: '推球' },
    { id: 'lesson-w11', weekNumber: 11, title: '吊球基础', technique: '吊球' },
    { id: 'lesson-w12', weekNumber: 12, title: '综合步法训练', technique: '步法' },
    { id: 'lesson-w13', weekNumber: 13, title: '单打战术基础', technique: '战术' },
    { id: 'lesson-w14', weekNumber: 14, title: '比赛规则与裁判', technique: '规则' },
    { id: 'lesson-w15', weekNumber: 15, title: '双打基础配合', technique: '双打' },
    { id: 'lesson-w16', weekNumber: 16, title: '期末考核', technique: '综合' },
  ]
  for (const l of lessons) {
    await prisma.lesson.upsert({
      where: { id: l.id },
      update: { title: l.title, technique: l.technique },
      create: { ...l, courseId: course.id, objectives: JSON.stringify({ knowledge: '掌握技术要领', skill: '完成标准动作' }) }
    })
  }
  console.log('✅ 课时:', lessons.length, '节')

  // 4. 检查班级
  const classCount = await prisma.class.count()
  if (classCount === 0) {
    console.log('\n🏫 创建班级...')
    const classes = [
      { id: 'class-2024-a', name: '2024羽毛球1班', semester: '2024春' },
      { id: 'class-2024-b', name: '2024羽毛球2班', semester: '2024春' },
      { id: 'class-2024-c', name: '2024羽毛球3班', semester: '2024春' },
      { id: 'class-2024-d', name: '2024羽毛球4班', semester: '2024春' },
    ]
    for (const c of classes) {
      await prisma.class.create({ data: { ...c, teacherId: teacher.id } })
    }
    console.log('✅ 班级创建完成:', classes.length, '个')
  } else {
    console.log('✅ 班级已存在:', classCount, '个')
  }

  // 5. 分配学生到班级
  const students = await prisma.user.findMany({ where: { role: 'STUDENT' } })
  const classes = await prisma.class.findMany()
  console.log('\n👥 分配学生到班级...')
  for (let i = 0; i < students.length; i++) {
    const classIndex = Math.min(Math.floor(i / 26), classes.length - 1)
    await prisma.classStudent.upsert({
      where: { classId_studentId: { classId: classes[classIndex].id, studentId: students[i].id } },
      update: {},
      create: { classId: classes[classIndex].id, studentId: students[i].id }
    })
  }
  console.log('✅ 学生分配完成')

  // 6. 修复学生积分和生成学习数据
  console.log('\n💰 修复学生积分和学习数据...')
  const lessonIds = lessons.map(l => l.id)
  
  for (let i = 0; i < students.length; i++) {
    const student = students[i]
    const isPro = student.username === 'pro'
    const index = parseInt(student.username.replace('student', '')) || 0
    
    // 确定学生类型
    let type = 'average'
    if (isPro) type = 'pro'
    else if (index % 20 < 3) type = 'excellent'
    else if (index % 20 < 9) type = 'good'
    else if (index % 20 < 16) type = 'average'
    else type = 'struggling'

    // 积分
    const pointsMap = { pro: [9999, 15000], excellent: [600, 1100], good: [400, 800], average: [200, 500], struggling: [100, 300] }
    const [minP, maxP] = pointsMap[type]
    const points = minP + Math.floor(Math.random() * (maxP - minP))
    const totalPoints = points + Math.floor(Math.random() * 500)
    
    await prisma.user.update({ where: { id: student.id }, data: { points, totalPoints } })

    // 学习进度
    const completedCount = { pro: 8, excellent: 7, good: 5, average: 4, struggling: 3 }[type]
    const scoreBase = { pro: 88, excellent: 78, good: 65, average: 55, struggling: 42 }[type]
    const skillLevel = { pro: 5, excellent: 4, good: 3, average: 2, struggling: 1 }[type]

    for (let j = 0; j < completedCount && j < lessonIds.length; j++) {
      const lessonId = lessonIds[j]
      const lesson = lessons[j]

      // 学习进度
      await prisma.learningProgress.upsert({
        where: { userId_lessonId: { userId: student.id, lessonId } },
        update: {},
        create: { userId: student.id, lessonId, currentStep: 'SUMMARY', completedSteps: JSON.stringify(['INTRODUCTION', 'OBJECTIVES', 'PRETEST', 'PRACTICE', 'POSTTEST', 'SUMMARY']), stepData: JSON.stringify({}) }
      })

      // 测试记录
      const preScore = Math.min(100, scoreBase + Math.floor(Math.random() * 10) + j * 2)
      const postScore = Math.min(100, preScore + Math.floor(Math.random() * 15) + 5)
      
      const existingPre = await prisma.testRecord.findFirst({ where: { userId: student.id, lessonId, testType: 'PRETEST' } })
      if (!existingPre) {
        await prisma.testRecord.create({ data: { userId: student.id, lessonId, testType: 'PRETEST', score: preScore, answers: JSON.stringify([]) } }).catch(() => {})
        await prisma.testRecord.create({ data: { userId: student.id, lessonId, testType: 'POSTTEST', score: postScore, answers: JSON.stringify([]) } }).catch(() => {})
      }

      // 动作分析
      const existingAnalysis = await prisma.motionAnalysis.findFirst({ where: { userId: student.id, lessonId } })
      if (!existingAnalysis) {
        const issues = isPro ? [] : ['击球点偏低', '转体不充分'].slice(0, type === 'struggling' ? 2 : 1)
        await prisma.motionAnalysis.create({
          data: {
            userId: student.id, lessonId,
            reportData: JSON.stringify({ technique: lesson.technique, score: skillLevel * 20 }),
            analysisResult: JSON.stringify({ technicalLevel: skillLevel, keyIssues: issues, strengths: ['基本姿势正确'] }),
            technicalLevel: Math.min(5, skillLevel + Math.floor(j / 3)),
            keyIssues: JSON.stringify(issues)
          }
        }).catch(() => {})
      }
    }

    if ((i + 1) % 20 === 0) console.log(`  进度: ${i + 1}/${students.length}`)
  }
  console.log('✅ 学习数据修复完成')

  // 7. 检查商城商品
  const itemCount = await prisma.shopItem.count()
  if (itemCount === 0) {
    console.log('\n🛒 创建商城商品...')
    const items = [
      { name: '瑞幸咖啡券', description: '兑换中杯饮品', price: 200, stock: 50, isHot: true, category: 'SNACK' },
      { name: '脉动饮料', description: '500ml运动饮料', price: 50, stock: 100, category: 'SNACK' },
      { name: 'LABUBU盲盒', description: 'POP MART盲盒', price: 800, stock: 10, isHot: true, isNew: true, category: 'GIFT' },
      { name: '运动手环', description: '计步手环', price: 500, stock: 20, category: 'GIFT' },
      { name: '平时分+5卡', description: '期末加5分', price: 1000, stock: 20, isHot: true, category: 'PRIVILEGE' },
      { name: '免跑卡', description: '免一次跑步', price: 1000, stock: 30, isHot: true, category: 'PRIVILEGE' },
    ]
    for (let i = 0; i < items.length; i++) {
      await prisma.shopItem.create({ data: { ...items[i], sortOrder: i } })
    }
    console.log('✅ 商品创建完成')
  } else {
    console.log('✅ 商品已存在:', itemCount, '个')
  }

  // 8. 检查题库
  const questionCount = await prisma.question.count()
  if (questionCount < 10) {
    console.log('\n📝 创建题库...')
    const questions = [
      { technique: '基础知识', questionType: 'SINGLE_CHOICE', content: '羽毛球比赛采用几局几胜制？', options: JSON.stringify(['三局两胜', '五局三胜', '一局定胜负', '七局四胜']), correctAnswer: 'A', difficultyLevel: 1 },
      { technique: '基础知识', questionType: 'SINGLE_CHOICE', content: '羽毛球单打比赛每局多少分？', options: JSON.stringify(['11分', '15分', '21分', '25分']), correctAnswer: 'C', difficultyLevel: 1 },
      { technique: '握拍', questionType: 'SINGLE_CHOICE', content: '正手握拍时，虎口应对准？', options: JSON.stringify(['拍面', '拍柄侧面窄面', '拍柄侧面宽面', '拍框']), correctAnswer: 'B', difficultyLevel: 2 },
      { technique: '正手高远球', questionType: 'SINGLE_CHOICE', content: '正手高远球的击球点应该在？', options: JSON.stringify(['头顶前上方', '身体侧面', '身体后方', '腰部高度']), correctAnswer: 'A', difficultyLevel: 1 },
      { technique: '正手高远球', questionType: 'SINGLE_CHOICE', content: '击球时主要发力部位是？', options: JSON.stringify(['手腕', '大臂', '腰腹核心', '小臂']), correctAnswer: 'C', difficultyLevel: 2 },
      { technique: '发球', questionType: 'SINGLE_CHOICE', content: '发球时击球点不能高于？', options: JSON.stringify(['1.05米', '1.10米', '1.15米', '1.20米']), correctAnswer: 'C', difficultyLevel: 2 },
      { technique: '步法', questionType: 'SINGLE_CHOICE', content: '羽毛球基本步法不包括？', options: JSON.stringify(['并步', '交叉步', '跳步', '滑步']), correctAnswer: 'D', difficultyLevel: 2 },
      { technique: '规则', questionType: 'SINGLE_CHOICE', content: '双打发球时，发球员和接发球员必须？', options: JSON.stringify(['站在对角线位置', '站在同侧', '可以任意站位', '站在中线两侧']), correctAnswer: 'A', difficultyLevel: 2 },
    ]
    for (const q of questions) {
      await prisma.question.create({ data: { ...q, createdBy: teacher.id } }).catch(() => {})
    }
    console.log('✅ 题库创建完成:', questions.length, '题')
  } else {
    console.log('✅ 题库已存在:', questionCount, '题')
  }

  // 9. 检查练习库
  const exerciseCount = await prisma.exercise.count()
  if (exerciseCount < 5) {
    console.log('\n🏋️ 创建练习库...')
    const exercises = [
      { name: '门框挥拍练习', description: '在门框下练习挥拍动作', technique: '正手高远球', difficultyLevel: 1, setsReps: '3x20', keyPoints: JSON.stringify(['击球点在头顶前上方', '手臂伸直']), targetStage: 'GENERALIZATION', createdBy: teacher.id },
      { name: '对墙击球练习', description: '对墙连续击球保持稳定', technique: '正手高远球', difficultyLevel: 2, setsReps: '3x30', keyPoints: JSON.stringify(['保持节奏', '控制力量']), targetStage: 'GENERALIZATION', createdBy: teacher.id },
      { name: '米字步法练习', description: '按米字路线移动', technique: '步法', difficultyLevel: 2, setsReps: '5x3分钟', keyPoints: JSON.stringify(['快速启动', '重心稳定']), targetStage: 'GENERALIZATION', createdBy: teacher.id },
      { name: '发球落点练习', description: '练习发球到指定区域', technique: '发球', difficultyLevel: 2, setsReps: '3x20', keyPoints: JSON.stringify(['动作一致性', '落点准确']), targetStage: 'GENERALIZATION', createdBy: teacher.id },
      { name: '网前挑球练习', description: '练习网前挑球到后场', technique: '挑球', difficultyLevel: 3, setsReps: '3x15', keyPoints: JSON.stringify(['手腕发力', '弧度控制']), targetStage: 'GENERALIZATION', createdBy: teacher.id },
    ]
    for (const e of exercises) {
      await prisma.exercise.create({ data: e }).catch(() => {})
    }
    console.log('✅ 练习库创建完成:', exercises.length, '个')
  } else {
    console.log('✅ 练习库已存在:', exerciseCount, '个')
  }

  console.log('\n✅ 全部数据修复完成!')
}

fixAllData().catch(console.error).finally(() => prisma.$disconnect())
