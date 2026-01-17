# 👥 4人团队任务分配方案

> 并行开发，1周完成所有高优先级任务

---

## 📊 团队配置

### 人员角色

| 成员 | 角色 | 技能要求 | 工作量 |
|------|------|---------|--------|
| **开发者 A** | 后端安全专家 | Node.js, Express, 安全 | 14h |
| **开发者 B** | 后端性能专家 | 数据库, Prisma, Redis | 10h |
| **开发者 C** | 前端优化专家 | Next.js, React, 图片优化 | 4h |
| **开发者 D** | 文档与测试 | 技术写作, 测试 | 4h |

---

## 🎯 任务分配详情

### 👤 开发者 A：后端安全（最关键）

**总工时**: 14 小时  
**优先级**: 🔴 最高

#### 任务 1: 授权检查 (RBAC) - 8小时

**文件位置**:
```
server/src/middleware/authorization.ts  (新建)
server/src/middleware/auth.ts           (修改)
server/src/routes/*.ts                  (修改)
```

**详细子任务**:

**Day 1 (4h)**: 基础 RBAC 系统
- [ ] 创建 `authorization.ts` 中间件
- [ ] 定义角色枚举 (student, teacher, admin)
- [ ] 实现权限检查函数
- [ ] 创建装饰器/工具函数

```typescript
// 需要实现的核心函数
export enum Role {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin'
}

export function requireRole(roles: Role[]) {
  // 返回中间件函数
}

export function requireOwnership(resourceType: string) {
  // 检查资源所有权
}
```

**Day 2 (4h)**: API 端点保护
- [ ] 保护教师端 API (`/api/teaching-cockpit/*`)
- [ ] 保护学生端 API（所有权检查）
- [ ] 保护管理员 API（如果有）
- [ ] 编写单元测试

**需要保护的端点**:
```typescript
// 教师专用
GET  /api/teaching-cockpit/class/:classId
GET  /api/teaching-cockpit/heatmap/:classId
GET  /api/teaching-cockpit/student/:studentId
POST /api/teaching-cockpit/lesson-prep
GET  /api/teaching-cockpit/resources

// 学生专用（需要所有权检查）
GET  /api/ai-coach/history/:studentId
GET  /api/growth-portfolio/:studentId
GET  /api/gamified-learning/progress/:studentId
```

---

#### 任务 2: 安全加固 - 6小时

**文件位置**:
```
server/src/middleware/security.ts       (新建)
server/src/middleware/rate-limit.ts     (新建)
server/src/index.ts                     (修改)
```

**Day 3 (3h)**: 安全头与 CSRF
- [ ] 配置 Helmet 安全头
- [ ] 实现 CSRF 令牌生成
- [ ] 实现 CSRF 令牌验证
- [ ] XSS 防护配置

```typescript
// 需要实现
import helmet from 'helmet'
import csrf from 'csurf'

// Helmet 配置
app.use(helmet({
  contentSecurityPolicy: { ... },
  hsts: { ... }
}))

// CSRF 保护
const csrfProtection = csrf({ cookie: true })
```

**Day 3 (3h)**: 速率限制
- [ ] 实现全局速率限制
- [ ] 实现敏感端点速率限制
- [ ] 实现 IP 黑名单（可选）
- [ ] 编写测试

```typescript
// 需要实现不同级别的限制
- 全局: 100 req/15min
- 登录: 5 req/15min
- API: 50 req/15min
```

**交付物**:
- ✅ 完整的 RBAC 系统
- ✅ 所有 API 端点受保护
- ✅ 安全头配置
- ✅ CSRF 保护
- ✅ 速率限制
- ✅ 单元测试

**参考文档**:
- `PROJECT_HANDOVER.md` - 安全实现章节
- `.kiro/specs/badminton-platform-architecture/design.md` - 错误处理

---

### 👤 开发者 B：后端性能优化

**总工时**: 10 小时  
**优先级**: 🔴 高

#### 任务 1: 数据库查询优化 - 6小时

**文件位置**:
```
server/prisma/schema.prisma             (修改)
server/src/routes/*.ts                  (优化查询)
server/src/utils/cache.ts               (新建，可选)
```

**Day 1 (3h)**: 添加数据库索引
- [ ] 分析慢查询
- [ ] 为 Student 表添加索引
- [ ] 为 LearningActivity 表添加索引
- [ ] 为其他高频查询表添加索引
- [ ] 运行迁移

