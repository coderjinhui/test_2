# Blog CMS Backend API

一个基于 Node.js + Express + MongoDB 的博客内容管理系统后端 API。

## 项目介绍

本项目是一个轻量级的博客 CMS 后端服务，提供文章管理、分类管理和管理员认证功能。采用 RESTful API 设计，支持 JWT 身份验证。

### 主要功能

- 管理员登录认证 (JWT)
- 文章的增删改查
- 分类的增删改查
- 统一的错误处理
- 健康检查接口

## 技术栈

| 技术 | 说明 |
|------|------|
| Node.js | JavaScript 运行环境 |
| Express | Web 应用框架 |
| MongoDB | NoSQL 数据库 |
| Mongoose | MongoDB ODM |
| JWT | JSON Web Token 身份验证 |
| bcrypt | 密码加密 |
| cors | 跨域资源共享 |

## 目录结构

```
├── app.js                      # 应用入口文件
├── scripts/
│   └── initAdmin.js            # 初始化管理员脚本
└── src/
    ├── controllers/            # 控制器层
    │   ├── authController.js   # 认证控制器
    │   ├── articleController.js# 文章控制器
    │   └── categoryController.js# 分类控制器
    ├── middlewares/            # 中间件
    │   ├── authMiddleware.js   # JWT 认证中间件
    │   └── errorHandler.js     # 统一错误处理
    ├── models/                 # 数据模型
    │   ├── index.js            # 模型导出
    │   ├── Admin.js            # 管理员模型
    │   ├── Article.js          # 文章模型
    │   └── Category.js         # 分类模型
    └── routes/                 # 路由定义
        ├── authRoutes.js       # 认证路由
        ├── articleRoutes.js    # 文章路由
        └── categoryRoutes.js   # 分类路由
```

## 安装步骤

### 前置要求

- Node.js >= 14.x
- MongoDB >= 4.x

### 安装依赖

```bash
npm install
```

### 初始化管理员账户

```bash
# 命令行模式
node scripts/initAdmin.js --username admin --password your_password

# 或交互模式
node scripts/initAdmin.js
```

### 启动服务

```bash
# 开发环境
node app.js

# 生产环境
NODE_ENV=production node app.js
```

## 环境配置

通过环境变量配置应用：

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 服务端口 | `3000` |
| `MONGODB_URI` | MongoDB 连接字符串 | `mongodb://localhost:27017/blog` |
| `JWT_SECRET` | JWT 签名密钥 | `your-secret-key` |
| `JWT_EXPIRES_IN` | JWT 过期时间 | `24h` |
| `CORS_ORIGIN` | CORS 允许的源 | `*` |
| `NODE_ENV` | 运行环境 | - |

**注意**: 生产环境请务必设置 `JWT_SECRET` 为强随机字符串。

## API 概览

### 基础信息

- Base URL: `http://localhost:3000`
- Content-Type: `application/json`

### 响应格式

**成功响应:**
```json
{
  "success": true,
  "data": { ... }
}
```

**错误响应:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述"
  }
}
```

### 接口列表

#### 健康检查

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 |

#### 认证接口 (`/api/auth`)

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/login` | 管理员登录 | 否 |
| GET | `/api/auth/me` | 获取当前管理员信息 | 是 |

#### 分类接口 (`/api/categories`)

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/categories` | 获取所有分类 | 否 |
| POST | `/api/categories` | 创建分类 | 是 |
| PUT | `/api/categories/:id` | 更新分类 | 是 |
| DELETE | `/api/categories/:id` | 删除分类 | 是 |

#### 文章接口 (`/api/articles`)

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/articles` | 获取所有文章 | 否 |
| GET | `/api/articles/:id` | 获取单篇文章 | 否 |
| POST | `/api/articles` | 创建文章 | 是 |
| PUT | `/api/articles/:id` | 更新文章 | 是 |
| DELETE | `/api/articles/:id` | 删除文章 | 是 |

### 认证方式

需要认证的接口，请在请求头中携带 JWT Token：

```
Authorization: Bearer <your_token>
```

## 开发指南

### 数据模型

**Admin (管理员)**
```javascript
{
  username: String,  // 用户名 (3-50字符, 唯一)
  password: String,  // 密码 (6字符以上, 自动加密)
  createdAt: Date    // 创建时间
}
```

**Category (分类)**
```javascript
{
  name: String,      // 分类名称 (唯一)
  createdAt: Date    // 创建时间
}
```

**Article (文章)**
```javascript
{
  title: String,     // 标题 (最多200字符)
  content: String,   // 内容
  category: ObjectId,// 关联分类
  createdAt: Date,   // 创建时间
  updatedAt: Date    // 更新时间
}
```

### 错误码说明

| 错误码 | HTTP状态码 | 说明 |
|--------|----------|------|
| `VALIDATION_ERROR` | 400 | 请求参数验证失败 |
| `AUTHENTICATION_ERROR` | 401 | 认证失败 |
| `AUTHORIZATION_ERROR` | 403 | 权限不足 |
| `NOT_FOUND` | 404 | 资源不存在 |
| `CONFLICT` | 409 | 资源冲突 (如重复) |
| `INTERNAL_ERROR` | 500 | 服务器内部错误 |

### API 调用示例

**登录获取 Token:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your_password"}'
```

**创建文章:**
```bash
curl -X POST http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"title":"文章标题","content":"文章内容","category":"<category_id>"}'
```

## License

MIT
