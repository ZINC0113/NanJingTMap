# 金陵寻迹 — 需求文档 v4

> Map-First 极简设计 · 六大视角地图 · 景点 × 美食 × 路线 × 街道历史

---

## 1. 核心理念

**一张地图，三重视角。** 打开网站就是一幅完整的南京地图——街道以色块划分，景点和美食标注其上。用户可以自由切换视角，发现南京的好玩、好吃、好故事。

**数据来源**：小红书、抖音、大众点评的公开内容（合法爬取 + API，注明出处）。

---

## 2. 技术架构

| 层 | 技术 |
|----|------|
| 前端 | React 19 + Vite + TypeScript + Tailwind CSS 4 |
| 地图 | 高德地图 JS API 2.0 |
| 后端 | Spring Boot 3 + Spring Security + JPA + MySQL 8 |
| 认证 | JWT（邮箱 + 密码） |
| 图片 | 本地文件系统 |
| 数据采集 | Node.js 脚本（cheerio + axios）→ 爬取后存入 MySQL |

---

## 3. 用户角色

| 角色 | 权限 |
|------|------|
| **游客** | 浏览地图、看景点/美食/街道标记、点开详情卡（看简介+评价）、搜索 |
| **注册用户** | 以上 + 打卡/标记想去或想吃、发表评价、看个人足迹地图 |
| **管理员** | 以上 + 后台管理景点/美食/街道/评价/用户 |

---

## 4. 页面设计

### 4.1 首页 — 全屏地图 + 侧边菜单

```
┌──────────────────────────────────────────────────────┐
│ ☰ 🏯 金陵寻迹    🔍 搜索...      👤 登录/个人中心     │ ← 半透明顶栏
├────────────┬─────────────────────────────────────────┤
│ 侧栏 380px │           🗺️ 当前选中地图                 │
│ (可收起)   │                                         │
│            │    ┌──────┐                              │
│ 👤 个人     │    │ 玄武区 │  🔵 景点标记               │
│   ⭐ 收藏   │    │(米色) │  🟠 美食标记               │
│   ✅ 已打卡 │    └──────┘        ┌──────┐             │
│            │             🔵   │ 秦淮区 │  🟠        │
│ 🗺️ 主界面   │    ┌──────┐     │(鸭绿) │   🔵        │
│   🌏 总地图 │ ←  │ 鼓楼区 │     └──────┘              │
│   🍜 美食   │ 当前│(雾粉) │ 🟠        🟠              │
│   🏛 景点   │ 选中 └──────┘                             │
│   🛤️ 路线   │          ┌──────┐                     │
│            │          │ 雨花台 │                     │
│ 地图内筛选  │          │(天蓝) │                     │
│ [🔍 搜索]  │          └──────┘                     │
│ [🎚 筛选▼] │                                         │
│            │                                         │
│ 📋 列表     │                                         │
│ (当前地图   │                                         │
│  的数据)    │   ┌─────────────────────────────────┐  │
│            │   │ 🍜 李记清真馆 ⭐4.7 · 秦淮区    │  │ ← 底部
│            │   │ 百年老店，锅贴一绝...           │  │   详情卡
│            │   │ [❤想去] [✅去过] [✏评价] [详情→]│  │
│            │   │ 📸 来自大众点评 · 128条评价     │  │
│            │   └─────────────────────────────────┘  │
└────────────┴─────────────────────────────────────────┘
```

**顶栏**（约 48px，半透明白底 `bg-white/80 backdrop-blur`）：
- 左侧：`☰` 侧栏收起/展开 + Logo「🏯 金陵寻迹」
- 中间：搜索框（输入时下拉补全）
- 右侧：登录按钮（已登录显示头像 + 下拉菜单）

**侧边菜单**（宽 380px，毛玻璃，可收起为 40px 窄条）：

