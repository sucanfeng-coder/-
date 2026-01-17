# 📋 第二阶段详细任务分配

> **阶段目标**: 测试验证与完善  
> **预计工期**: 3天  
> **总工时**: 31小时  
> **开始日期**: 2026-01-17

---

## 👤 开发者 A：基础设施测试

**总工时**: 8 小时  
**技能要求**: Jest, TypeScript, Express 中间件  
**优先级**: 🔴 高

### 任务 A.1: 请求路由属性测试 (2h)

**目标**: 验证所有 API 路由正确响应

**文件位置**:
```
server/src/test/routing.property.test.ts  (新建)
```

**具体要求**:
1. 使用 fast-check 生成随机路由路径
2. 验证已注册路由返回正确状态码
3. 验证未注册路由返回 404
4. 验证路由参数正确解析

**测试用例**:
```typescript
// 需要测试的场景
- 有效路由返回 200/201
- 无效路由返回 404
- 带参数路由 /api/student/:id 正确解析 id
- 查询参数正确传递
```

**验收标准**:
- [ ] 测试文件创建完成
- [ ] 至少 5 个属性测试用例
- [ ] 所有测试通过
- [ ] 覆盖主要 API 端点

**参考文件**:
- `server/src/index.ts` - 路由注册
- `server/src/routes/*.ts` - 各模块路由

---

### 任务 A.2: API 授权属性测试 (2h)

**目标**: 验证授权中间件正确工作

**文件位置**:
```
server/src/test/api-auth.property.test.ts  (新建)
```

**具体要求**:
1. 验证未认证请求被拒绝 (401)
2. 验证无权限请求被拒绝 (403)
3. 验证角色权限正确匹配
4. 验证资源所有权检查

**测试用例**:
```typescript
// 需要测试的场景
- 无 token 请求 → 401
- 无效 token 请求 → 401
- 学生访问教师 API → 403
- 教师访问学生 API → 403 (非自己班级)
- 学生访问自己数据 → 200
- 学生访问他人数据 → 403
```

**验收标准**:
- [ ] 测试文件创建完成
- [ ] 覆盖所有角色组合
- [ ] 覆盖所有受保护端点
- [ ] 所有测试通过

**参考文件**:
- `server/src/middleware/authorization.ts`
- `server/src/middleware/__tests__/authorization.test.ts`

---

### 任务 A.3: 错误处理测试 (2h)

**目标**: 验证错误响应格式一致

**文件位置**:
```
server/src/test/error-handling.property.test.ts  (新建)
```

**具体要求**:
1. 验证所有错误响应包含 `success: false`
2. 验证错误响应包含 `error` 对象
3. 验证错误码正确 (400/401/403/404/500)
4. 验证错误消息不泄露敏感信息

**测试用例**:
```typescript
// 错误响应格式
{
  success: false,
  error: {
    code: string,
    message: string
  }
}

// 需要测试的场景
- 验证错误返回 400 + 具体字段
- 认证错误返回 401
- 授权错误返回 403
- 资源不存在返回 404
- 服务器错误返回 500 (不暴露堆栈)
```

**验收标准**:
- [ ] 测试文件创建完成
- [ ] 验证错误格式一致性
- [ ] 验证敏感信息不泄露
- [ ] 所有测试通过

**参考文件**:
- `server/src/middleware/error-handler.ts`
- `server/src/utils/errors.ts`

---

### 任务 A.4: 错误处理一致性测试 (2h)

**目标**: 验证所有端点错误处理一致

**文件位置**:
```
server/src/test/error-consistency.property.test.ts  (新建)
```

**具体要求**:
1. 遍历所有 API 端点
2. 发送无效请求
3. 验证错误响应格式统一
4. 验证 HTTP 状态码正确

**测试用例**:
```typescript
// 需要测试的端点
const endpoints = [
  '/api/growth-portfolio/:id',
  '/api/teaching-cockpit/class/:classId',
  '/api/ai-coach/chat',
  '/api/gamified-learning/progress/:studentId',
  '/api/course-learning/structure'
]

// 每个端点测试
- 缺少必填参数 → 400
- 无效参数类型 → 400
- 资源不存在 → 404
```

**验收标准**:
- [ ] 测试文件创建完成
- [ ] 覆盖所有主要端点
- [ ] 错误格式 100% 一致
- [ ] 所有测试通过

---


### 开发者 A 交付物清单 ✅ 已完成

| 文件 | 状态 | 测试数 |
|------|------|--------|
| `routing.property.test.ts` | ✅ | 15 |
| `api-auth.property.test.ts` | ✅ | 17 |
| `error-handling.property.test.ts` | ✅ | 23 |
| `error-consistency.property.test.ts` | ✅ | 20 |

**总测试数**: 75 个测试全部通过
**完成日期**: 2026-01-16