```prisma
// 需要添加的索引
model Student {
  // ... 现有字段
  @@index([email])
  @@index([classId])
  @@index([createdAt])
}

model LearningActivity {
  // ... 现有字段
  @@index([studentId, activityType])
  @@index([studentId, createdAt])
  @@index([createdAt])
}

model CourseProgress {
  @@index([studentId, topicId])
  @@index([studentId, completed])
}

model MovementAnalysis {
  @@index([studentId, createdAt])
}
```

**Day 1 (3h)**: 优化 Prisma 查询
- [ ] 使用 `select` 减少数据传输
- [ ] 使用 `include` 优化关联查询
- [ ] 批量查询优化
- [ ] 性能测试验证

```typescript
// 优化前
const student = await prisma.student.findUnique({
  where: { id }
})

// 优化后
const student = await prisma.student.findUnique({
  where: { id },
  select: {
    id: true,
    name: true,
    email: true,
    // 只选择需要的字段
  }
})
```

---

#### 任务 2: Redis 缓存（可选）- 4小时

**文件位置**:
```
server/src/utils/cache.ts               (新建)
server/src/utils/redis.ts               (已存在，增强)
server/src/routes/*.ts                  (添加缓存)
```

**Day 2 (2h)**: 缓存基础设施
- [ ] 配置 Redis 连接
- [ ] 创建缓存工具函数
- [ ] 实现缓存键生成策略
- [ ] 实现缓存失效策略

```typescript
// 需要实现
export class CacheService {
  async get<T>(key: string): Promise<T | null>
  async set(key: string, value: any, ttl?: number): Promise<void>
  async del(key: string): Promise<void>
  async invalidatePattern(pattern: string): Promise<void>
}
```

**Day 2 (2h)**: 应用缓存
- [ ] 缓存学生档案数据
- [ ] 缓存班级概览数据
- [ ] 缓存课程结构数据
- [ ] 测试缓存效果

**缓存策略**:
```typescript
// 不同数据的 TTL
- 学生基本信息: 1小时
- 班级数据: 30分钟
- 课程结构: 24小时
- 学习进度: 5分钟
```

**交付物**:
- ✅ 数据库索引优化
- ✅ Prisma 查询优化
- ✅ Redis 缓存（可选）
- ✅ 性能测试报告

**参考文档**:
- `PROJECT_HANDOVER.md` - 性能优化章节
- `TECH_STACK.md` - Redis 配置

---

### 👤 开发者 C：前端优化

**总工时**: 4 小时  
**优先级**: 🟡 中

#### 任务 1: 图片优化 - 4小时

**文件位置**:
```
所有使用 <img> 标签的组件
next.config.js                          (修改)
```

**Day 1 (2h)**: 替换 Image 组件
- [x] 搜索所有 `<img>` 标签
- [x] 替换为 Next.js `<Image>`
- [x] 配置图片尺寸
- [x] 添加懒加载

**需要修改的文件**:
```bash
# 搜索所有使用 img 的文件
grep -r "<img" src/components/
grep -r "<img" src/app/

# 主要文件
src/components/student/achievement-badge.tsx
src/components/teacher/cockpit-dashboard.tsx
src/app/student/ai-coach/page.tsx
# ... 等等
```

**替换示例**:
```typescript
// 替换前
<img src={imageUrl} alt="description" />

// 替换后
import Image from 'next/image'

<Image 
  src={imageUrl}
  alt="description"
  width={500}
  height={300}
  loading="lazy"
  placeholder="blur"
/>
```

**Day 1 (2h)**: 配置与测试
- [x] 配置 `next.config.js` 图片域名
- [x] 测试图片加载
- [x] 性能对比测试
- [x] 修复问题

```javascript
// next.config.js
module.exports = {
  images: {
    domains: ['localhost', 'your-cdn-domain.com'],
    formats: ['image/avif', 'image/webp'],
  }
}
```

**交付物**:
- ✅ 所有 `<img>` 替换为 `<Image>`
- ✅ 图片懒加载配置
- ✅ 性能提升报告

**参考文档**:
- Next.js Image 文档: https://nextjs.org/docs/api-reference/next/image

---

### 👤 开发者 D：文档与集成

**总工时**: 4 小时  
**优先级**: 🟡 中

