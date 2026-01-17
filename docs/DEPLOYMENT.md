# 🚀 羽智课堂 - 部署指南

> **文档版本**: v1.0  
> **更新日期**: 2026-01-16  
> **适用环境**: 开发、测试、生产

---

## 📋 目录

1. [环境准备](#1-环境准备)
2. [部署步骤](#2-部署步骤)
3. [Docker 部署](#3-docker-部署)
4. [回滚程序](#4-回滚程序)
5. [监控与日志](#5-监控与日志)
6. [故障排查](#6-故障排查)

---

## 1. 环境准备

### 1.1 系统要求

| 组件 | 最低版本 | 推荐版本 | 说明 |
|------|---------|---------|------|
| Node.js | 18.0.0 | 20.x LTS | 运行时环境 |
| npm | 9.0.0 | 10.x | 包管理器 |
| PostgreSQL | 15.0 | 15.x | 生产数据库 |
| Redis | 7.0 | 7.x | 缓存（可选） |
| Git | 2.0 | 最新版 | 版本控制 |

### 1.2 端口配置

| 服务 | 默认端口 | 说明 |
|------|---------|------|
| 前端 (Next.js) | 3000 | Web 应用 |
| 后端 (Express) | 3001 | API 服务 |
| PostgreSQL | 5432 | 数据库 |
| Redis | 6379 | 缓存服务 |
| Prisma Studio | 5555 | 数据库管理（开发） |

### 1.3 环境变量配置

#### 前端环境变量 (`.env.local`)

```bash
# API 服务地址
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

#### 后端环境变量 (`server/.env`)

```bash
# ============================================================
# 服务器配置
# ============================================================
PORT=3001
NODE_ENV=development  # development | production | test

# ============================================================
# 数据库配置
# ============================================================
# 开发环境 (SQLite)
DATABASE_URL="file:./prisma/dev.db"

# 生产环境 (PostgreSQL) - 取消注释并配置
# DATABASE_URL="postgresql://用户名:密码@主机:5432/数据库名"

# ============================================================
# 认证配置
# ============================================================
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# ============================================================
# 跨域配置
# ============================================================
FRONTEND_URL=http://localhost:3000

# ============================================================
# Redis 缓存配置（可选）
# ============================================================
# REDIS_URL=redis://localhost:6379

# ============================================================
# AI 服务配置（可选）
# ============================================================
# 通义千问
# DASHSCOPE_API_KEY=sk-your-dashscope-key

# OpenAI
# OPENAI_API_KEY=sk-your-openai-key

# ============================================================
# Neo4j 图数据库配置（可选）
# ============================================================
# NEO4J_URI=bolt://localhost:7687
# NEO4J_USER=neo4j
# NEO4J_PASSWORD=password
```

> [!IMPORTANT]
> **生产环境安全提醒**：
> - `JWT_SECRET` 必须使用随机生成的 32 位以上字符串
> - 所有密码和密钥不要提交到代码仓库
> - 使用环境变量或密钥管理服务存储敏感信息

---

## 2. 部署步骤

### 2.1 本地开发环境

```bash
# 1. 克隆代码仓库
git clone <repository-url>
cd badminton-ai-teaching-system

# 2. 安装前端依赖
npm install

# 3. 安装后端依赖
cd server && npm install && cd ..

# 4. 配置环境变量
cp .env.local.example .env.local
# 编辑 server/.env 配置后端环境变量

# 5. 初始化数据库
cd server
npx prisma generate    # 生成 Prisma 客户端
npx prisma db push     # 推送数据库架构
npm run seed           # 添加测试数据（可选）
cd ..

# 6. 启动开发服务器
# 终端 1 - 启动后端
cd server && npm run dev

# 终端 2 - 启动前端
npm run dev
```

### 2.2 生产环境部署

#### 方式一：传统部署

```bash
# 1. 克隆代码并安装依赖
git clone <repository-url>
cd badminton-ai-teaching-system
npm ci --production
cd server && npm ci --production && cd ..

# 2. 配置生产环境变量
# 设置 NODE_ENV=production
# 配置 PostgreSQL 数据库连接

# 3. 数据库迁移
cd server
npx prisma migrate deploy
cd ..

# 4. 构建项目
npm run build           # 构建前端
cd server && npm run build && cd ..  # 构建后端

# 5. 使用 PM2 启动服务
npm install -g pm2

# 启动后端服务
cd server
pm2 start dist/index.js --name badminton-api

# 启动前端服务
cd ..
pm2 start npm --name badminton-web -- start

# 6. 保存 PM2 配置（开机自启）
pm2 save
pm2 startup
```

#### PM2 生态系统配置文件 (`ecosystem.config.js`)

```javascript
module.exports = {
  apps: [
    {
      name: 'badminton-api',
      cwd: './server',
      script: 'dist/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    },
    {
      name: 'badminton-web',
      script: 'npm',
      args: 'start',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
}
```

#### Nginx 反向代理配置

```nginx
upstream frontend {
    server 127.0.0.1:3000;
}

upstream backend {
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name yourdomain.com;
    
    # 前端请求
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
    
    # 后端 API 请求
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
    
    # 静态文件上传目录
    location /uploads {
        proxy_pass http://backend;
        proxy_set_header Host $host;
    }
    
    # 健康检查
    location /health {
        proxy_pass http://backend;
    }
}
```

---

## 3. Docker 部署

### 3.1 docker-compose 配置

项目根目录已包含 `docker-compose.yml` 文件：

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/badminton_ai
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET:-your-super-secret-jwt-key}
      - FRONTEND_URL=http://localhost:3000
    depends_on:
      - db
      - redis
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=badminton_ai
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### 3.2 Docker 操作命令

```bash
# 构建并启动所有服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看实时日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f app
docker-compose logs -f db

# 停止所有服务
docker-compose down

# 停止并删除数据卷（⚠️ 会删除数据库数据）
docker-compose down -v

# 重启特定服务
docker-compose restart app

# 进入容器调试
docker-compose exec app sh
docker-compose exec db psql -U postgres -d badminton_ai
```

### 3.3 生产环境 Docker 部署

```bash
# 1. 设置环境变量
export JWT_SECRET=$(openssl rand -base64 32)

# 2. 构建生产镜像
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# 3. 启动服务
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# 4. 执行数据库迁移
docker-compose exec app npx prisma migrate deploy
```

---

## 4. 回滚程序

### 4.1 代码回滚

```bash
# 1. 查看最近的部署记录
git log --oneline -10

# 2. 回滚到指定版本
git checkout <commit-hash>

# 3. 重新构建并部署
npm run build
cd server && npm run build && cd ..

# 4. 重启服务
pm2 restart all

# 或者使用 Git revert（推荐，保留历史）
git revert <commit-hash>
git push origin main
```

### 4.2 数据库回滚

```bash
# 查看迁移历史
cd server
npx prisma migrate status

# 回滚最近一次迁移（开发环境）
npx prisma migrate reset

# 生产环境回滚（需要手动执行 SQL）
# 1. 备份当前数据库
pg_dump -h localhost -U postgres -d badminton_ai > backup_$(date +%Y%m%d_%H%M%S).sql

# 2. 执行回滚 SQL（需要手动编写）
psql -h localhost -U postgres -d badminton_ai < rollback.sql
```

### 4.3 紧急回滚脚本

创建 `scripts/rollback.sh`：

```bash
#!/bin/bash
# 紧急回滚脚本

set -e

echo "🔄 开始紧急回滚..."

# 回滚到上一个稳定版本
PREVIOUS_VERSION=${1:-HEAD~1}

echo "📦 回滚到版本: $PREVIOUS_VERSION"
git checkout $PREVIOUS_VERSION

echo "🔨 重新构建..."
npm run build
cd server && npm run build && cd ..

echo "🔄 重启服务..."
pm2 restart all

echo "✅ 回滚完成!"
echo "⚠️  如需回滚数据库，请手动执行迁移回滚"
```

---

## 5. 监控与日志

### 5.1 日志位置

| 服务 | 日志位置 | 说明 |
|------|---------|------|
| 应用日志 | `server/logs/` | Winston 日志 |
| PM2 日志 | `~/.pm2/logs/` | 进程管理日志 |
| Nginx 日志 | `/var/log/nginx/` | 访问和错误日志 |
| Docker 日志 | `docker-compose logs` | 容器日志 |

### 5.2 健康检查

```bash
# API 健康检查端点
curl http://localhost:3001/health

# 预期响应
{
  "status": "ok",
  "timestamp": "2026-01-16T12:00:00.000Z",
  "version": "1.0.0"
}
```

### 5.3 监控指标

| 指标 | 建议阈值 | 说明 |
|------|---------|------|
| API 响应时间 | < 200ms | 95th percentile |
| 数据库查询 | < 100ms | 平均响应时间 |
| 内存使用 | < 80% | Node.js 进程 |
| CPU 使用 | < 70% | 平均负载 |
| 错误率 | < 1% | 5xx 错误 |

### 5.4 告警配置建议

```yaml
# Prometheus 告警规则示例
groups:
  - name: badminton-alerts
    rules:
      - alert: HighResponseTime
        expr: http_request_duration_seconds{quantile="0.95"} > 0.2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "API 响应时间过高"
          
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.01
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "错误率超过 1%"
```

---

## 6. 故障排查

### 6.1 常见问题

#### 问题 1: 数据库连接失败

**错误信息**: `PrismaClientInitializationError: Can't reach database`

**解决方案**:
```bash
# 1. 检查数据库服务状态
systemctl status postgresql
# 或 Docker 环境
docker-compose ps db

# 2. 检查连接字符串
echo $DATABASE_URL

# 3. 测试数据库连接
psql -h localhost -U postgres -d badminton_ai

# 4. 重新生成 Prisma 客户端
cd server && npx prisma generate
```

#### 问题 2: 端口被占用

**错误信息**: `EADDRINUSE: address already in use :::3001`

**解决方案**:
```bash
# 查找占用端口的进程
lsof -i :3001

# 终止进程
kill -9 <PID>

# 或使用 PM2 管理
pm2 delete all
pm2 start ecosystem.config.js
```

#### 问题 3: 前端无法连接后端 API

**解决方案**:
```bash
# 1. 检查 CORS 配置
# 确保 server/.env 中 FRONTEND_URL 配置正确

# 2. 检查 API URL
# 确保 .env.local 中 NEXT_PUBLIC_API_URL 配置正确

# 3. 检查网络连通性
curl http://localhost:3001/health
```

#### 问题 4: Prisma 迁移失败

**解决方案**:
```bash
# 1. 重置开发数据库（⚠️ 会删除数据）
cd server
npx prisma migrate reset

# 2. 生成新的迁移
npx prisma migrate dev --name fix_migration

# 3. 同步数据库 schema（不创建迁移文件）
npx prisma db push
```

#### 问题 5: Redis 连接超时

**解决方案**:
```bash
# 1. 检查 Redis 服务状态
redis-cli ping  # 应返回 PONG

# 2. 如果不需要 Redis，注释掉环境变量
# 应用会自动降级，不使用缓存

# 3. Docker 环境重启 Redis
docker-compose restart redis
```

### 6.2 调试技巧

```bash
# 启用调试日志
DEBUG=* npm run dev

# 查看 Prisma 查询日志
# 在 server/.env 中设置
# DEBUG=prisma:query

# PM2 实时日志
pm2 logs --lines 100

# 查看系统资源
htop
free -m
df -h
```

### 6.3 性能调优

```bash
# Node.js 内存配置
NODE_OPTIONS="--max-old-space-size=4096" npm start

# PM2 集群模式
pm2 start ecosystem.config.js --env production -i max

# PostgreSQL 连接池配置
# 在 DATABASE_URL 后添加
# ?connection_limit=20&pool_timeout=30
```

---

## 📞 技术支持

如遇到文档未涵盖的问题，请联系技术团队或在 GitHub Issues 中提交问题。

---

*最后更新: 2026-01-16*