```
┌──────────────────────────────┐
│                              │
│  👤 个人                      │  ← 一级菜单（可折叠）
│    ⭐ 收藏                   │  ← 二级菜单
│    ✅ 已打卡                 │  ← 二级菜单
│                              │
│  🗺️ 主界面 (默认展开)         │  ← 一级菜单（可折叠）
│    🌏 总地图    ← 当前选中   │  ← 二级菜单（平级四个地图）
│    🍜 美食                   │     点击切换地图视角
│    🏛 景点                   │
│    🛤️ 受欢迎的路线            │
│                              │
│  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─     │  ← 分隔线
│                              │
│  📋 当前地图数据列表           │  ← 随选中地图切换内容
│  [🔍 搜索] [🎚 筛选▼]        │
│                              │
│  ▼ 📁 玄武区 ●(米色)  8      │  ← 树形数据（仅总地图显示全部，
│    🏛 中山陵     ⭐4.8      │      美食地图仅显示美食，
│    🍜 刘长兴面馆  ⭐4.6      │      景点地图仅显示景点，
│    ...                       │      路线地图仅显示路线）
│  ▶ 📁 秦淮区 ●(鸭绿) 10     │
│  ▶ 📁 鼓楼区 ●(雾粉)  4     │
│  ...                         │
└──────────────────────────────┘
```

**菜单交互规则**：

| 用户点击 | 地图变化 | 侧栏列表变化 |
|---------|---------|------------|
| 🌏 总地图 | 显示全部内容：景点 + 美食 + 街道色块 | 树形展示全部（景点+美食+街道） |
| 🍜 美食 | 地图仅显示美食标记，隐藏景点标记 | 树形仅展示美食，按区折叠 |
| 🏛 景点 | 地图仅显示景点标记，隐藏美食标记 | 树形仅展示景点，按分类+区折叠 |
| 🛤️ 路线 | 地图显示热门路线轨迹线 | 路线卡片列表 |
| ⭐ 收藏 | 地图仅显示已收藏/想去(吃)的项 | 收藏列表 |
| ✅ 已打卡 | 地图仅显示已打卡/吃过的项（实心★） | 打卡时间线列表 |

**四个主地图定义**：

| 地图 | 内容 | 标记 | 街道色块 | 树形数据 |
|------|------|------|---------|---------|
| 🌏 总地图 | 全部 | 景点圆点 + 美食方点 | ✅ 4色 | 景点 + 美食 + 街道 |
| 🍜 美食 | 仅美食 | 按菜系分色方点 | ✅ 4色 | 美食按区分类 |
| 🏛 景点 | 仅景点 | 按分类5色圆点 | ✅ 4色 | 景点按区分类 |
| 🛤️ 路线 | 热门路线 | 路线轨迹线 + 起终点标记 | ✅ 4色 | 路线卡片列表 |

**树节点图标体系**：

| 类型 | 图标 | 颜色 | 说明 |
|------|------|------|------|
| 行政区 | ● 色点 | 4 色之一 | 与地图色块一致 |
| 景点-历史古迹 | 🏛 | 古铜色 | |
| 景点-自然风光 | 🌿 | 绿色 | |
| 景点-文化场馆 | 🏛 | 蓝色 | |
| 景点-纪念陵园 | 🕯 | 紫色 | |
| 景点-现代地标 | 🏙 | 橙色 | |
| 美食 | 🍜 | 橙红色 | 统一暖色系 |
| 街道 | 📜 | 棕色 | |

**筛选面板**（点击 `🎚 筛选▼` 展开）：
```
┌──────────────────────────┐
│ 类型                      │
│ ☑ 景点  ☑ 美食  ☐ 街道    │
│                          │
│ 景点分类 (仅景点)          │
│ ☑ 历史古迹  ☑ 自然风光    │
│ ☑ 文化场馆  ☑ 纪念陵园    │
│ ☑ 现代地标               │
│                          │
│ 美食分类 (仅美食)          │
│ ☑ 小吃  ☑ 正餐  ☑ 甜品   │
│ ☑ 面馆  ☑ 老字号         │
│                          │
│ 行政区                    │
│ ☑ 玄武  ☑ 秦淮  ☑ 鼓楼   │
│ ☑ 建邺  ...             │
│                          │
│ 数据来源                  │
│ ☑ 小红书  ☑ 抖音  ☑ 大众点评│
│                          │
│ [重置]          [应用]    │
└──────────────────────────┘
```