**运行命令**:
```bash
cd server
npm test -- --testPathPattern="routing|api-auth|error"
```


---

## 👤 开发者 B：属性测试 + 性能测试

**总工时**: 8 小时  
**技能要求**: Jest, fast-check, 性能测试  
**优先级**: 🔴 高

### 任务 B.1: 运行所有属性测试 (2h)

**目标**: 验证已实现的属性测试全部通过

**具体要求**:
1. 运行所有 `*.property.test.ts` 文件
2. 记录测试结果
3. 分析失败原因

**执行步骤**:
```bash
# 1. 进入 server 目录
cd server

# 2. 运行属性测试
npm test -- --testPathPattern="property" --verbose

# 3. 生成覆盖率报告
npm test -- --testPathPattern="property" --coverage
```

**已有属性测试文件**:
```
server/src/test/
├── ai-coach.property.test.ts
├── authorization.property.test.ts
├── course-learning.property.test.ts
├── gamified-learning.property.test.ts
├── growth-portfolio.property.test.ts
└── security.property.test.ts

server/src/services/__tests__/
├── correction.property.test.ts
├── learning-path.property.test.ts
├── lesson-skill.property.test.ts
├── recommendation-data.property.test.ts
├── skill-graph.property.test.ts
└── sync.property.test.ts
```

**验收标准**:
- [ ] 所有属性测试运行完成
- [ ] 记录通过/失败数量
- [ ] 失败测试有详细分析

---

### 任务 B.2: 修复失败的测试 (2h)

**目标**: 修复所有失败的属性测试

**具体要求**:
1. 分析每个失败测试的原因
2. 判断是测试问题还是代码问题
3. 修复问题并重新运行

**修复策略**:
```
失败原因分析:
1. 测试逻辑错误 → 修改测试
2. 代码 bug → 修改代码
3. 边界条件 → 添加边界处理
4. 异步问题 → 添加 await/超时
```

**验收标准**:
- [ ] 所有失败测试已分析
- [ ] 修复方案已记录
- [ ] 修复后测试通过

---

### 任务 B.3: 创建性能基准测试 (2h)

**目标**: 建立 API 性能基准

**文件位置**:
```
server/src/scripts/performance-benchmark.ts  (已存在，需完善)
```

**具体要求**:
1. 测试关键 API 端点响应时间
2. 测试并发请求处理能力
3. 记录基准数据

**测试端点和目标**:
```typescript
const benchmarks = [
  { endpoint: 'GET /api/growth-portfolio/:id', target: 200 },
  { endpoint: 'GET /api/teaching-cockpit/heatmap/:classId', target: 500 },
  { endpoint: 'GET /api/course-learning/structure', target: 300 },
  { endpoint: 'POST /api/ai-coach/chat', target: 1000 },
  { endpoint: 'GET /api/gamified-learning/progress/:studentId', target: 200 }
]
// target 单位: 毫秒
```

**验收标准**:
- [ ] 性能测试脚本完善
- [ ] 覆盖 5+ 关键端点
- [ ] 包含并发测试

---

### 任务 B.4: 运行性能测试并记录结果 (2h)

**目标**: 执行性能测试并生成报告

**具体要求**:
1. 运行性能基准测试
2. 记录各端点响应时间
3. 对比目标值
4. 生成性能报告

**执行步骤**:
```bash
# 1. 确保后端服务运行
cd server && npm run dev

# 2. 运行性能测试
npx ts-node src/scripts/performance-benchmark.ts

# 3. 记录结果到报告
```

**报告格式**:
```markdown
# 性能测试报告

## 测试环境
- 日期: 2026-01-17
- 机器: MacBook Pro M1
- Node.js: v18.x

## 测试结果

| 端点 | 目标 | 实际 | 状态 |
|------|------|------|------|
| GET /api/growth-portfolio/:id | 200ms | ?ms | ✅/❌ |
| ... | ... | ... | ... |

## 并发测试
- 10 并发: ?ms 平均响应
- 50 并发: ?ms 平均响应
- 100 并发: ?ms 平均响应
```

**验收标准**:
- [ ] 性能测试执行完成
- [ ] 性能报告生成
- [ ] 所有端点达标或有优化建议

---

### 开发者 B 交付物清单

| 交付物 | 状态 |
|--------|------|
| 属性测试运行报告 | ❌ |
| 失败测试修复记录 | ❌ |
| 性能基准测试脚本 | ❌ |
| 性能测试报告 | ❌ |

**运行命令**:
```bash
# 属性测试
cd server && npm test -- --testPathPattern="property"

# 性能测试
cd server && npx ts-node src/scripts/performance-benchmark.ts
```

---

## 👤 开发者 C：E2E 测试 + 导航测试

