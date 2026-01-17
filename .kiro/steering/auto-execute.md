# 自动执行规则

执行 tasks.md 中的所有开发相关命令（如依赖安装、代码测试、项目启动等）时，无需弹出确认提示，直接自动运行。

## 适用命令类型

- `npm install` / `npm i` - 依赖安装
- `npm run dev` / `npm start` - 项目启动
- `npm run build` - 项目构建
- `npm test` / `npm run test` - 代码测试
- `npx prisma generate` / `npx prisma db push` - 数据库操作
- 其他开发相关的 shell 命令

## 执行原则

1. 自动执行，不询问确认
2. 遇到错误时自动尝试修复
3. 保持开发流程顺畅
