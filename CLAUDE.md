# 金陵寻迹 — Nanjing Tourism Platform

> Map-First 极简设计 · 南京旅游景点 × 美食 × 街道历史

## 项目结构

```
nanjing-tourism/
├── frontend (/)              React 19 + Vite + TypeScript + Tailwind CSS 4
│   ├── src/
│   │   ├── api/              axios 客户端 + API 调用
│   │   ├── types/            TypeScript 类型定义
│   │   ├── store/            Zustand 全局状态
│   │   ├── hooks/            useData / useAmpMap
│   │   ├── components/
│   │   │   ├── layout/       TopBar / PageShell
│   │   │   ├── sidebar/      侧栏 + 菜单 + 树形列表
│   │   │   ├── map/          高德地图容器
│   │   │   └── detail/       底部详情浮层
│   │   └── pages/            登录 / 注册 / 详情 / 社区
│   └── public/data/          旧 JSON 数据（已废弃）
│
├── backend/                  Spring Boot 3 + JPA + MySQL/H2
│   └── src/main/java/com/nanjing/tourism/
│       ├── entity/           14 张 JPA Entity
│       ├── repository/       14 个 JPA Repository
│       ├── dto/              Request / Response DTO
│       ├── service/          Auth / Attraction / Restaurant / Route / Street / Review / Bookmark / Post / User
│       ├── controller/       REST API（含 Admin）
│       ├── security/         JWT Token + Filter
│       ├── config/           Security / CORS / JPA / DataInit
│       └── exception/        GlobalExceptionHandler
│
└── REQUIREMENTS.md           需求文档 v4
```

## 启动

### 前提
- Node.js ≥ 18 ✅
- JDK 17+ ✅
- Maven 3.9+ ✅

### 后端
```bash
cd backend
./mvnw spring-boot:run
# → http://localhost:8080
# H2 控制台：http://localhost:8080/h2-console
```

### 前端
```bash
npm run dev
# → http://localhost:5173
```

## 默认账号
| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@nanjing.com | admin123 |
| 用户 | test@nanjing.com | test123 |

## 数据库
- 开发环境：H2 文件数据库（`backend/data/nanjing-tourism.mv.db`）
- JPA `ddl-auto: update` 自动建表
- `DataInitializer.java` 自动插入种子数据（仅在首次启动时）
- 生产切换 MySQL：修改 `application.yml` 中的 datasource 配置

## API 概要
| 路径 | 认证 | 说明 |
|------|------|------|
| GET /api/attractions | 无 | 景点列表 ?search=&category=&district= |
| GET /api/restaurants | 无 | 美食列表 |
| GET /api/routes | 无 | 路线列表 |
| GET /api/streets | 无 | 街道列表 |
| POST /api/auth/register | 无 | 注册 |
| POST /api/auth/login | 无 | 登录 → JWT |
| POST /api/{type}/{id}/review | 需登录 | 发表评价 |
| POST /api/{type}/{id}/bookmark | 需登录 | 标记想去/去过 |
| CRUD /api/admin/** | ADMIN | 管理后台 |

## 需求文档
参见 [REQUIREMENTS.md](./REQUIREMENTS.md)