**地图标记设计**：

| 类型 | 标记形状 | 颜色 | 大小 |
|------|---------|------|------|
| 景点 | 圆形 ● | 按分类 5 色 | 10px |
| 美食 | 圆角方形 ◆ | 橙红色 `#e74c3c` | 10px |
| 聚合气泡 | 圆形数字 | 灰色 | 随数量变大 |
| 已打卡/去过 | 实心 ★ | 金色 | 12px |

**右下角浮动按钮组**（垂直排列，圆形）：
- 📍 定位到我的位置
- 🔄 重置地图视角

**搜索行为**：
- 输入关键词 → 下拉补全（景点 + 美食 + 街道混合展示，前面带图标区分类型）
- 选中某项 → 树自动展开对应父节点 → 地图飞入 → 底部滑出详情卡

---

### 4.2 底部详情卡

> 点击地图标记 或 树节点 → 底部滑出

**景点详情卡**：

```
┌──────────────────────────────────────────────────┐
│  🏛️ 中山陵                                       │
│  ⭐ 4.8 · 历史古迹 · 玄武区 · 石象路7号           │
│  免费 · 08:30-17:00（周一闭馆）                  │
│                                                  │
│  中山陵是中国近代伟大的民主革命先行者...           │
│                                                  │
│  🏷️ 5A景区 · 世界文化遗产 · 民国建筑              │
│                                                  │
│  [❤ 想去(128)] [✅ 去过(3.2万)] [✏️ 写评价] [详情→]│
│                                                  │
│  热门评价 (共 256 条)                             │
│  ┌──────────────────────────────────────────┐   │
│  │ 👤 旅行者小王  ⭐⭐⭐⭐⭐  3天前              │   │
│  │ 非常震撼！秋天的石象路美得像画一样...       │   │
│  │ 📸 来自小红书 · 👍 128                    │   │
│  └──────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────┐   │
│  │ 👤 南京土著  ⭐⭐⭐⭐  1周前                │   │
│  │ 建议早上8点去，人少...                    │   │
│  │ 📸 来自大众点评 · 👍 56                   │   │
│  └──────────────────────────────────────────┘   │
└──────────────────────────────────────────────────┘
```

**美食详情卡**：

```
┌──────────────────────────────────────────────────┐
│  🍜 李记清真馆                                   │
│  ⭐ 4.8 · 小吃/锅贴 · 秦淮区 · 打钉巷1号          │
│  ¥32/人 · 05:30-19:30                           │
│                                                  │
│  南京最出名的牛肉锅贴，从早排到晚...              │
│                                                  │
│  🏷️ 百年老店 · 秦淮八绝 · 必吃榜                 │
│  🍽️ 招牌：牛肉锅贴 · 牛肉馄饨 · 牛肉煎包         │
│                                                  │
│  [❤ 想吃(856)] [✅ 吃过(1.8万)] [✏️ 写评价] [详情→]│
│                                                  │
│  热门评价 (共 389 条)                             │
│  ┌──────────────────────────────────────────┐   │
│  │ 👤 吃货小分队  ⭐⭐⭐⭐⭐  2天前              │   │
│  │ 排队40分钟也值！锅贴底酥皮薄汁多...        │   │
│  │ 📸 来自抖音 · 👍 3.2k                    │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  数据来源：大众点评 · 小红书 · 抖音               │
└──────────────────────────────────────────────────┘
```

**街道详情卡**：与之前相同，包含历史时间轴、关联景点和美食。

---

### 4.3 完整详情页（从卡片点击[详情→]进入）

