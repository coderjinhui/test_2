# Online Bookstore System - Design Document

> 日期：2026-04-28
> 状态：已确认

## 技术选型

| 决策项 | 选择 |
|--------|------|
| 后端框架 | FastAPI |
| 数据库 | PostgreSQL |
| ORM | SQLAlchemy + Alembic (迁移) |
| 图书数据 | 管理员后台录入 |
| 用户认证 | JWT Token |
| 前端方案 | React + TanStack Query + Ant Design |
| 支付 | Mock 模拟支付 |
| 部署 | Docker Compose |
| 图片存储 | 本地文件系统 |

## 架构方案

分层单体架构（Monorepo + Layered Backend）：

```
/
├── backend/
│   ├── app/
│   │   ├── routers/      # auth, books, cart, orders, payment, admin
│   │   ├── services/     # 业务逻辑
│   │   ├── repositories/ # 数据库查询
│   │   ├── models/       # SQLAlchemy ORM
│   │   ├── schemas/      # Pydantic 模型
│   │   └── middleware/   # JWT, CORS
│   ├── alembic/          # 数据库迁移
│   ├── uploads/          # 图书封面图片
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/        # 页面组件
│   │   ├── components/   # 通用组件
│   │   ├── hooks/        # TanStack Query + 自定义
│   │   ├── api/          # API client
│   │   └── stores/       # 全局状态
│   └── Dockerfile
└── docker-compose.yml
```

**数据流：**
1. 用户 → React SPA → HTTP → Nginx → FastAPI → PostgreSQL
2. 静态资源（图书封面）由 Nginx 直接提供服务
3. 开发环境：Vite Dev Server 代理 API 请求到 FastAPI
4. 生产环境：React 构建后由 Nginx 托管

## 数据库 Schema

### users
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| username | varchar, unique | 用户名 |
| email | varchar, unique | 邮箱 |
| password_hash | varchar | 密码哈希 |
| role | enum('user','admin') | 角色，默认 'user' |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### categories
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| name | varchar, unique | 分类名称 |
| description | text | 分类描述 |
| created_at | timestamp | 创建时间 |

### books
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| title | varchar | 书名 |
| author | varchar | 作者 |
| isbn | varchar, unique | ISBN |
| description | text | 描述 |
| price | decimal | 价格 |
| cover_image | varchar | 封面图片相对路径 |
| stock | integer | 库存数量 |
| category_id | FK → categories.id | 分类 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### cart_items
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| user_id | FK → users.id | 用户 |
| book_id | FK → books.id | 图书 |
| quantity | integer (> 0) | 数量 |
| updated_at | timestamp | 更新时间 |

- (user_id, book_id) unique constraint

### orders
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| user_id | FK → users.id | 用户 |
| status | enum('pending_payment','paid','shipped','completed','cancelled') | 状态 |
| total_amount | decimal | 总金额 |
| payment_method | enum('alipay','wechat') | 支付方式 |
| shipping_address | text | 收货地址 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### order_items
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| order_id | FK → orders.id | 订单 |
| book_id | FK → books.id | 图书 |
| quantity | integer | 数量 |
| unit_price | decimal | 下单时的单价 |

### payments
| 字段 | 类型 | 说明 |
|------|------|------|
| id | PK, integer | 主键 |
| order_id | FK → orders.id (unique) | 订单 |
| method | enum('alipay','wechat') | 支付方式 |
| amount | decimal | 金额 |
| status | enum('pending','success','failed') | 状态 |
| paid_at | timestamp | 支付时间 |
| created_at | timestamp | 创建时间 |

## API 路由

### 认证 (Auth)
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | 无 |
| POST | /api/auth/login | 用户登录，返回 JWT | 无 |
| GET | /api/auth/me | 当前用户信息 | JWT |

### 图书 (Books) — 公开
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/books | 图书列表 (keyword, category_id, page, size) | 无 |
| GET | /api/books/{id} | 图书详情 | 无 |

