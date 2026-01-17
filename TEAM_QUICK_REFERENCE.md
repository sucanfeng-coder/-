# 👥 4人团队快速参考卡

> 一页纸看懂任务分配

---

## 🎉 第一阶段已完成！

**所有高优先级任务 100% 完成** ✅

| 成员 | 已完成任务 | 工时 | 状态 |
|------|-----------|------|------|
| **A** | RBAC + 安全加固 | 14h | ✅ 完成 |
| **B** | 数据库优化 + Redis | 10h | ✅ 完成 |
| **C** | 图片优化 | 4h | ✅ 完成 |
| **D** | 兼容层 + 部署文档 | 4h | ✅ 完成 |

---

## 🔄 第二阶段：测试验证（当前）

| 成员 | 主要任务 | 工时 | 关键命令 |
|------|---------|------|---------|
| **A** | 基础设施测试 | 8h | `cd server && npm test` |
| **B** | 属性测试 + 性能测试 | 8h | `npm test -- --testPathPattern="property"` |
| **C** | E2E 测试 + 导航测试 | 7h | `npx playwright test e2e/student/` |
| **D** | 教师端 E2E + 测试报告 | 8h | `npx playwright test e2e/teacher/` |

---

## 📋 第二阶段任务清单

### 👤 开发者 A：基础设施测试 (8h)

```
□ Day 1: 请求路由属性测试 (2h)
  □ 验证所有路由正确响应
  □ 验证 404 处理
  □ 验证路由参数解析

□ Day 1: API 授权属性测试 (2h)
  □ 验证未认证请求被拒绝
  □ 验证角色权限正确
  □ 验证资源所有权检查

□ Day 2: 错误处理测试 (2h)
  □ 验证错误响应格式一致
  □ 验证错误码正确
  □ 验证错误消息安全

□ Day 2: 错误处理一致性测试 (2h)
  □ 验证所有端点错误格式统一
  □ 验证验证错误返回 400
  □ 验证认证/授权错误返回 401/403
```

### 👤 开发者 B：属性测试 + 性能测试 (8h)

```
□ Day 1: 运行所有属性测试 (2h)
  命令: cd server && npm test -- --testPathPattern="property"

□ Day 1: 修复失败的测试 (2h)
  □ 分析失败原因
  □ 修复测试或代码

□ Day 2: 创建性能基准测试 (2h)
  文件: server/src/scripts/performance-benchmark.ts

□ Day 2: 运行性能测试 (2h)
  目标:
  - GET /api/growth-portfolio/:id < 200ms
  - GET /api/teaching-cockpit/heatmap/:id < 500ms
  - POST /api/ai-coach/chat < 1000ms
```

### 👤 开发者 C：E2E 测试 + 导航测试 (7h)

```
□ Day 1: 运行学生端 E2E 测试 (2h)
  命令: npx playwright test e2e/student/

□ Day 1: 修复失败的测试 (2h)
  □ 分析失败原因
  □ 修复测试或代码

□ Day 2: 导航属性测试 (2h)
  □ 学生门户所有链接可访问
  □ 面包屑导航正确
  □ 返回按钮正常工作
  □ 深层链接直接访问

□ Day 2: 优雅降级测试 (1h)
  □ 网络错误处理
  □ API 失败处理
```

### 👤 开发者 D：教师端 E2E + 测试报告 (8h)

```
□ Day 1: 运行教师端 E2E 测试 (2h)
  命令: npx playwright test e2e/teacher/

□ Day 1: 跨浏览器测试 (2h)
  命令:
  - npx playwright test --project=chromium
  - npx playwright test --project=firefox
  - npx playwright test --project=webkit

□ Day 2: 向后兼容测试 (2h)
  □ 测试旧 API 端点映射
  □ 验证废弃警告响应头

□ Day 2: 编写测试报告 (2h)
  文件: docs/TEST_REPORT.md
  内容: 测试概览、通过率、覆盖率、问题与建议
```

---

## 🚀 快速启动（第二阶段）

### 1. 确保环境就绪
```bash
# 安装依赖
npm install
cd server && npm install

# 确保数据库已迁移
cd server && npx prisma generate
```

### 2. 运行测试命令

```bash
# 开发者 A - 基础设施测试
cd server && npm test -- --testPathPattern="authorization\|security\|rate-limit"

# 开发者 B - 属性测试
cd server && npm test -- --testPathPattern="property"

# 开发者 C - 学生端 E2E
npx playwright test e2e/student/

# 开发者 D - 教师端 E2E
npx playwright test e2e/teacher/
```

### 3. 查看测试报告
```bash
# Jest 覆盖率
npm test -- --coverage

# Playwright 报告
npx playwright show-report
```

---

## 📅 第二阶段时间线

```
Day 1 (周一)
├─ A: 请求路由测试 + API 授权测试 (4h)
├─ B: 运行属性测试 + 修复 (4h)
├─ C: 学生端 E2E + 修复 (4h)
└─ D: 教师端 E2E + 跨浏览器 (4h)

Day 2 (周二)
├─ A: 错误处理测试 (4h)
├─ B: 性能基准测试 (4h)
├─ C: 导航测试 + 降级测试 (3h)
└─ D: 兼容测试 + 测试报告 (4h)

Day 3 (周三)
└─ 全员: 修复问题、代码审查、最终验证
```

---

## 🔄 第二阶段每日流程

### 早上 9:00 - 站会 (15分钟)
- 昨天测试结果
- 今天测试计划
- 遇到什么问题

### 工作时间
- 运行测试
- 分析失败原因
- 修复问题
- 记录结果

### 下午 6:00 - 汇总
- 更新测试状态
- 提交修复代码
- 同步进度

---

## ⚠️ 第二阶段注意事项

### 测试环境
- ⚠️ 确保后端服务运行中
- ⚠️ 确保数据库有测试数据
- 💡 使用 `npm run seed` 初始化数据

### E2E 测试
- ⚠️ 需要启动前后端服务
- 💡 使用 `npm run dev` 和 `cd server && npm run dev`

### 属性测试
- ⚠️ 可能运行时间较长
- 💡 使用 `--testPathPattern` 分批运行

---

## 📞 紧急联系

| 问题类型 | 联系人 | 方式 |
|---------|--------|------|
| 安全问题 | 开发者 A | @A |
| 性能问题 | 开发者 B | @B |
| 前端问题 | 开发者 C | @C |
| 文档问题 | 开发者 D | @D |
| 阻塞问题 | 全员 | @all |

---

## ✅ 第二阶段完成标准

### 3天结束时

- [ ] 所有属性测试通过
- [ ] 所有 E2E 测试通过
- [ ] 性能基准测试完成
- [ ] 测试报告编写完成
- [ ] 测试覆盖率 ≥ 80%

### 质量指标

- [ ] 属性测试: 100% 通过
- [ ] E2E 测试: 100% 通过
- [ ] 跨浏览器: Chrome/Firefox/Safari 通过
- [ ] 性能: 所有端点达标

---

## 📚 快速链接

- [完整任务分配](./TEAM_TASK_ASSIGNMENT.md)
- [项目交接文档](./PROJECT_HANDOVER.md)
- [待办清单](./TODO.md)
- [最终状态总结](./FINAL_STATUS_SUMMARY.md)
- [完整审计报告](./docs/COMPLETE_TASK_AUDIT.md)
- [第二阶段详细任务](./docs/PHASE2_TASK_DETAILS.md)

---

**第一阶段已完成！现在进入第二阶段测试验证** 🧪

