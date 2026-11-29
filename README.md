# ownerResume · 个人品牌网站（前端主站 + 博客）

> 5 年经验前端开发工程师的个人网站：滚动叙事交互 + 双主题设计系统。
> 已接入 MySQL 博客模块：前台浏览文章，后台表单 + Markdown 编辑，支持新建 / 更新 / 删除。

## 技术栈

- **Vue 3**（组合式 API + `<script setup>`）+ **TypeScript**（严格模式）
- **Vite 7** 构建，`@` 路径别名，首页 / 后台多入口
- **GSAP + ScrollTrigger**：滚动叙事、数字滚动、进度线
- **Lenis**：平滑滚动（与 GSAP ticker 集成）
- 手写 **Canvas** 粒子背景（滚出视口自动暂停，节省性能）
- 设计系统基于 CSS 变量（深色 / 浅色双主题），博客阅读弹窗使用 **Element Plus `el-dialog`**
- **Tailwind CSS 3**：按需工具类，已关闭 preflight，主题色映射到站点 CSS 变量（如 `text-accent`、`bg-surface`）
- 博客后端：**Node.js + Express 5 + MySQL 5.7+**（`mysql2`）
- Markdown：**marked** 渲染 + **DOMPurify** 清洗
- 可访问性：`prefers-reduced-motion` 降级、键盘可达、语义化标签

## 快速开始

```bash
npm install
cp .env.example .env        # 按实际情况填写 MySQL 密码与后台密码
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
- 管理接口使用 Bearer Token 鉴权，token 存于浏览器 sessionStorage，服务重启后失效

### 环境变量（`.env`）

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DB_HOST` | MySQL 地址 | `127.0.0.1` |
| `DB_PORT` | MySQL 端口 | `3306` |
| `DB_USER` | MySQL 用户 | `root` |
| `DB_PASSWORD` | MySQL 密码 | 空 |
| `DB_NAME` | 数据库名（自动创建） | `owner_resume` |
| `ADMIN_PASSWORD` | 后台登录密码 | `admin123` |
| `PORT` | API 服务端口 | `3001` |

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
├─ server/                  # 博客 API
│  ├─ env.js                # 极简 .env 加载器
│  ├─ db.js                 # 连接池 + 自动建表
│  └─ index.js              # Express 路由与静态托管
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

**全站展示内容集中在 `src/data/profile.ts`**：姓名、联系方式、经历、技能、项目、写作计划、关于我。替换真实信息无需碰任何组件代码。文章改在 `/admin.html` 里维护，存 MySQL。

## 路线图

- [x] 阶段 1：前端主站（示例数据）
- [x] 阶段 2：Node 服务 + MySQL（博客内容 API）
- [x] 阶段 3：管理后台（新建 / 编辑 / 删除 + Markdown 预览）
- [x] 阶段 4：博客模块（前台列表 + 文章阅读）
- [ ] 阶段 5：访问统计（埋点 + 看板）
- [ ] 阶段 6：动效打磨、SEO 预渲染、Docker 部署