#### 任务 1: 向后兼容层 - 2小时

**文件位置**:
```
server/src/middleware/backward-compatibility.ts  (新建)
server/src/index.ts                              (修改)
```

**Day 1 (2h)**: API 兼容中间件
- [ ] 创建兼容性中间件
- [ ] 映射旧端点到新端点
- [ ] 测试旧 API 调用
- [ ] 编写文档

```typescript
// 需要实现的映射
const apiMapping = {
  // 旧端点 -> 新端点
  '/api/old/student/:id': '/api/growth-portfolio/:id',
  '/api/old/teacher/class': '/api/teaching-cockpit/class/:classId',
  // ... 更多映射
}
```

---

#### 任务 2: 部署文档 - 2小时

**文件位置**:
```
docs/DEPLOYMENT.md                      (新建)
```

**Day 1 (2h)**: 编写部署文档
- [ ] 部署流程步骤
- [ ] 环境变量配置指南
- [ ] 数据库迁移步骤
- [ ] 回滚程序
- [ ] 监控配置
- [ ] 故障排查

**文档结构**:
```markdown
# 部署文档

## 1. 环境准备
- Node.js 版本
- 数据库配置
- Redis 配置（可选）

## 2. 部署步骤
- 克隆代码
- 安装依赖
- 配置环境变量
- 数据库迁移
- 构建项目
- 启动服务

## 3. Docker 部署
- docker-compose 配置
- 启动命令
- 日志查看

## 4. 回滚程序
- 回滚步骤
- 数据库回滚

## 5. 监控与日志
- 日志位置
- 监控指标
- 告警配置

## 6. 故障排查
- 常见问题
- 解决方案
```

**交付物**:
- ✅ 向后兼容中间件
- ✅ 完整部署文档

**参考文档**:
- `PROJECT_HANDOVER.md` - 部署指南章节

---

## 📅 时间线（1周完成）

### 并行开发时间表

```
周一 (Day 1)
├─ 开发者 A: RBAC 基础系统 (4h)
├─ 开发者 B: 数据库索引 (3h)
├─ 开发者 C: 图片组件替换 (2h)
└─ 开发者 D: 向后兼容 (2h)

周二 (Day 2)
├─ 开发者 A: API 端点保护 (4h)
├─ 开发者 B: 查询优化 (3h)
├─ 开发者 C: 图片配置测试 (2h)
└─ 开发者 D: 部署文档 (2h)

周三 (Day 3)
├─ 开发者 A: 安全头与 CSRF (3h)
├─ 开发者 B: Redis 缓存基础 (2h)
└─ 集成测试准备

周四 (Day 4)
├─ 开发者 A: 速率限制 (3h)
├─ 开发者 B: 应用缓存 (2h)
└─ 集成测试

周五 (Day 5)
└─ 全员: 集成测试、修复问题、代码审查
```

---

## 🔄 协作流程

### Git 分支策略

```bash
main (生产分支)
  ↓
develop (开发分支)
  ↓
├─ feature/rbac-authorization      (开发者 A)
├─ feature/security-hardening      (开发者 A)
├─ feature/database-optimization   (开发者 B)
├─ feature/redis-cache             (开发者 B)
├─ feature/image-optimization      (开发者 C)
├─ feature/backward-compatibility  (开发者 D)
└─ feature/deployment-docs         (开发者 D)
```

### 工作流程

1. **每日站会** (15分钟)
   - 昨天完成了什么
   - 今天计划做什么
   - 遇到什么问题

2. **代码提交规范**
   ```bash
   # 创建功能分支
   git checkout -b feature/task-name
   
   # 提交代码
   git add .
   git commit -m "feat(scope): description"
   
   # 推送到远程
   git push origin feature/task-name
   
   # 创建 Pull Request
   ```

3. **代码审查**
   - 每个 PR 至少 1 人审查
   - 通过后合并到 develop
   - 测试通过后合并到 main

4. **冲突处理**
   - 开发者 A 和 B 可能在 `server/src/index.ts` 冲突
   - 开发者 C 独立工作，无冲突
   - 开发者 D 独立工作，无冲突

---

## 📋 第一阶段检查清单 ✅ 已完成

### 开发者 A
- [x] RBAC 中间件完成
- [x] API 端点保护完成
- [x] 安全头配置完成
- [x] CSRF 保护完成
- [x] 速率限制完成

