# 🏸 羽智课堂·AI羽毛球教学系统

智能羽毛球教学平台，支持OBE导向的全过程评价和BOPPPS教学流程。

![羽智课堂](https://img.shields.io/badge/羽智课堂-AI教学系统-blue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📚 文档导航

- 🚀 **[快速开始](./QUICK_START.md)** - 5分钟快速启动项目
- 📋 **[项目交接文档](./PROJECT_HANDOVER.md)** - 完整项目信息（新人必读）
- ✅ **[待办清单](./TODO.md)** - 剩余任务追踪
- 🛠 **[技术栈详解](./TECH_STACK.md)** - 所有技术和依赖说明
- 📖 **[文档索引](./DOCUMENTATION_INDEX.md)** - 所有文档导航

---

## ✨ 功能特点

- 🎯 **双端设计**: 学生端和教师端界面分离，功能互补
- 📊 **数据驱动**: 基于学习行为数据提供个性化建议
- 🔄 **BOPPPS流程**: 导入→目标→前测→训练→后测→总结
- 📈 **三维评价**: 知识、技能、素养全方位评估
- 🤖 **AI智能**: 通义千问驱动的智能问答和动作分析
- 📱 **响应式设计**: 支持桌面端和移动端访问
- 📉 **数据可视化**: 雷达图、折线图、柱状图展示学习数据

## 🛠 技术栈

### 前端
- **Next.js 14** - React全栈框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 原子化CSS
- **Recharts** - 数据可视化
- **Framer Motion** - 动画效果
- **Lucide Icons** - 图标库

### 后端
- **Node.js + Express** - API服务
- **Prisma ORM** - 数据库操作
- **SQLite** - 开发数据库（可切换PostgreSQL）
- **JWT** - 身份认证
- **Zod** - 数据验证

### AI能力
- **通义千问** - 智能问答
- **通义千问VL** - 图片分析

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd kiro
```

2. **安装前端依赖**
```bash
npm install
```

3. **安装后端依赖**
```bash
cd server
npm install
```

4. **配置环境变量**
```bash
# 后端配置
cp server/.env.example server/.env
# 编辑 server/.env 添加 AI API Key（可选）
```

5. **初始化数据库**
```bash
cd server
npx prisma generate
npx prisma db push
npx ts-node src/seed.ts  # 添加测试数据
```

6. **启动开发服务器**
```bash
# 终端1 - 启动后端
cd server
npm run dev

# 终端2 - 启动前端
npm run dev
```

7. **访问应用**
- 前端: http://localhost:3000
- 后端: http://localhost:3001

### 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 教师 | teacher1 | teacher123 |
| 学生 | student1-8 | student123 |

## 📁 项目结构

```
├── src/                    # 前端源码
│   ├── app/               # Next.js App Router
│   │   ├── auth/         # 登录注册页
│   │   ├── student/      # 学生端页面
│   │   ├── teacher/      # 教师端页面
│   │   └── news/         # AI问答页面
│   ├── components/        # React组件
│   │   ├── charts/       # 图表组件
│   │   ├── student/      # 学生端组件
│   │   └── teacher/      # 教师端组件
│   ├── hooks/            # 自定义Hooks
│   ├── lib/              # 工具库
│   └── types/            # 类型定义
├── server/                # 后端源码
│   ├── src/
│   │   ├── routes/       # API路由
│   │   ├── middleware/   # 中间件
│   │   └── utils/        # 工具函数
│   └── prisma/           # 数据库Schema
└── docs/                  # 文档
```

## 🎓 功能模块

### 学生端
- **课程学习**: BOPPPS六步学习流程
- **前测/后测**: 知识掌握度评估
- **技能训练**: 上传动作报告，AI分析生成练习处方
- **学习总结**: 雷达图展示综合能力
- **个人画像**: 成长轨迹记录

### 教师端
- **班级管理**: 多班级切换
- **学情分析**: 数据可视化图表
- **资源管理**: 题库、练习库CRUD
- **教学建议**: AI生成的教学优化建议

### AI功能
- **智能问答**: 羽毛球知识问答
- **动作分析**: 上传图片AI分析动作问题
- **练习推荐**: 个性化练习建议

## 🔧 配置说明

### AI API配置（可选）

在 `server/.env` 中配置：

```env
# 通义千问 API（推荐，中文效果好）
DASHSCOPE_API_KEY=sk-your-api-key

# 或 OpenAI API
OPENAI_API_KEY=sk-your-api-key
```

不配置API Key时，系统会使用本地预设回答。

### 数据库配置

开发环境默认使用SQLite，生产环境建议使用PostgreSQL：

```env
# SQLite（开发）
DATABASE_URL="file:./dev.db"

# PostgreSQL（生产）
DATABASE_URL="postgresql://user:password@localhost:5432/badminton"
```

## 📝 开发命令

```bash
# 前端
npm run dev          # 开发服务器
npm run build        # 构建生产版本
npm run lint         # 代码检查

# 后端
cd server
npm run dev          # 开发服务器
npm run build        # 构建
npx prisma studio    # 数据库管理界面
```

## 🐳 Docker部署

```bash
docker-compose up -d
```

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE)

---

**羽智课堂** - 让羽毛球教学更智能 🏸
