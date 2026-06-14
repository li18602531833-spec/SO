# BazaarFlow Frontend

中东多语言进销存/ERP系统前端

## 技术栈

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **i18n**: next-intl (中英阿三语)
- **State**: Zustand
- **Forms**: React Hook Form + Zod
- **Data Fetching**: TanStack Query
- **Icons**: Lucide React

## 核心特性

- 🌐 中英阿三语切换
- 📱 RTL/LTR 自适应布局
- 💱 CNY/AED 双币种支持
- 📊 Dashboard 数据可视化
- 📱 响应式设计

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── [locale]/          # 国际化路由
│   │   ├── login/         # 登录页
│   │   └── dashboard/     # 仪表盘
│   └── page.tsx          # 首页重定向
├── components/
│   ├── ui/               # shadcn/ui 组件
│   └── layout/           # 布局组件
├── hooks/                 # 自定义 Hooks
├── lib/                   # 工具函数
├── store/                 # Zustand Store
├── locales/               # 翻译文件
└── styles/               # 全局样式
```

## 国际化

翻译文件位于 `src/locales/`:
- `zh.json` - 中文
- `en.json` - 英文
- `ar.json` - 阿拉伯语

## 开发说明

- 使用 `npx create-next-app@14` 初始化项目
- 阿拉伯语页面自动启用 RTL 布局
- 使用 zustand 进行状态管理，支持持久化