**总工时**: 7 小时  
**技能要求**: Playwright, E2E 测试  
**优先级**: 🟡 中

### 任务 C.1: 运行学生端 E2E 测试 (2h)

**目标**: 验证学生端 E2E 测试通过

**具体要求**:
1. 启动前后端服务
2. 运行学生端 E2E 测试
3. 记录测试结果

**执行步骤**:
```bash
# 1. 启动后端 (终端1)
cd server && npm run dev

# 2. 启动前端 (终端2)
npm run dev

# 3. 运行 E2E 测试 (终端3)
npx playwright test e2e/student/

# 4. 查看报告
npx playwright show-report
```

**已有测试文件**:
```
e2e/student/
├── ai-coach.spec.ts
├── course-learning.spec.ts
├── gamified-learning.spec.ts
├── growth-portfolio.spec.ts
└── navigation.spec.ts
```

**验收标准**:
- [ ] 所有学生端 E2E 测试运行
- [ ] 记录通过/失败数量
- [ ] 生成 Playwright 报告

---

### 任务 C.2: 修复失败的测试 (2h)

**目标**: 修复学生端 E2E 测试失败

**具体要求**:
1. 分析失败原因
2. 修复测试或代码
3. 重新运行验证

**常见失败原因**:
```
1. 选择器变化 → 更新选择器
2. 超时 → 增加等待时间
3. 数据问题 → 确保测试数据存在
4. 异步问题 → 添加 waitFor
```

**验收标准**:
- [ ] 失败测试已分析
- [ ] 修复完成
- [ ] 重新运行通过

---

### 任务 C.3: 导航属性测试 (2h)

**目标**: 验证学生端导航正确

**文件位置**:
```
src/lib/__tests__/navigation.property.test.ts  (新建)
```

**具体要求**:
1. 验证所有导航链接可访问
2. 验证面包屑导航正确
3. 验证返回按钮正常
4. 验证深层链接直接访问

**测试用例**:
```typescript
// 学生端导航路径
const studentRoutes = [
  '/student',
  '/student/ai-coach',
  '/student/gamified-learning',
  '/student/growth-portfolio',
  '/student/course-learning',
  '/student/shop',
  '/student/leaderboard'
]

// 需要测试
- 每个路由可访问
- 导航菜单高亮正确
- 面包屑显示正确
- 返回按钮工作正常
```

**验收标准**:
- [ ] 测试文件创建
- [ ] 覆盖所有学生端路由
- [ ] 所有测试通过

---

### 任务 C.4: 优雅降级测试 (1h)

**目标**: 验证错误处理和降级

**文件位置**:
```
src/lib/__tests__/graceful-degradation.test.ts  (新建)
```

**具体要求**:
1. 验证网络错误显示友好提示
2. 验证 API 失败不崩溃
3. 验证加载状态正确显示

**测试用例**:
```typescript
// 需要测试的场景
- API 返回 500 → 显示错误提示
- 网络超时 → 显示重试按钮
- 数据为空 → 显示空状态
- 加载中 → 显示骨架屏
```

**验收标准**:
- [ ] 测试文件创建
- [ ] 覆盖主要错误场景
- [ ] 所有测试通过

---

### 开发者 C 交付物清单

| 交付物 | 状态 |
|--------|------|
| 学生端 E2E 测试报告 | ❌ |
| E2E 测试修复记录 | ❌ |
| `navigation.property.test.ts` | ❌ |
| `graceful-degradation.test.ts` | ❌ |

**运行命令**:
```bash
# E2E 测试
npx playwright test e2e/student/

# 导航测试
npm test -- --testPathPattern="navigation"
```

---

## 👤 开发者 D：教师端 E2E + 测试报告

**总工时**: 8 小时  
**技能要求**: Playwright, 技术写作  
**优先级**: 🟡 中

### 任务 D.1: 运行教师端 E2E 测试 (2h)

**目标**: 验证教师端 E2E 测试通过

**具体要求**:
1. 启动前后端服务
2. 运行教师端 E2E 测试
3. 记录测试结果

**执行步骤**:
```bash
# 运行教师端测试
npx playwright test e2e/teacher/

# 查看报告
npx playwright show-report
```

**已有测试文件**:
```
e2e/teacher/
├── dashboard.spec.ts
└── tools.spec.ts
```

**验收标准**:
- [ ] 所有教师端 E2E 测试运行
- [ ] 记录通过/失败数量
- [ ] 生成 Playwright 报告

---

### 任务 D.2: 跨浏览器测试 (2h)

**目标**: 验证跨浏览器兼容性

**具体要求**:
1. 在 Chrome 运行测试
2. 在 Firefox 运行测试
3. 在 Safari (WebKit) 运行测试
4. 记录各浏览器结果

