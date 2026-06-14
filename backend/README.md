# BazaarFlow Backend

中东多语言进销存/ERP 系统后端

## 核心功能

- 🏢 **多租户架构** - 支持独立租户数据隔离
- 💰 **双币种支持** - CNY (人民币) / AED (阿联酋迪拉姆)
- 🧾 **VAT 合规** - UAE VAT 5% / Saudi Arabia VAT 15%
- 📦 **完整进销存** - 采购、销售、库存管理
- 📊 **报表中心** - 销售、采购、库存、利润报表

## 技术栈

- NestJS 10.x
- Prisma ORM
- PostgreSQL
- JWT Authentication
- class-validator

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 配置数据库连接
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate

# 或直接推送 schema 到数据库
npx prisma db push
```

### 4. 启动开发服务器

```bash
npm run start:dev
```

## API 端点

### 认证 (Auth)
| 方法 | 端点 | 描述 |
|------|------|------|
| POST | /api/v1/auth/register | 注册新租户和用户 |
| POST | /api/v1/auth/login | 用户登录 |
| POST | /api/v1/auth/refresh | 刷新 Token |

### 用户 (Users)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/users/profile | 获取当前用户信息 |
| PUT | /api/v1/users/profile | 更新用户信息 |
| GET | /api/v1/users | 获取用户列表 |
| POST | /api/v1/users | 创建用户 |

### 商品 (Products)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/products | 获取商品列表 |
| POST | /api/v1/products | 创建商品 |
| PUT | /api/v1/products/:id | 更新商品 |
| DELETE | /api/v1/products/:id | 删除商品 |

### 采购 (Purchase)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/purchase-orders | 获取采购单列表 |
| POST | /api/v1/purchase-orders | 创建采购单 |
| POST | /api/v1/purchase-orders/:id/confirm | 确认采购单 |
| POST | /api/v1/purchase-orders/:id/receive | 收货入库 |

### 销售 (Sales)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/sales-orders | 获取销售单列表 |
| POST | /api/v1/sales-orders | 创建销售单 |
| POST | /api/v1/sales-orders/:id/confirm | 确认销售单 |
| POST | /api/v1/sales-orders/:id/ship | 发货出库 |

### 库存 (Stock)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/stocks | 获取库存列表 |
| POST | /api/v1/stocks/adjust | 库存调整 |
| POST | /api/v1/stocks/transfer | 库存调拨 |
| GET | /api/v1/stocks/alerts | 库存预警 |

### 发票 (Invoice)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/invoices | 获取发票列表 |
| POST | /api/v1/invoices/sales | 创建销售发票 |
| POST | /api/v1/invoices/purchase | 创建采购发票 |
| POST | /api/v1/invoices/:id/payment | 记录付款 |
| GET | /api/v1/invoices/reports/vat | VAT 报表 |

### 报表 (Reports)
| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/v1/reports/dashboard | 仪表盘数据 |
| GET | /api/v1/reports/sales | 销售报表 |
| GET | /api/v1/reports/purchase | 采购报表 |
| GET | /api/v1/reports/inventory | 库存报表 |
| GET | /api/v1/reports/profit | 利润报表 |

## 项目结构

```
backend/
├── prisma/
│   └── schema.prisma          # 数据库模型定义
├── src/
│   ├── auth/                  # 认证模块
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── dto/
│   │   ├── guards/
│   │   └── strategies/
│   ├── user/                  # 用户模块
│   ├── tenant/                # 租户模块
│   ├── product/              # 商品模块
│   ├── purchase/             # 采购模块
│   ├── sales/               # 销售模块
│   ├── stock/              # 库存模块
│   ├── invoice/            # 发票模块
│   ├── report/            # 报表模块
│   ├── common/            # 公共模块
│   │   ├── utils/        # 工具函数
│   │   │   ├── currency.util.ts  # 双币种工具
│   │   │   └── vat.util.ts      # VAT 工具
│   │   ├── decorators/   # 装饰器
│   │   └── constants/   # 常量
│   ├── prisma/          # Prisma 服务
│   ├── main.ts          # 入口文件
│   └── app.module.ts    # 根模块
├── package.json
├── tsconfig.json
├── nest-cli.json
└── .env.example
```

## 双币种说明

系统支持人民币 (CNY) 和阿联酋迪拉姆 (AED) 两种货币。

- 基础货币由租户设置决定
- 订单可使用不同的货币
- 自动处理汇率转换

## VAT 合规

### UAE VAT 5%
- 默认税率 5%
- 适用于 UAE 地区的销售

### Saudi Arabia VAT 15%
- 税率 15%
- 支持 ZATCA 电子发票 QR 码
- 符合 Saudi Arabia 税务要求

## License

MIT