| 模块 | 景点详情页 | 美食详情页 | 街道详情页 |
|------|----------|----------|----------|
| 图片 | 轮播 | 轮播（菜品图） | 代表图 |
| 基本信息 | 名称/地址/分类/门票/时间/季节 | 名称/地址/菜系/人均/营业时间 | 名称/区划/面积/旧称 |
| 详细介绍 | 富文本 | 推荐理由 | - |
| 招牌推荐 | - | ✅ 招牌菜列表 | - |
| 历史时间轴 | - | - | ✅ |
| 标签 | tags | tags（含平台标签如"必吃榜"） | - |
| 关联 | 所属街道 | 所在街道 | 关联景点+美食 |
| 数据出处 | source | source（小红书/抖音/大众点评链接） | source |
| 打卡区 | ❤ 想去 / ✅ 去过 | ❤ 想吃 / ✅ 吃过 | 同左 |
| 评论区 | ✅ | ✅ | ✅ |

---

### 4.4 个人视图（⭐ 收藏 / ✅ 已打卡）

> 点击菜单「⭐ 收藏」或「✅ 已打卡」切换，是地图 + 列表的组合视图，无需单独路由。

**收藏视图**（⭐ 收藏）：
- 地图仅显示已标记「想去/想吃」的点（空心 ♡）
- 侧栏列表：收藏列表，按类型分组（景点 / 美食）
- 点击列表项 → 地图飞入 → 底部详情卡

**已打卡视图**（✅ 已打卡）：
- 地图仅显示已打卡/吃过的点（实心 ★ 金色）
- 侧栏列表：打卡时间线，按日期倒序
- 底部统计条：`🏛 去过 8 · 🍜 吃过 12 · ❤ 收藏 15`

**游客访问**：未登录时点击 ⭐ 收藏 或 ✅ 已打卡 → 跳转登录页

---

### 4.5 登录/注册页

居中卡片式，模糊地图背景：
- 邮箱 + 密码（登录）
- 邮箱 + 密码 + 昵称（注册）

---

## 5. 数据采集方案

### 5.1 数据来源

| 平台 | 采集内容 | 采集方式 |
|------|---------|---------|
| **大众点评** | 餐厅信息（名称/地址/坐标/人均/菜系/评分/评价数）、热门评价摘要、招牌菜 | 公开页面爬取 |
| **小红书** | 热门笔记标题/摘要/点赞数、打卡定位、推荐标签 | 公开笔记爬取 |
| **抖音** | 热门视频标题/话题标签/定位 | 公开接口 |

### 5.2 采集道德规范

- 仅采集**公开可访问**内容
- 请求间隔 ≥ 3 秒，避免对平台造成压力
- 设置合规的 User-Agent
- **摘要引用**而非全文复制评价内容
- 每条数据记录原始来源 URL
- 数据仅供个人学习展示

### 5.3 采集流程

```
爬虫脚本 (Node.js)
│
├── step1: 爬取大众点评"南京美食"列表
│   ├── 按区域/菜系分类抓取
│   ├── 获取：店名、地址、坐标、人均、评分、评价数
│   └── 输出 → raw/dianping-restaurants.json
│
├── step2: 爬取小红书"南京美食""南京旅游"热门笔记
│   ├── 提取打卡定位 → 关联到具体 POI
│   ├── 提取推荐标签（必吃/排队王/老字号等）
│   └── 输出 → raw/xiaohongshu-posts.json
│
├── step3: 爬取抖音"南京美食""南京打卡"话题
│   ├── 提取热门视频的定位和标签
│   └── 输出 → raw/douyin-videos.json
│
├── step4: 多源聚合去重
│   ├── 按名称 + 坐标模糊匹配
│   ├── 同一 POI 合并多平台数据
│   ├── 摘录代表性短评（每条 ≤50字 + 来源标注）
│   └── 输出 → public/data/restaurants.json
│
└── step5: 景点数据（百度百科 + 高德POI）
    └── 输出 → public/data/attractions.json
```

### 5.4 美食数据字段

