const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function fixPoints() {
  console.log('🔧 修复学生积分数据...')
  
  const students = await prisma.user.findMany({ where: { role: 'STUDENT' } })
  
  for (const student of students) {
    const isPro = student.username === 'pro'
    const index = parseInt(student.username.replace('student', '')) || 0
    
    let points, totalPoints
    if (isPro) {
      points = 9999
      totalPoints = 15000
    } else if (index % 20 < 3) {
      points = 600 + Math.floor(Math.random() * 400)
      totalPoints = points + Math.floor(Math.random() * 500)
    } else if (index % 20 < 9) {
      points = 400 + Math.floor(Math.random() * 300)
      totalPoints = points + Math.floor(Math.random() * 400)
    } else if (index % 20 < 16) {
      points = 200 + Math.floor(Math.random() * 300)
      totalPoints = points + Math.floor(Math.random() * 300)
    } else {
      points = 100 + Math.floor(Math.random() * 200)
      totalPoints = points + Math.floor(Math.random() * 200)
    }
    
    await prisma.user.update({
      where: { id: student.id },
      data: { points, totalPoints }
    })
  }
  
  console.log('✅ 积分修复完成，共更新', students.length, '个学生')
  
  // 检查商城商品
  const items = await prisma.shopItem.count()
  console.log('📦 商城商品数量:', items)
  
  if (items === 0) {
    console.log('🛒 创建商城商品...')
    const shopItems = [
      { name: '瑞幸咖啡兑换券', description: '可兑换瑞幸任意中杯饮品', price: 200, stock: 50, isHot: true, category: 'SNACK' },
      { name: '脉动饮料', description: '500ml脉动运动饮料', price: 50, stock: 100, category: 'SNACK' },
      { name: 'LABUBU盲盒', description: 'POP MART盲盒', price: 800, stock: 10, isHot: true, isNew: true, category: 'GIFT' },
      { name: '运动手环', description: '简约运动计步手环', price: 500, stock: 20, category: 'GIFT' },
      { name: '平时分+5卡', description: '期末平时分加5分', price: 1000, stock: 20, isHot: true, category: 'PRIVILEGE' },
      { name: '免跑卡', description: '免除一次课外跑步', price: 1000, stock: 30, isHot: true, category: 'PRIVILEGE' },
    ]
    for (let i = 0; i < shopItems.length; i++) {
      await prisma.shopItem.create({ data: { ...shopItems[i], sortOrder: i } })
    }
    console.log('✅ 商城商品创建完成')
  }
}

fixPoints().catch(console.error).finally(() => prisma.$disconnect())
