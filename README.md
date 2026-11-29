# ownerResume · 个人品牌网站（前端主站 + 博客）

> 6年经验前端开发工程师的个人网站：滚动叙事交互 + 双主题设计系统。
> 已接入 PostgreSQL 博客模块（Supabase）：前台浏览文章，后台表单 + Markdown 编辑，支持新建 / 更新 / 删除。

## 技术栈

- **Vue 3**（组合式 API + `<script setup>`）+ **TypeScript**（严格模式）
- **Vite 7** 构建，`@` 路径别名，首页 / 后台多入口
- **GSAP + ScrollTrigger**：滚动叙事、数字滚动、进度线
- **Lenis**：平滑滚动（与 GSAP ticker 集成）
- 手写 **Canvas** 粒子背景（滚出视口自动暂停，节省性能）
- 设计系统基于 CSS 变量（深色 / 浅色双主题），博客阅读弹窗使用 **Element Plus `el-dialog`**
- **Tailwind CSS 3**：按需工具类，已关闭 preflight，主题色映射到站点 CSS 变量（如 `text-accent`、`bg-surface`）
- 博客后端：**Node.js + Express 5 + PostgreSQL**（`postgres.js`，云端用 Supabase），本地常驻部署 + Vercel Serverless Functions 双模式
- Markdown：**marked** 渲染 + **DOMPurify** 清洗
- 可访问性：`prefers-reduced-motion` 降级、键盘可达、语义化标签

## 快速开始

```bash
npm install
cp .env.example .env        # 填入 DATABASE_URL（Supabase 连接串）与后台密码
npm run dev                 # 同时启动 API(3001) 与前端(5173)
```

- 个人主站：<http://localhost:5173>
- 博客管理后台：<http://localhost:5173/admin.html>
- API 健康检查：<http://localhost:3001/api/health>

> 后台默认密码取自 `.env` 的 `ADMIN_PASSWORD`，建议与数据库密码不同。

生产环境：

```bash
npm run build
npm start                   # 同一个服务(3001)同时托管页面与 API
```

访问 <http://localhost:3001>、<http://localhost:3001/admin.html> 与文章页 `/post.html?id=1`。

### 部署到 Vercel

Vercel 只跑 Serverless Functions，不能常驻 Node 进程，所以后端走 `api/[...path].js` 入口（Express app 直接作为 handler），数据库必须用**公网可访问的云数据库**（本地数据库在 Vercel 上连不到，接口会 404/500）。本项目已适配 Supabase（PostgreSQL）。

步骤：