### 分类 (Categories) — 公开
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/categories | 分类列表 | 无 |

### 购物车 (Cart) — 需登录
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/cart | 查看购物车 | JWT |
| POST | /api/cart | 添加商品 {book_id, quantity} | JWT |
| PUT | /api/cart/{item_id} | 修改数量 {quantity} | JWT |
| DELETE | /api/cart/{item_id} | 删除商品 | JWT |
| DELETE | /api/cart | 清空购物车 | JWT |

### 订单 (Orders) — 需登录
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/orders | 创建订单 | JWT |
| GET | /api/orders | 订单列表（分页） | JWT |
| GET | /api/orders/{id} | 订单详情 | JWT |

### 支付 (Payment) — 需登录 (Mock)
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/orders/{id}/pay | 模拟支付 | JWT |

### 管理员 (Admin) — 需 admin 角色
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/admin/books | 添加图书 | JWT+Admin |
| PUT | /api/admin/books/{id} | 修改图书 | JWT+Admin |
| DELETE | /api/admin/books/{id} | 删除图书 | JWT+Admin |
| POST | /api/admin/categories | 添加分类 | JWT+Admin |
| PUT | /api/admin/categories/{id} | 修改分类 | JWT+Admin |
| DELETE | /api/admin/categories/{id} | 删除分类 | JWT+Admin |
| GET | /api/admin/orders | 所有订单列表 | JWT+Admin |
| PUT | /api/admin/orders/{id}/status | 修改订单状态 | JWT+Admin |

## 前端页面路由

| 路由 | 页面 | 需要登录 |
|------|------|------|
| / | 图书目录页（首页） | 否 |
| /login | 登录页 | 否 |
| /register | 注册页 | 否 |
| /books/{id} | 图书详情页 | 否 |
| /cart | 购物车页 | 是 |
| /orders | 订单列表页 | 是 |
| /orders/{id} | 订单详情页 | 是 |
| /checkout | 结算/下单页 | 是 |
| /admin | 管理后台 | 是 (Admin) |
| /admin/books | 图书管理 | 是 (Admin) |
| /admin/categories | 分类管理 | 是 (Admin) |
| /admin/orders | 订单管理 | 是 (Admin) |

## 前端组件树

```
components/
├── Layout/           # Header (搜索+购物车图标+用户菜单), Footer
├── BookCard/         # 图书卡片
├── BookSearch/       # 搜索栏 + 分类筛选
├── CartDrawer/       # 购物车侧边抽屉
├── QuantityInput/    # 数量加减组件
├── PaymentMethod/    # 支付宝/微信选择
└── AdminLayout/      # 管理后台布局
```

## 认证流程

1. 注册：用户填写表单 → POST /auth/register → 创建用户 → 返回 JWT
2. 登录：用户填写表单 → POST /auth/login → 验证密码 → 返回 JWT
3. 请求：Axios interceptor 自动附加 `Authorization: Bearer <token>`
4. 校验：后端 JWT middleware 解码 token → 注入 `request.current_user`
5. 角色：Admin 路由额外检查 `role == 'admin'`
6. 过期：Token 过期返回 401 → 前端重定向到登录页

## Mock 支付流程

1. POST /orders 创建订单（状态: pending_payment）
2. POST /orders/{id}/pay 触发支付
3. Mock 逻辑：随机 1-3 秒延迟，90% 概率成功
4. 成功：Payment.status → 'success', Order.status → 'paid'
5. 失败：Payment.status → 'failed', Order.status 保持 'pending_payment'
6. 前端展示支付结果（成功/失败页面）

## 错误处理

- 后端：统一异常处理 middleware，返回 `{detail: "错误信息"}` 格式
- 前端：TanStack Query 的 `onError` 回调 + Ant Design `message.error()` 展示错误
- 表单验证：前端 Ant Design Form 校验 + 后端 Pydantic Schema 校验
- 网络错误：Axios interceptor 统一处理 401/403/500 等状态码