**执行步骤**:
```bash
# Chrome
npx playwright test --project=chromium

# Firefox
npx playwright test --project=firefox

# Safari
npx playwright test --project=webkit

# 所有浏览器
npx playwright test --project=all
```

**验收标准**:
- [ ] 三个浏览器测试完成
- [ ] 记录各浏览器通过率
- [ ] 浏览器特定问题已记录

---

### 任务 D.3: 向后兼容测试 (2h)

**目标**: 验证旧 API 端点正常工作

**文件位置**:
```
server/src/test/backward-compat.test.ts  (新建)
```

**具体要求**:
1. 测试所有旧 API 端点映射
2. 验证废弃警告响应头
3. 验证数据格式兼容

**测试用例**:
```typescript
// 需要测试的映射
const mappings = [
  { old: '/api/old/student/:id', new: '/api/growth-portfolio/:id' },
  { old: '/api/old/teacher/class/:classId', new: '/api/teaching-cockpit/class/:classId' },
  { old: '/api/old/ai/chat', new: '/api/ai-coach/chat' },
  // ... 更多映射
]

// 每个映射测试
- 旧端点返回正确数据
- 响应包含 X-Deprecated 头
- 响应包含 X-New-Endpoint 头
```

**验收标准**:
- [ ] 测试文件创建
- [ ] 覆盖所有 30+ 映射
- [ ] 所有测试通过

---

### 任务 D.4: 编写测试报告 (2h)

**目标**: 生成完整测试报告

**文件位置**:
```
docs/TEST_REPORT.md  (更新)
```

**报告结构**:
```markdown
# 测试报告

## 1. 测试概览
- 测试日期
- 测试环境
- 总测试数
- 通过率

## 2. 单元测试结果
- 授权测试: X/X 通过
- 安全测试: X/X 通过
- 速率限制: X/X 通过

## 3. 属性测试结果
- AI 教练: X/X 通过
- 游戏化学习: X/X 通过
- 成长档案: X/X 通过
- 课程学习: X/X 通过

## 4. E2E 测试结果
- 学生端: X/X 通过
- 教师端: X/X 通过
- 跨浏览器: Chrome/Firefox/Safari

## 5. 性能测试结果
- 各端点响应时间
- 并发测试结果

## 6. 测试覆盖率
- 代码覆盖率: X%
- 分支覆盖率: X%

## 7. 问题与建议
- 发现的问题
- 改进建议
```

**验收标准**:
- [ ] 报告结构完整
- [ ] 数据准确
- [ ] 包含所有测试类型

---

### 开发者 D 交付物清单

| 交付物 | 状态 |
|--------|------|
| 教师端 E2E 测试报告 | ❌ |
| 跨浏览器测试报告 | ❌ |
| `backward-compat.test.ts` | ❌ |
| `docs/TEST_REPORT.md` | ❌ |

**运行命令**:
```bash
# 教师端 E2E
npx playwright test e2e/teacher/

# 跨浏览器
npx playwright test --project=all

# 向后兼容测试
cd server && npm test -- --testPathPattern="backward-compat"
```

---

## 📅 时间线

```
Day 1 (周一)
├─ A: 路由测试 + 授权测试 (4h)
├─ B: 运行属性测试 + 修复 (4h)
├─ C: 学生端 E2E + 修复 (4h)
└─ D: 教师端 E2E + 跨浏览器 (4h)

Day 2 (周二)
├─ A: 错误处理测试 (4h)
├─ B: 性能测试 (4h)
├─ C: 导航测试 + 降级测试 (3h)
└─ D: 兼容测试 + 测试报告 (4h)

Day 3 (周三)
└─ 全员: 修复问题、代码审查、最终验证
```

---

## ✅ 完成标准

### 第二阶段结束时

- [ ] 所有属性测试通过
- [ ] 所有 E2E 测试通过
- [ ] 性能基准测试完成
- [ ] 测试报告编写完成
- [ ] 测试覆盖率 ≥ 80%

### 质量指标

| 指标 | 目标 |
|------|------|
| 属性测试通过率 | 100% |
| E2E 测试通过率 | 100% |
| 跨浏览器兼容 | Chrome/Firefox/Safari |
| API 响应时间 | < 目标值 |
| 代码覆盖率 | ≥ 80% |

---

## 📞 沟通与协作

### 每日站会 (9:00, 15分钟)
- 昨天测试结果
- 今天测试计划
- 遇到什么问题

### 问题升级
- 测试失败 → 先自行分析
- 代码 bug → 通知相关开发者
- 阻塞问题 → 立即群里 @all

### 代码提交
```bash
git add .
git commit -m "test(scope): description"
git push origin feature/phase2-testing
```

---

**创建日期**: 2026-01-16  
**预计完成**: 2026-01-20  
**负责人**: 全体开发者