1. **准备 Supabase 项目**：在 [supabase.com](https://supabase.com) 创建项目，记住数据库密码和 Project Ref。免费额度对个人博客足够。
2. **获取连接串**：项目首页右上角 **Connect** → 选择 **Transaction pooler**（`Session` 用 5432、`Transaction` 用 6543，Serverless 必须选 **Transaction / 端口 6543**），复制形如下面的连接串：

   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

   > 关键点：Serverless 必须用 6543 的事务连接池；用户名是 `postgres.[PROJECT-REF]`（带项目前缀），不是单纯 `postgres`。直连 5432 是 IPv6 且在 Vercel 上容易耗尽连接，不要用。
3. **自动建表**：无需手动建表——首次请求时服务会自动创建 `blog_posts` 表及索引（幂等）。如需迁移旧 MySQL 数据，用 `pg_dump`/CSV 导入即可。
4. **Vercel 项目配置**：Framework 选 Vite，Build Command `npm run build`，Output Directory `dist`（通常自动识别，无需 `vercel.json`）。
5. **配置环境变量**（Project Settings → Environment Variables，Production / Preview / Development 都勾上）：

   | 变量 | 示例值 |
   | --- | --- |
   | `DATABASE_URL` | `postgresql://postgres.xxxx:密码@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres` |
   | `ADMIN_PASSWORD` | 后台登录密码 |
   | `TOKEN_SECRET` | 一段固定随机字符串 |

   > 代码对连接池做了 Serverless 优化：`max=1`、`prepare=false`（共享 pooler 的事务模式不支持 prepared statement）、强制 SSL。这些已内置，无需额外配置。
6. **重新部署**：改完环境变量要 Redeploy 才生效。验证 `https://<你的域名>/api/health` 返回 `{"ok":true}` 即成功，再访问 `/api/posts` 应返回文章数组。

> 注意：无 `vercel.json` 时，`api/[...path].js` 会被 Vercel 自动映射为 `/api/*`。前端 API 请求走同源相对路径，无需配 `VITE_API_BASE`。

### 使用 Tailwind CSS

Tailwind 已通过 PostCSS 接入 `src/styles/main.css`，配置在 `tailwind.config.js`。可以直接在 `.vue` 模板里写工具类，例如：

```html
<div class="flex items-center gap-3 text-accent bg-surface">...</div>
```

为兼容原有设计系统，已关闭 Tailwind 的 `preflight` 和 `container`，并把常用颜色 / 字体 / 圆角映射成站点 CSS 变量。

## 博客功能

- 后台 `/admin.html` 登录后可新建、编辑、删除文章，支持草稿 / 发布状态与 Markdown 实时预览
- 前台“博客”区块读取已发布文章：点击卡片进入独立文章页 `/post.html?id=<id>` 阅读正文，卡片上的“快速预览”用 Element Plus `el-dialog` 弹出摘要预览
- 文章页是独立入口，宽屏排版、阅读进度条、回到顶部，完整保留 Markdown 的标题层级、代码块与表格样式
- 数据库表 `blog_posts` 在服务启动时自动创建；API 未连接时前台自动降级展示写作计划
- 管理接口使用 Bearer Token 鉴权，token 为 HMAC 签名的无状态字符串，存于浏览器 sessionStorage，过期时间 12 小时（适配多实例 Serverless）

### 环境变量（`.env`）

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DATABASE_URL` | Supabase Transaction pooler 连接串（优先） | 空 |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | 拆分式连接参数（无 `DATABASE_URL` 时用） | `127.0.0.1` / `5432` / `postgres` / 空 / `postgres` |
| `DB_SSL` | 默认 `require`（Supabase 强制）；本地无 SSL 填 `false` | `require` |
| `DB_POOL_MAX` | 每实例最大连接数，Serverless 保持 `1` | `1` |
| `ADMIN_PASSWORD` | 后台登录密码 | `admin123` |
| `TOKEN_SECRET` | token 签名密钥，多实例必须一致 | 由 `ADMIN_PASSWORD` 派生 |
| `PORT` | API 服务端口（仅本地） | `3001` |

> 这套环境变量本地写在 `.env`，部署到 Vercel 时填在 Project Settings → Environment Variables。

### API 一览

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/health` | 健康检查 | 否 |
| GET | `/api/posts` | 已发布文章列表 | 否 |
| GET | `/api/posts/:id` | 文章详情（阅读数 +1） | 否 |
| POST | `/api/admin/login` | 后台登录，返回 token | 否 |
| GET | `/api/admin/posts` | 全部文章（含草稿） | 是 |
| POST | `/api/admin/posts` | 新建文章 | 是 |
| PUT | `/api/admin/posts/:id` | 更新文章 | 是 |
| DELETE | `/api/admin/posts/:id` | 删除文章 | 是 |

## 目录结构

```
ownerResume/
├─ index.html               # 主站入口（含首屏主题预置脚本）
├─ admin.html               # 博客管理后台入口
├─ .env.example             # 环境变量示例
├─ api/
│  └─ [...path].js          # Vercel Serverless 入口（/api/*）
├─ server/                  # 博客 API
│  ├─ env.js                # 极简 .env 加载器
│  ├─ db.js                 # postgres.js 连接池 + 自动建表 + SSL（Supabase）
│  ├─ app.js                # Express app（路由与鉴权，无监听）
│  └─ index.js              # 本地/自托管入口（含静态托管与监听）
├─ scripts/dev.js           # 并行启动 API 与 Vite
├─ public/favicon.svg
└─ src/
   ├─ main.ts
   ├─ App.vue
   ├─ data/profile.ts       # 全站内容数据（含博客写作计划）
   ├─ api/posts.ts          # 博客接口封装
   ├─ lib/markdown.ts       # Markdown 渲染 + XSS 清洗
   ├─ styles/main.css       # 设计系统 + Markdown 正文样式
   ├─ admin/AdminApp.vue    # 博客管理后台
   ├─ composables/useTheme.ts
   ├─ directives/reveal.ts
   └─ components/           # 主站各区块（Blog.vue 已接入真实数据）
```

## 如何替换内容

**全站展示内容集中在 `src/data/profile.ts`**：姓名、联系方式、经历、技能、项目、写作计划、关于我。替换真实信息无需碰任何组件代码。文章改在 `/admin.html` 里维护，存 Supabase（PostgreSQL）的 `blog_posts` 表。

## 路线图

- [x] 阶段 1：前端主站（示例数据）
- [x] 阶段 2：Node 服务 + PostgreSQL（博客内容 API，Supabase）
- [x] 阶段 3：管理后台（新建 / 编辑 / 删除 + Markdown 预览）
- [x] 阶段 4：博客模块（前台列表 + 文章阅读）
- [ ] 阶段 5：访问统计（埋点 + 看板）
- [ ] 阶段 6：动效打磨、SEO 预渲染、Docker 部署