### 开发者 B
- [x] 数据库索引添加
- [x] Prisma 查询优化
- [x] Redis 缓存实现

### 开发者 C
- [x] 所有 img 替换完成
- [x] next.config.js 配置

### 开发者 D
- [x] 向后兼容中间件完成
- [x] 部署文档完成

---

## 🔄 第二阶段：测试验证与完善 (第2周)

> **阶段目标**: 验证已实现的测试 + 完成低优先级任务  
> **预计工期**: 3-4天  
> **总工时**: 23小时（低优先级）+ 验证时间  
> **详细任务**: 📋 [查看详细任务分配](./docs/PHASE2_TASK_DETAILS.md)

---

### 👤 开发者 A：基础设施测试 (8h) ✅ 已完成

**任务**: 完成基础设施属性测试

| Day | 任务 | 工时 | 文件 | 状态 |
|-----|------|------|------|------|
| 1 | 请求路由属性测试 | 2h | `server/src/test/routing.property.test.ts` | ✅ |
| 1 | API 授权属性测试 | 2h | `server/src/test/api-auth.property.test.ts` | ✅ |
| 2 | 错误处理测试 | 2h | `server/src/test/error-handling.property.test.ts` | ✅ |
| 2 | 错误处理一致性测试 | 2h | `server/src/test/error-consistency.property.test.ts` | ✅ |

**详细子任务**:
```typescript
// 1. 请求路由测试
- [x] 验证所有路由正确响应
- [x] 验证 404 处理
- [x] 验证路由参数解析

// 2. API 授权测试
- [x] 验证未认证请求被拒绝
- [x] 验证角色权限正确
- [x] 验证资源所有权检查

// 3. 错误处理测试
- [x] 验证错误响应格式一致
- [x] 验证错误码正确
- [x] 验证错误消息安全（不泄露敏感信息）

// 4. 错误处理一致性测试
- [x] 验证所有端点错误格式统一
- [x] 验证验证错误返回 400
- [x] 验证认证错误返回 401
- [x] 验证授权错误返回 403
```

**交付物**:
- ✅ 4 个属性测试文件
- ✅ 75 个测试全部通过
- ✅ 测试覆盖率报告

**完成日期**: 2026-01-16

---


### 👤 开发者 B：验证属性测试 + 性能测试 (8h) ✅ 已完成

**任务**: 运行并验证已实现的属性测试 + 性能基准测试

| Day | 任务 | 工时 | 命令 |
|-----|------|------|------|
| 1 | 运行所有属性测试 | 2h | `cd server && npm test` |
| 1 | 修复失败的测试 | 2h | - |
| 2 | 创建性能基准测试 | 2h | `server/src/scripts/performance-benchmark.ts` |
| 2 | 运行性能测试并记录结果 | 2h | - |

**详细子任务**:
```bash
# 1. 运行属性测试
cd server
npm test -- --testPathPattern="property"

# 2. 查看测试覆盖率
npm test -- --coverage

# 3. 运行性能基准测试
npx ts-node src/scripts/performance-benchmark.ts
```

**性能测试指标**:
```typescript
// 需要测试的端点
- GET /api/growth-portfolio/:studentId - 目标 < 200ms
- GET /api/teaching-cockpit/heatmap/:classId - 目标 < 500ms
- GET /api/course-learning/structure - 目标 < 300ms
- POST /api/ai-coach/chat - 目标 < 1000ms
```

**交付物**:
- ✅ 所有属性测试通过
- ✅ 性能基准测试脚本
- ✅ 性能测试报告

---

### 👤 开发者 C：验证 E2E 测试 + 导航测试 (7h)

**任务**: 运行并验证 E2E 测试 + 完成导航属性测试

| Day | 任务 | 工时 | 命令 |
|-----|------|------|------|
| 1 | 运行学生端 E2E 测试 | 2h | `npx playwright test e2e/student/` |
| 1 | 修复失败的测试 | 2h | - |
| 2 | 导航属性测试 | 2h | `src/lib/__tests__/navigation.property.test.ts` |
| 2 | 优雅降级测试 | 1h | `src/lib/__tests__/graceful-degradation.test.ts` |

**详细子任务**:
```bash
# 1. 运行 E2E 测试
npx playwright test

# 2. 查看测试报告
npx playwright show-report

# 3. 运行特定测试
npx playwright test e2e/student/navigation.spec.ts
```