```typescript
interface Restaurant {
  id: string;
  name: string;                // 李记清真馆
  category: RestaurantCategory; // snack / formal / dessert / noodle / timehonored
  location: {
    lng: number;
    lat: number;
    address: string;
    district: NanjingDistrict;
  };
  description: string;         // 推荐理由（综合多平台）
  avgPrice: string;            // 人均 ¥32
  openingHours: string;
  signature: string[];         // 招牌菜 ["牛肉锅贴", "牛肉馄饨", "牛肉煎包"]
  rating: number;
  images: string[];
  tags: string[];              // ["百年老店", "秦淮八绝", "必吃榜", "排队王"]
  sources: DataSource[];       // 多平台来源标注
  reviewCount: number;
}

interface DataSource {
  platform: 'dianping' | 'xiaohongshu' | 'douyin';
  url: string;                 // 原始链接
  platformRating?: number;     // 平台评分
  hotNote?: string;            // 热门笔记/评价摘要（≤50字）
  hotNoteLikes?: number;       // 点赞数
}

type RestaurantCategory = 'snack' | 'formal' | 'dessert' | 'noodle' | 'timehonored';
```

---

## 6. 数据库实体

```
             ┌──────────────────────┐
             │       user           │
             └────┬─────┬─────┬─────┘
                  │     │     │
        ┌─────────┤     │     └──────────┐
        ▼         ▼     ▼                ▼
     review   bookmark  post           route
        │
   ┌────┴────┬─────────┐
   ▼         ▼         ▼
attraction restaurant street
                  │
          ┌───────┴───────┐
          ▼               ▼
   street_history    history_event
```

| 表 | 核心字段 | 说明 |
|----|---------|------|
| **user** | id, nickname, email, password_hash, avatar, bio, role, created_at | 用户 |
| **attraction** | id, name, name_en, category, lng, lat, address, district, description, detail, images, rating_avg, ticket_price, opening_hours, best_season, tags, source | 景点 |
| **restaurant** | id, name, category, lng, lat, address, district, description, avg_price, opening_hours, signature, images, rating_avg, tags, review_count, created_at | 美食 |
| **restaurant_source** | id, restaurant_id, platform, url, platform_rating, hot_note, hot_note_likes | 美食多平台来源 |
| **route** | id, name, description, waypoints_json, total_distance, estimated_hours, tags, images, likes_count, created_at | **新增：热门路线** |
| **route_waypoint** | id, route_id, target_type, target_id, sort_order | **路线途经点（关联景点/美食）** |
| **street** | id, name, district, type, center_lng, center_lat, boundary_json, area, population, image, source | 街道 |
| **street_history** | id, street_id, era, start_year, end_year, summary, sort_order | 街道历史 |
| **history_event** | id, period_id, year_label, title, description, image | 历史事件 |
| **review** | id, user_id, target_type, target_id, rating, content, images, likes_count, created_at | 评价（target_type: attraction / restaurant / street / route） |
| **review_like** | id, user_id, review_id, created_at | 评价点赞 |
| **bookmark** | id, user_id, target_type, target_id, type, created_at | 标记（type: want_to_go / been_there） |
| **post** | id, user_id, title, content, images, related_target_type, related_target_id, likes_count, comments_count, created_at | 社区帖子 |
| **post_comment** | id, post_id, user_id, content, created_at | 帖子评论 |

---

## 7. API 端点

### 7.1 公开 API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/attractions` | 景点列表 |
| GET | `/api/attractions/{id}` | 景点详情 |
| GET | `/api/restaurants` | 美食列表 |
| GET | `/api/restaurants/{id}` | 美食详情 |
| GET | `/api/routes` | **路线列表** |
| GET | `/api/routes/{id}` | **路线详情（含途经点）** |
| GET | `/api/streets` | 街道列表 |
| GET | `/api/streets/{id}` | 街道详情 |
| GET | `/api/districts` | 行政区划 GeoJSON + 统计 |
| GET | `/api/attractions/{id}/reviews` | 景点评价（分页） |
| GET | `/api/restaurants/{id}/reviews` | 美食评价（分页） |
| GET | `/api/streets/{id}/reviews` | 街道评价（分页） |
| GET | `/api/posts` | 社区帖子 |
| GET | `/api/posts/{id}` | 帖子详情 |

