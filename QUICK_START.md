# 🚀 快速开始指南

> 5 分钟快速启动羽智课堂项目

## 📋 前置要求

- Node.js 18+
- npm 9+

## ⚡ 快速启动

### 1. 安装依赖

```bash
# 前端
npm install

# 后端
cd server && npm install
```

### 2. 配置环境

```bash
# 后端环境变量
cd server
cp .env.example .env
```

编辑 `server/.env`（可选，使用默认配置即可启动）：
```env
PORT=3001
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET=your-secret-key
```

### 3. 初始化数据库

```bash
cd server
npx prisma generate
npx prisma db push
npm run seed
```

### 4. 启动服务

```bash
# 终端 1 - 后端
cd server
npm run dev

# 终端 2 - 前端
npm run dev
```

### 5. 访问应用

- 🌐 前端: http://localhost:3000
- 🔌 后端: http://localhost:3001

## 👤 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 教师 | teacher1 | teacher123 |
| 学生 | student1 | student123 |

## 📚 下一步

- 查看 [PROJECT_HANDOVER.md](./PROJECT_HANDOVER.md) 了解完整项目信息
- 查看 [README.md](./README.md) 了解功能特性
- 查看 `.kiro/specs/` 了解详细规范

## 🐛 常见问题

**Q: 端口被占用？**
```bash
# 修改端口
# 前端: 在 package.json 中修改 dev 脚本
# 后端: 在 server/.env 中修改 PORT
```

**Q: 数据库错误？**
```bash
cd server
rm -rf prisma/dev.db
npx prisma db push
npm run seed
```

**Q: 依赖安装失败？**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📞 需要帮助？

查看完整文档: [PROJECT_HANDOVER.md](./PROJECT_HANDOVER.md)