**导航测试内容**:
```typescript
// 需要测试的导航场景
- [x] 学生门户所有链接可访问
- [x] 面包屑导航正确
- [x] 返回按钮正常工作
- [x] 深层链接直接访问
- [x] 404 页面正确显示
```

**交付物**:
- ✅ 所有 E2E 测试通过
- ✅ 导航属性测试
- ✅ 优雅降级测试
- ✅ Playwright 测试报告

---

### 👤 开发者 D：验证教师端 E2E + 测试报告 (8h) ✅ 已完成

**任务**: 运行教师端 E2E 测试 + 编写完整测试报告

| Day | 任务 | 工时 | 文件 | 状态 |
|-----|------|------|------|------|
| 1 | 运行教师端 E2E 测试 | 2h | `e2e/teacher/dashboard.spec.ts` | ✅ |
| 1 | 跨浏览器测试 | 2h | `e2e/cross-browser.spec.ts` | ✅ |
| 2 | 向后兼容测试 | 2h | `server/src/test/backward-compat.test.ts` | ✅ |
| 2 | 编写测试报告 | 2h | `docs/TEST_REPORT.md` | ✅ |

**详细子任务**:
```bash
# 1. 运行教师端测试
npx playwright test e2e/teacher/

# 2. 跨浏览器测试
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# 3. 生成测试报告
npx playwright test --reporter=html
```

**向后兼容测试内容**:
```typescript
// 需要测试的旧 API 端点
- [x] /api/old/student/:id → /api/growth-portfolio/:id
- [x] /api/old/teacher/class/:classId → /api/teaching-cockpit/class/:classId
- [x] /api/old/ai/chat → /api/ai-coach/chat
- [x] 验证废弃警告响应头
```

**测试报告内容**:
```markdown
# 测试报告

## 1. 测试概览
- 总测试数
- 通过率
- 覆盖率

## 2. 单元测试结果
## 3. 属性测试结果
## 4. E2E 测试结果
## 5. 性能测试结果
## 6. 问题与建议
```

**交付物**:
- ✅ 教师端 E2E 测试通过
- ✅ 跨浏览器测试通过
- ✅ 向后兼容测试
- ✅ 完整测试报告 `docs/TEST_REPORT.md`

---

## 🎯 成功标准

### 第1周结束时 ✅ 已达成

**功能完成度**:
- ✅ 所有高优先级任务完成
- ✅ 代码审查通过
- ✅ 文档完善

**可部署状态**:
- ✅ 可以安全部署到生产环境
- ✅ 有完整的部署文档
- ✅ 有回滚方案

### 第2周结束时

**测试完成度**:
- [x] 属性测试覆盖所有核心模块
- [x] E2E 测试覆盖关键流程
- [x] 测试覆盖率 ≥ 80%
- [x] 性能指标达标

---

## 💡 风险与应对

### 潜在风险

1. **开发者 A 任务最重（14h）**
   - 应对: 如果进度慢，开发者 D 可以协助测试
   
2. **代码冲突**
   - 应对: 每天同步 develop 分支，及时解决冲突
   
3. **Redis 可选任务**
   - 应对: 如果时间不够，可以跳过 Redis 缓存

4. **测试时间不足**
   - 应对: 周五全员参与测试和修复

---

## 📞 沟通渠道

### 日常沟通
- **即时消息**: 团队群聊
- **代码审查**: GitHub Pull Request
- **问题追踪**: GitHub Issues
- **文档协作**: 项目 Wiki

### 紧急情况
- **阻塞问题**: 立即在群里 @相关人员
- **技术难题**: 组织临时讨论会
- **进度延误**: 及时调整任务分配

---

## 📊 进度追踪

使用 `TODO.md` 追踪进度，每天更新：

```markdown
### 1. 授权检查
- [x] 创建 authorization.ts
- [x] 定义角色枚举
- [x] 实现权限检查
- **负责人**: 开发者 A
- **状态**: ✅ 已完成
```

---

**创建日期**: 2026-01-16  
**第一阶段完成**: 2026-01-16 ✅  
**第二阶段预计完成**: 2026-01-20  
**团队规模**: 4人  
**总工时**: 第一阶段 32h + 第二阶段 59h = 91h

