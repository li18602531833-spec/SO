# BazaarFlow 部署指南

> 一键部署 BazaarFlow 到 Vercel(前端) + Railway(后端) + Supabase(数据库)

---

## 📋 前提条件

- [GitHub](https://github.com) 账号
- [Vercel](https://vercel.com) 账号（可 GitHub 登录）
- [Railway](https://railway.app) 账号（可 GitHub 登录）
- [Supabase](https://supabase.com) 账号（可 GitHub 登录）
- Node.js 20+ 已安装

---

## 🚀 部署步骤

### Step 1: Fork / Clone 仓库

```bash
# Clone 仓库
git clone https://github.com/your-org/bazaarflow.git
cd bazaarflow

# 安装依赖
npm install
```

### Step 2: 创建 Supabase 项目

1. 访问 [Supabase Dashboard](https://app.supabase.com)
2. 点击 **New Project**
3. 填写项目名称：`bazaarflow`
4. 设置数据库密码（请妥善保存！）
5. 选择区域：**Middle East (Bahrain)** 或 **Europe (Frankfurt)**
6. 等待项目创建完成（约 2 分钟）

#### 获取 DATABASE_URL

1. 进入项目 → **Settings** → **Database**
2. 找到 **Connection string** → 选择 **URI** 格式
3. 复制连接字符串，格式如下：
   ```
   postgresql://postgres.[project-ref]:[your-password]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
4. 同时复制 **Direct connection** 字符串（端口 5432），用于迁移

#### 初始化数据库

**方式 A：使用 SQL Editor（推荐）**

1. 进入项目 → **SQL Editor**
2. 点击 **New query**
3. 复制 `database/supabase-setup.sql` 的全部内容粘贴
4. 点击 **Run** 执行

**方式 B：使用 Prisma Migrate**

```bash
cd backend

# 设置环境变量
export DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# 运行迁移
npx prisma migrate deploy
```

### Step 3: 运行 Seed 数据

```bash
cd backend

# 确保 DATABASE_URL 已设置
export DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# 生成 Prisma Client
npx prisma generate

# 运行 seed
npx ts-node ../database/seed.ts
```

Seed 将创建：
- 演示租户（BazaarFlow Demo Company）
- 管理员账号：`admin@bazaarflow.com` / `admin123`
- 员工账号：`staff@bazaarflow.com` / `staff123`
- 默认仓库（Dubai Main Warehouse）
- 5 个示例商品
- 2 个示例供应商
- 2 个示例客户
- CNY→AED 汇率

### Step 4: 部署后端到 Railway

1. 访问 [Railway Dashboard](https://railway.app/dashboard)
2. 点击 **New Project** → **Deploy from GitHub repo**
3. 选择 BazaarFlow 仓库
4. 配置 **Root Directory** 为 `backend`
5. Railway 会自动检测 `Dockerfile` 和 `railway.json`

#### 设置环境变量

在 Railway 项目 → **Variables** 中添加：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `DATABASE_URL` | `postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:6543/postgres` | Supabase 连接串（Pooler） |
| `JWT_SECRET` | （用 `openssl rand -base64 32` 生成） | JWT 签名密钥 |
| `JWT_REFRESH_SECRET` | （用 `openssl rand -base64 32` 生成） | Refresh Token 密钥 |
| `PORT` | `3001` | 服务端口 |
| `NODE_ENV` | `production` | 运行环境 |
| `CORS_ORIGIN` | `https://your-app.vercel.app` | 前端 URL（Vercel 分配后填入） |

#### 获取 Railway 后端 URL

部署成功后，在 Railway → **Settings** → **Networking** 中：
1. 点击 **Generate Domain**
2. 记录生成的域名，如：`bazaarflow-api.up.railway.app`

### Step 5: 部署前端到 Vercel

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 **Add New** → **Project**
3. 导入 BazaarFlow GitHub 仓库
4. 配置项目：
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

#### 设置环境变量

在 Vercel 项目 → **Settings** → **Environment Variables** 中添加：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `NEXT_PUBLIC_API_URL` | `https://bazaarflow-api.up.railway.app` | 后端 API 地址 |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | `AED` | 默认货币 |

5. 点击 **Deploy**
6. 等待构建完成

### Step 6: 回填 CORS 配置

1. 获取 Vercel 分配的前端域名（如 `bazaarflow.vercel.app`）
2. 回到 Railway → **Variables** → 更新 `CORS_ORIGIN` 为 `https://bazaarflow.vercel.app`
3. Railway 会自动重新部署

### Step 7: 验证部署

```bash
# 检查后端健康状态
curl https://bazaarflow-api.up.railway.app/api/health

# 检查前端
# 浏览器访问 https://bazaarflow.vercel.app
# 使用 admin@bazaarflow.com / admin123 登录
```

---

## 🔧 可选配置

### 自定义域名

#### Vercel（前端）

1. 进入项目 → **Settings** → **Domains**
2. 添加自定义域名，如 `app.bazaarflow.com`
3. 按照提示在 DNS 提供商处添加 CNAME 记录：
   ```
   CNAME  app  cname.vercel-dns.com
   ```

#### Railway（后端）

1. 进入项目 → **Settings** → **Networking**
2. 点击 **Custom Domain**
3. 添加域名，如 `api.bazaarflow.com`
4. 添加 DNS 记录：
   ```
   CNAME  api  bazaarflow-api.up.railway.app
   ```

---

## 🐛 故障排查

### 后端无法连接数据库

- 检查 `DATABASE_URL` 是否正确
- Supabase 项目是否已暂停（Free plan 7天无活动会暂停）
- 确保 Supabase 项目区域与 Railway 实例相近

### 前端 API 请求 CORS 错误

- 确认后端 `CORS_ORIGIN` 包含前端域名
- 确保 `NEXT_PUBLIC_API_URL` 使用 HTTPS

### Prisma 迁移失败

- 使用 Direct connection（端口 5432）而非 Pooler（端口 6543）运行迁移
- 确保数据库密码中没有特殊字符导致 URL 编码问题

### Railway 构建失败

- 检查 `Dockerfile` 路径是否正确
- 查看 Railway 构建日志定位错误
- 确保 `package-lock.json` 已提交到仓库

---

## 📁 配置文件总览

```
BazaarFlow/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD 流水线
├── .gitignore                  # Git 忽略规则
├── package.json                # Monorepo 根配置
├── docker-compose.yml          # 本地开发环境
├── DEPLOY.md                   # 本文档
├── frontend/
│   ├── vercel.json             # Vercel 部署配置
│   └── .env.production         # 前端生产环境变量
├── backend/
│   ├── Dockerfile              # 多阶段 Docker 构建
│   ├── railway.json            # Railway 部署配置
│   └── .env.production         # 后端生产环境变量模板
└── database/
    ├── supabase-setup.sql      # 数据库初始化 SQL
    └── seed.ts                 # 种子数据脚本
```

---

## 📞 支持

如有问题，请提交 [GitHub Issue](https://github.com/your-org/bazaarflow/issues)