### 7.2 认证 API

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 → JWT |

### 7.3 用户 API（需 JWT）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user/profile` | 个人信息 |
| PUT | `/api/user/profile` | 修改信息 |
| GET | `/api/user/bookmarks` | 我的标记 |
| GET | `/api/user/reviews` | 我的评价 |
| GET | `/api/user/stats` | **我的统计（景点/美食/评价计数）** |
| POST | `/api/attractions/{id}/bookmark` | 标记景点 |
| POST | `/api/restaurants/{id}/bookmark` | **标记美食** |
| POST | `/api/streets/{id}/bookmark` | 标记街道 |
| POST | `/api/attractions/{id}/review` | 评价景点 |
| POST | `/api/restaurants/{id}/review` | **评价美食** |
| POST | `/api/streets/{id}/review` | 评价街道 |
| POST | `/api/reviews/{id}/like` | 点赞评价 |
| POST | `/api/posts` | 发帖 |
| POST | `/api/posts/{id}/comment` | 帖子评论 |

### 7.4 管理 API（ADMIN）

| 方法 | 路径 | 说明 |
|------|------|------|
| CRUD | `/api/admin/attractions/**` | 景点管理 |
| CRUD | `/api/admin/restaurants/**` | **美食管理** |
| CRUD | `/api/admin/streets/**` | 街道管理 |
| DELETE | `/api/admin/reviews/{id}` | 删除评价 |
| DELETE | `/api/admin/posts/{id}` | 删除帖子 |
| GET/PUT | `/api/admin/users` | 用户管理 |

---

## 8. 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页（默认 🌏 总地图） | 公开 |
| `/?view=food` | 🍜 美食地图 | 公开 |
| `/?view=attraction` | 🏛 景点地图 | 公开 |
| `/?view=route` | 🛤️ 路线地图 | 公开 |
| `/attraction/{id}` | 景点完整详情 | 公开 |
| `/restaurant/{id}` | 美食完整详情 | 公开 |
| `/route/{id}` | 路线完整详情 | 公开 |
| `/street/{id}` | 街道完整详情 | 公开 |
| `/login` | 登录 | 公开 |
| `/register` | 注册 | 公开 |
| `/admin/**` | 管理后台 | 管理员 |

---

## 9. 前端组件树

```
App
├── MapPage (所有地图视图共用)
│   ├── TopBar
│   │   ├── SidebarToggle (☰)
│   │   ├── Logo
│   │   ├── SearchInput
│   │   └── UserMenu
│   ├── Sidebar
│   │   ├── MenuSection (一级菜单)
│   │   │   ├── PersonalSection (👤 个人)
│   │   │   │   ├── FavoritesMenu (⭐ 收藏)
│   │   │   │   └── CheckinsMenu (✅ 已打卡)
│   │   │   └── MainSection (🗺️ 主界面)
│   │   │       ├── OverviewMapMenu (🌏 总地图)
│   │   │       ├── FoodMapMenu (🍜 美食)
│   │   │       ├── AttractionMapMenu (🏛 景点)
│   │   │       └── RouteMapMenu (🛤️ 路线)
│   │   ├── Divider
│   │   ├── SearchBar + FilterPanel
│   │   └── DataListPanel (随选中视图切换)
│   │       ├── TreeView (总/美食/景点地图)
│   │       │   └── DistrictNode → ItemLeaf
│   │       ├── RouteCardList (路线地图)
│   │       ├── FavoriteList (收藏视图)
│   │       └── CheckinTimeline (已打卡视图)
│   ├── AmapContainer (全屏地图)
│   │   ├── DistrictPolygonLayer (4色)
│   │   ├── AttractionMarkers (景点地图/总地图)
│   │   ├── RestaurantMarkers (美食地图/总地图)
│   │   └── RouteLines (路线地图)
│   ├── FloatingControls (右下角)
│   │   └── LocateButton
│   └── DetailSheet (底部卡片浮层)
│       ├── AttractionSheet
│       ├── RestaurantSheet
│       ├── RouteSheet
│       └── StreetSheet
│
├── DetailPage (景点/美食/路线/街道完整详情)
│   ├── ImageCarousel
│   ├── InfoSection
│   ├── SignatureSection (美食: 招牌菜)
│   ├── HistoryTimeline (街道)
│   ├── RoutePathView (路线: 轨迹+途经点)
│   ├── SourceBadge
│   ├── BookmarkBar
│   └── ReviewSection
│
├── CommunityPage / PostDetailPage
├── LoginPage / RegisterPage
├── AdminLayout
│
└── shared/
    ├── StarRating, TagChip, SourceBadge
    ├── UserAvatar, ImageUpload
    ├── BottomSheet, TreeNode
    └── MapViewSwitcher (地图视图切换)
```

