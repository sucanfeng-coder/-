# 🛠 技术栈详解

> 项目使用的所有技术和依赖说明

## 📦 核心技术栈

### 前端

#### 框架与库
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Next.js | 14.0.4 | React 全栈框架 | [docs](https://nextjs.org/docs) |
| React | 18.2.0 | UI 库 | [docs](https://react.dev) |
| TypeScript | 5.3.3 | 类型安全 | [docs](https://www.typescriptlang.org) |

#### UI 与样式
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Tailwind CSS | 3.4.0 | 原子化 CSS | [docs](https://tailwindcss.com) |
| Framer Motion | 12.23.26 | 动画库 | [docs](https://www.framer.com/motion) |
| Lucide React | 0.303.0 | 图标库 | [docs](https://lucide.dev) |

#### 数据可视化
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Recharts | 2.15.4 | 图表库 | [docs](https://recharts.org) |
| D3.js | 7.9.0 | 数据可视化 | [docs](https://d3js.org) |
| react-force-graph-2d | 1.29.0 | 力导向图 | [docs](https://github.com/vasturiano/react-force-graph) |

#### 状态管理与数据获取
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| TanStack Query | 5.17.0 | 数据获取与缓存 | [docs](https://tanstack.com/query) |
| React Hook Form | 7.48.2 | 表单管理 | [docs](https://react-hook-form.com) |
| Zod | 3.22.4 | 数据验证 | [docs](https://zod.dev) |

#### 工具库
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Axios | 1.6.2 | HTTP 客户端 | [docs](https://axios-http.com) |
| date-fns | 3.0.6 | 日期处理 | [docs](https://date-fns.org) |
| clsx | 2.1.1 | 类名合并 | [docs](https://github.com/lukeed/clsx) |
| tailwind-merge | 2.6.0 | Tailwind 类名合并 | [docs](https://github.com/dcastil/tailwind-merge) |

#### 视频播放
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| HLS.js | 1.6.15 | HLS 视频播放 | [docs](https://github.com/video-dev/hls.js) |
| mpegts.js | 1.8.0 | MPEG-TS 播放 | [docs](https://github.com/xqq/mpegts.js) |

#### PWA
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| next-pwa | 5.6.0 | PWA 支持 | [docs](https://github.com/shadowwalker/next-pwa) |

---

### 后端

#### 框架与运行时
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Node.js | 18+ | JavaScript 运行时 | [docs](https://nodejs.org) |
| Express | 4.18.2 | Web 框架 | [docs](https://expressjs.com) |
| TypeScript | 5.9.3 | 类型安全 | [docs](https://www.typescriptlang.org) |

#### 数据库与 ORM
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Prisma | 5.7.1 | ORM | [docs](https://www.prisma.io) |
| SQLite | - | 开发数据库 | [docs](https://www.sqlite.org) |
| PostgreSQL | - | 生产数据库（推荐） | [docs](https://www.postgresql.org) |
| Neo4j | 6.0.1 | 图数据库 | [docs](https://neo4j.com) |
| Redis | 4.6.12 | 缓存 | [docs](https://redis.io) |

#### 认证与安全
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| jsonwebtoken | 9.0.2 | JWT 认证 | [docs](https://github.com/auth0/node-jsonwebtoken) |
| bcryptjs | 2.4.3 | 密码加密 | [docs](https://github.com/dcodeIO/bcrypt.js) |
| helmet | 7.1.0 | 安全头 | [docs](https://helmetjs.github.io) |
| cors | 2.8.5 | CORS 处理 | [docs](https://github.com/expressjs/cors) |

#### 文件处理
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| multer | 1.4.5-lts.1 | 文件上传 | [docs](https://github.com/expressjs/multer) |

#### 日志与监控
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| winston | 3.11.0 | 日志记录 | [docs](https://github.com/winstonjs/winston) |
| morgan | 1.10.0 | HTTP 日志 | [docs](https://github.com/expressjs/morgan) |

#### 工具库
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| axios | 1.6.2 | HTTP 客户端 | [docs](https://axios-http.com) |
| date-fns | 3.0.6 | 日期处理 | [docs](https://date-fns.org) |
| zod | 3.22.4 | 数据验证 | [docs](https://zod.dev) |
| compression | 1.7.4 | 响应压缩 | [docs](https://github.com/expressjs/compression) |
| dotenv | 16.3.1 | 环境变量 | [docs](https://github.com/motdotla/dotenv) |

---

### AI 服务

#### 通义千问（主要）
| 服务 | 用途 | 文档 |
|------|------|------|
| 通义千问 | 智能问答 | [docs](https://dashscope.aliyun.com) |
| 通义千问 VL | 图片分析 | [docs](https://dashscope.aliyun.com) |

#### OpenAI（备选）
| 服务 | 用途 | 文档 |
|------|------|------|
| GPT-4 | 智能问答 | [docs](https://platform.openai.com) |
| GPT-4 Vision | 图片分析 | [docs](https://platform.openai.com) |

---

### 开发工具

#### 测试
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| Jest | 29.7.0 | 测试框架 | [docs](https://jestjs.io) |
| React Testing Library | 14.1.2 | React 测试 | [docs](https://testing-library.com/react) |
| fast-check | 3.15.0 | 属性测试 | [docs](https://fast-check.dev) |
| Supertest | 6.3.3 | API 测试 | [docs](https://github.com/ladjs/supertest) |

#### 代码质量
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| ESLint | 8.56.0 | 代码检查 | [docs](https://eslint.org) |
| Prettier | 3.1.1 | 代码格式化 | [docs](https://prettier.io) |
| TypeScript | 5.3.3 | 类型检查 | [docs](https://www.typescriptlang.org) |

#### 构建工具
| 技术 | 版本 | 用途 | 文档 |
|------|------|------|------|
| PostCSS | 8.4.32 | CSS 处理 | [docs](https://postcss.org) |
| Autoprefixer | 10.4.16 | CSS 前缀 | [docs](https://github.com/postcss/autoprefixer) |
| tsx | 4.21.0 | TypeScript 执行 | [docs](https://github.com/esbuild-kit/tsx) |

---

## 🔧 开发环境配置

### Node.js 版本管理

推荐使用 nvm 管理 Node.js 版本：

```bash
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 安装 Node.js 18
nvm install 18
nvm use 18

# 设置默认版本
nvm alias default 18
```

### 编辑器配置

#### VS Code 推荐插件
```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

#### VS Code 设置
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

---

## 📊 依赖分析

### 前端依赖大小
```
总大小: ~250 MB (node_modules)
生产构建: ~2 MB (gzipped)

主要依赖:
- Next.js: ~50 MB
- React: ~5 MB
- D3.js: ~10 MB
- Recharts: ~8 MB
```

### 后端依赖大小
```
总大小: ~180 MB (node_modules)

主要依赖:
- Prisma: ~40 MB
- Express: ~2 MB
- Neo4j Driver: ~15 MB
```

---

## 🔄 依赖更新策略

### 更新频率
- **主要框架** (Next.js, React): 每季度评估
- **安全补丁**: 立即更新
- **小版本更新**: 每月评估
- **大版本更新**: 谨慎评估，充分测试

### 更新命令
```bash
# 检查过期依赖
npm outdated

# 更新所有依赖到最新兼容版本
npm update

# 更新到最新版本（谨慎使用）
npx npm-check-updates -u
npm install
```

### 安全审计
```bash
# 检查安全漏洞
npm audit

# 自动修复
npm audit fix

# 强制修复（可能破坏兼容性）
npm audit fix --force
```

---

## 🚀 性能优化建议

### 前端优化
1. **代码分割**: 使用 Next.js 动态导入
2. **图片优化**: 使用 Next.js Image 组件
3. **字体优化**: 使用 next/font
4. **缓存策略**: 使用 TanStack Query
5. **懒加载**: 非关键组件延迟加载

### 后端优化
1. **数据库索引**: 为常用查询添加索引
2. **查询优化**: 使用 Prisma 的 select 和 include
3. **缓存**: 使用 Redis 缓存热数据
4. **连接池**: 配置数据库连接池
5. **压缩**: 使用 compression 中间件

---

## 📚 学习资源

### 官方文档
- [Next.js 文档](https://nextjs.org/docs)
- [React 文档](https://react.dev)
- [Prisma 文档](https://www.prisma.io/docs)
- [TypeScript 文档](https://www.typescriptlang.org/docs)

### 教程与指南
- [Next.js 学习课程](https://nextjs.org/learn)
- [React 官方教程](https://react.dev/learn)
- [Prisma 快速开始](https://www.prisma.io/docs/getting-started)

### 社区资源
- [Next.js GitHub](https://github.com/vercel/next.js)
- [React GitHub](https://github.com/facebook/react)
- [Prisma GitHub](https://github.com/prisma/prisma)

---

**最后更新**: 2026-01-16
