---
inclusion: always
---

# 中文沟通规则

## 核心要求

**除了代码本身，所有的对话、说明、文档都必须使用中文。**

## 适用范围

### 必须使用中文的内容：

1. **与用户的对话**
   - 所有回复和说明
   - 任务进度报告
   - 错误说明和建议
   - 问题询问

2. **文档和注释**
   - README 文件
   - 用户指南
   - 项目说明文档
   - 任务说明
   - 设计文档
   - 需求文档

3. **代码注释**
   - 函数说明注释
   - 复杂逻辑的解释
   - TODO 注释
   - 文件头部说明

4. **测试说明**
   - 测试用例描述
   - 测试报告
   - 错误信息说明

5. **提交信息**
   - Git commit 信息
   - 变更日志
   - 发布说明

### 可以使用英文的内容：

1. **代码本身**
   - 变量名
   - 函数名
   - 类名
   - 接口名
   - 类型定义

2. **技术术语**
   - 在必要时可以保留英文技术术语，但需要在首次出现时提供中文解释
   - 例如："API（应用程序接口）"

3. **第三方库和框架名称**
   - React, Next.js, TypeScript 等保持原名

## 示例

### ✅ 正确示例

```typescript
/**
 * 学生仪表板组件
 * 
 * 显示学生的学习进度、当前课程和每周任务
 * 
 * @param props - 组件属性
 * @returns 渲染的仪表板组件
 */
export function StudentDashboard(props: DashboardProps) {
  // 获取当前用户信息
  const user = getCurrentUser();
  
  // 加载课程数据
  const courses = useCourses();
  
  return (
    <div>
      {/* 问候语区域 */}
      <h1>你好，{user.name}</h1>
    </div>
  );
}
```

### ❌ 错误示例

```typescript
/**
 * Student Dashboard Component
 * 
 * Displays student learning progress, current courses and weekly tasks
 */
export function StudentDashboard(props: DashboardProps) {
  // Get current user info
  const user = getCurrentUser();
  
  return (
    <div>
      <h1>Hello, {user.name}</h1>
    </div>
  );
}
```

## 对话示例

### ✅ 正确的对话方式

"我已经完成了学生端仪表板的重构。主要改动包括：

1. 更新了顶部导航栏，使用新的设计系统组件
2. 添加了个性化问候语，显示用户名称
3. 重构了课程卡片，使用卡片式布局

所有测试都已通过，没有发现错误。"

### ❌ 错误的对话方式

"I have completed the student dashboard refactor. Main changes include:

1. Updated top navigation bar with new design system components
2. Added personalized greeting with user name
3. Refactored course cards with card-based layout

All tests passed with no errors."

## 特殊情况处理

1. **技术文档引用**
   - 当引用英文技术文档时，提供中文摘要
   - 例如："根据 React 官方文档（关于 Hooks 的使用），我们应该..."

2. **错误信息**
   - 系统错误信息可以保留英文原文，但需要提供中文解释
   - 例如："出现错误：`TypeError: Cannot read property 'name' of undefined`（类型错误：无法读取未定义对象的 'name' 属性）"

3. **代码示例**
   - 代码本身保持英文，但周围的说明使用中文

## 执行要求

- 在所有与用户的交互中严格遵守此规则
- 生成的所有文档文件都使用中文
- 代码注释优先使用中文
- 如果用户看不懂英文，绝不使用英文进行说明