---

## 10. 地图配色

### 街道色块（4 色循环）

| 颜色 | 色值 | 区域 |
|------|------|------|
| 暖米色 | `#f5f0e8` | 玄武、栖霞、六合 |
| 淡鸭绿 | `#e8f0ee` | 秦淮、雨花台、溧水 |
| 雾粉色 | `#f5eaec` | 鼓楼、江宁、高淳 |
| 天蓝色 | `#eaf0f7` | 建邺、浦口 |

### 景点标记色（按分类）

| 分类 | 色值 | 预览 |
|------|------|------|
| 历史古迹 | `#b45309` | 🟤 |
| 自然风光 | `#16a34a` | 🟢 |
| 文化场馆 | `#2563eb` | 🔵 |
| 纪念陵园 | `#7c3aed` | 🟣 |
| 现代地标 | `#ea580c` | 🟠 |

### 美食标记色

| 类型 | 色值 | 预览 |
|------|------|------|
| 美食（统一） | `#e74c3c` | 🔴 |

### 打卡标记

| 状态 | 色值 | 形状 |
|------|------|------|
| 已打卡/吃过 | `#f59e0b` 金色 | ★ 实心星 |
| 想去/想吃 | 半透明灰 | ♡ 空心 |

---

## 11. V3 → V4 变化总结

| 维度 | V3 | V4 |
|------|-----|-----|
| 侧栏结构 | 区→景点/美食树形 | **两层菜单：个人 + 主界面 → 六大视图** |
| 菜单顶层 | 无 | **👤 个人 / 🗺️ 主界面** |
| 个人菜单 | 无 | **⭐ 收藏 / ✅ 已打卡** |
| 地图视图 | 1 个混合地图 | **4 个平级地图：总地图 / 美食 / 景点 / 路线** |
| 路线功能 | V2 计划 | **V4 正式加入：热门路线地图 + 途经点** |
| 视图切换 | 右下角图层按钮 | **侧栏菜单点击，URL ?view= 参数同步** |
| 数据库 | 12 张表 | **14 张表（+ route + route_waypoint）** |
| 个人页 | 独立 /my 路由 | **嵌入侧栏菜单 ⭐收藏 / ✅已打卡，无跳转** |

**侧栏菜单完整结构**：
```
👤 个人
  ⭐ 收藏      —— 地图显示已收藏项
  ✅ 已打卡    —— 地图显示已打卡项（★ 实心）

🗺️ 主界面
  🌏 总地图    —— 景点 + 美食 + 街道色块
  🍜 美食      —— 仅美食标记
  🏛 景点      —— 仅景点标记
  🛤️ 路线      —— 热门路线轨迹
```

---

> **本文档状态：v4 待确认。** 请审阅以上内容，告诉我哪里需要调整。没问题的话我们进入开发。
