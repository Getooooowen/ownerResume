/**
 * ============================================================
 * 全站内容数据（身份信息由本人编辑；项目/技能源自「冯肖骁个人简历.docx」）
 * 阶段 2 接入 NestJS 后端后，这些内容将改由管理后台维护
 * ============================================================
 */

export interface HeroStat {
  value: number;
  suffix: string;
  label: string;
}

export const profile = {
  /** 顶部 Logo 文案（拼音缩写即可） */
  logo: "Fxx",
  name: "冯肖骁",
  englishName: "FENG XIAOXIAO",
  role: "前端开发工程师",
  tagline:
    "6 年 Web 前端开发经验，精通 Vue 全家桶与 uni-app 跨端开发，擅长「小程序 + 管理后台」双赛道，具备从需求分析到上线迭代的完整业务闭环能力。",
  email: "qiaochun0063962292@126.com",
  location: "中国 · 广州",

  /** 首屏打字机轮播文案 */
  typewriterTitles: [
    "前端开发工程师",
    "Vue 全家桶 / uni-app 跨端",
    "小程序 + 管理后台双赛道",
    "正在解锁全栈 (Node.js)",
  ],

  /** 首屏关键数字（value 会做滚动递增动画） */
  stats: [
    { value: 6, suffix: " 年+", label: "前端开发经验" },
    { value: 10, suffix: " 万+", label: "服务用户规模" },
    { value: 60, suffix: "+", label: "交付高质量模块" },
    { value: 98, suffix: "%+", label: "多端兼容覆盖率" },
  ] satisfies HeroStat[],
};

/* ---------------- 工作经历 ---------------- */

export interface Experience {
  period: string;
  company: string;
  role: string;
  summary: string;
  highlights: string[];
  tech: string[];
}

export const experiences: Experience[] = [
  {
    period: "2025.05 — 至今",
    company: "广州小翅科技有限公司",
    role: "前端开发工程师",
    summary:
      "负责小程序、H5、PC后台等前端开发工作，参与项目需求评审、技术方案讨论、项目开发、问题解决等工作。",
    highlights: [
      "依据产品设计效果图与业务需求，编写高兼容性前端代码，落地产品功能并打造优质用户体验，保障前端页面交互流畅性，多端兼容覆盖率达 98%+。",
      "与 UI 设计师、后端开发工程师高效协同，参与产品需求评审与技术方案讨论，确保前端实现与产品预期、后端接口高度匹配，项目交付准时率 100%。",
      "持续优化前端项目性能，提升页面响应速度与代码质量，解决多端兼容性问题，页面加载速度提升 35% 以上，增强界面友好性与操作易用性。",
    ],
    tech: ["Vue 3", "TypeScript", "uniapp", "Vite", "webpack"],
  },
  {
    period: "2022.02 — 2023.04",
    company: "深圳华平信息技术股份有限公司",
    role: "前端开发工程师",
    summary:
      "负责 Web 前端开发与页面实现，严格遵循 W3C 标准与团队开发规范，深度参与功能测试与代码评审环节。",
    highlights: [
      "基于产品需求与 UI 设计稿，使用 VsCode 完成 Web 前端开发与页面实现，严格遵循 W3C 标准与前端开发规范，累计交付高质量模块 60+。",
      "配合测试部门开展项目功能、兼容性测试，及时定位并修复前端 bug，线上问题率降低 60%，保障项目按需求高质量交付。",
      "遵守团队代码规范，编写可维护、高可读性的前端代码，参与团队代码评审，提出代码优化建议，提升团队开发效率 30%。",
    ],
    tech: ["Vue 2", "JavaScript", "Webpack"],
  },
  {
    period: "2020.04 — 2021.12",
    company: "时励在线科技有限公司",
    role: "前端开发工程师",
    summary:
      "负责企业官网及移动端 Web 页面的开发与迭代，主导前端性能优化与编码规范建设，完成从业务开发到性能优化的第一次进阶。",
    highlights: [
      "负责企业官网及移动端 Web 页面的前端开发与迭代，保障系统在多端的高性能运行与高可靠性，服务用户规模 10 万 +。",
      "主导前端性能优化工作，优化开发模式与编码规范，首屏加载时间缩短 50%，提升团队整体代码质量与开发效率。",
      "开发各类页面 JS 交互功能，解决交互卡顿、响应延迟等问题，实现流畅的用户界面体验；优化页面加载速度，降低首屏加载时间，提升用户满意度。",
    ],
    tech: ["Vue 2", "JavaScript", "Webpack", "Sass", "性能优化"],
  },
];

/* ---------------- 技术栈 ---------------- */

export interface Skill {
  name: string;
  /** 熟练度 0-100：>=90 精通 / >=75 熟练 / >=60 掌握 */
  level: number;
  years: number;
  note?: string;
}

export interface SkillGroup {
  title: string;
  desc: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "前端核心",
    desc: "日常吃饭的家伙，保持手感",
    skills: [
      {
        name: "Vue 2 / Vue 3 全家桶",
        level: 95,
        years: 5,
        note: "Vuex / Vue CLI / Pinia",
      },
      {
        name: "HTML5 / CSS3",
        level: 92,
        years: 5,
        note: "Flex / Grid / 响应式布局",
      },
      {
        name: "JavaScript (ES6+)",
        level: 92,
        years: 5,
        note: "异步编程 / 防抖节流",
      },
      { name: "TypeScript", level: 80, years: 3, note: "项目实战" },
    ],
  },
  {
    title: "跨端开发",
    desc: "小程序 + H5 双线作战",
    skills: [
      {
        name: "uni-app 跨平台",
        level: 90,
        years: 3,
        note: "微信 / 支付宝小程序",
      },
      { name: "微信小程序", level: 88, years: 4, note: "原生 + uni-app 开发" },
      { name: "移动端适配", level: 88, years: 5, note: "异形屏 / 全面屏兼容" },
      {
        name: "跨端性能优化",
        level: 82,
        years: 3,
        note: "分包 / 首屏 / 长列表",
      },
    ],
  },
  {
    title: "UI 与业务能力",
    desc: "把业务做扎实的硬功夫",
    skills: [
      {
        name: "Element / Antd / Vant / uView",
        level: 90,
        years: 4,
        note: "深度定制与二次封装",
      },
      {
        name: "权限系统",
        level: 85,
        years: 3,
        note: "路由 / 菜单 / 按钮级 RBAC",
      },
      { name: "ECharts 数据可视化", level: 78, years: 3 },
      {
        name: "IM / 地图 / 二维码集成",
        level: 82,
        years: 3,
        note: "WebSocket / 高德 LBS",
      },
    ],
  },
  {
    title: "工程化与拓展",
    desc: "正在解锁的第二技能树",
    skills: [
      {
        name: "Webpack 打包优化",
        level: 80,
        years: 4,
        note: "分包策略 / 体积瘦身",
      },
      {
        name: "Sentry 监控体系",
        level: 80,
        years: 3,
        note: "SourceMap 逆向定位 / 告警闭环",
      },
      {
        name: "OSS / COS 云存储",
        level: 78,
        years: 3,
        note: "静态资源托管 / CDN",
      },
      {
        name: "Node.js / MySQL",
        level: 55,
        years: 1,
        note: "本站后端（学习中）",
      },
    ],
  },
];

/* ---------------- 代表项目 ---------------- */

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  name: string;
  tagline: string;
  period: string;
  role: string;
  tech: string[];
  description: string;
  highlights: string[];
  metrics: ProjectMetric[];
  link?: string;
}

export const projects: Project[] = [
  {
    name: "小翅零工 · 求职者端小程序",
    tagline: "面向蓝领与兼职群体的灵活用工求职平台",
    period: "2025 — 至今",
    role: "前端核心开发",
    description:
      "面向求职者的零工兼职平台，提供智能推荐、职位浏览、简历投递、在线沟通等功能。负责首页、职位列表 / 详情、企业详情、简历投递、IM 沟通、我的页面等 7 个核心模块的前端研发。",
    highlights: [
      "利用 keep-alive 动态缓存 + 路由导航守卫，彻底解决长列表返回时滚动位置丢失的痛点",
      "设计移动端高性能长列表方案（触底增量分页 + 下拉防抖刷新），攻克海量职位下的滑动卡顿",
      "构建 JWT 全流程会话拦截与无感登录路由守卫，阻断未授权越权行为",
      "多媒体资产迁移 OSS 托管 + 主包体积压缩，冷启动加载速度提升 30% 以上",
      "引入 Sentry + SourceMap 逆向映射，生产环境偶发 Bug 秒级精准定位与热修复",
    ],
    metrics: [
      { value: "+30%", label: "冷启动速度" },
      { value: "7 个", label: "负责核心模块" },
      { value: "秒级", label: "线上 Bug 定位" },
    ],
    tech: ["uni-app", "Vue 3", "TypeScript", "uView UI", "Sentry", "OSS"],
  },
  {
    name: "小翅零工 · 商家端小程序",
    tagline: "给企业 HR 的灵活用工移动工作台",
    period: "2025 — 至今",
    role: "前端核心开发",
    description:
      "企业端灵活用工管理工具，支持职位发布、员工管理、考勤打卡、排班派单、薪酬结算与 IM 沟通。负责职位发布、员工管理、考勤、排班表、派单、薪酬结算、IM 沟通 7 个业务模块。",
    highlights: [
      "从零设计并封装高性能自定义排班日历组件，契合灵活用工的复杂排班交互",
      "深度集成 IM 即时通讯 SDK：WebSocket 长连接 + 断线重连 + 消息回执 + 离线缓存",
      "全局事件节流拦截 + 表单数据本地缓存，解决复杂表单误触返回的数据丢失问题",
      "结合 qrcode 渲染加密且具时效性的企业级核销与考勤二维码",
      "Scss 网格与流式弹性布局，解决异形屏、全面屏下的多端错位适配",
      "接入 Sentry 用户行为轨迹全录制复现，跨端兼容问题排查效率提升 50% 以上",
    ],
    metrics: [
      { value: "+50%", label: "兼容问题排查效率" },
      { value: "7 个", label: "负责业务模块" },
      { value: "多端", label: "异形屏适配" },
    ],
    tech: ["uni-app", "Vue 2", "Scss", "WebSocket", "Day.js", "Sentry"],
  },
  {
    name: "小翅科技运营管理平台",
    tagline: "支撑全业务线的 PC 运营中后台",
    period: "2025 — 至今",
    role: "前端开发",
    description:
      "运营人员后台，支持用户管理、企业管理、职位管理、数据查看与权限分配。负责登录、企业列表、HR 管理、职位管理、报名数据、权限控制等模块的前端研发。",
    highlights: [
      "落地页面、菜单、行级按钮全维度多级权限模型，按角色精确下发操作权限",
      "借鉴 geeker-admin 架构思想，抽象复用数据表格与搜索表单，常规 CRUD 研发效率成倍提升",
      "自研高阶自定义指令实现请求防抖熔断，根治复杂表单连击导致的重复入库与脏数据",
      "集成高德地图 LBS：逆地理编码 + 智能搜索提示，企业坐标与职位投放地点自动解析回显",
      "对接 Sentry 建立「前端捕获 - 自动化告警 - 研发修复」全链路质量闭环",
    ],
    metrics: [
      { value: "3 级", label: "权限控制粒度" },
      { value: "2×", label: "CRUD 研发效率" },
      { value: "全链路", label: "异常监控闭环" },
    ],
    tech: ["Vue 3", "Element UI", "TypeScript", "高德地图", "Sentry", "Scss"],
  },
];

/* ---------------- 博客（规划中的选题） ---------------- */

export interface PlannedPost {
  title: string;
  desc: string;
  eta: string;
}

export const plannedPosts: PlannedPost[] = [
  {
    title: "uni-app 跨端实战：一套代码跑通小程序与 H5",
    desc: "多端兼容、包体积优化与发布流程的踩坑实录。",
    eta: "即将动笔",
  },
  {
    title: "中后台权限系统设计：从路由、菜单到按钮级 RBAC",
    desc: "以运营管理平台为例，拆解多级权限模型的落地思路。",
    eta: "写作中",
  },
  {
    title: "Sentry 前端监控从 0 到 1",
    desc: "SourceMap 逆向定位、用户行为复现与告警闭环的完整实践。",
    eta: "规划中",
  },
];

/* ---------------- 关于我 ---------------- */

export const about = {
  paragraphs: [
    "2020年入行至今，6年Web前端开发经验，全程负责需求分析、开发、联调、优化、上线与迭代，具备完整的业务闭环落地能力。",
    "精通 Vue 全家桶与 uni-app 跨端开发，深度参与过零工 / 招聘 / 薪酬等中大型项目，擅长「管理后台 + 小程序」双赛道；在权限系统、性能优化、组件封装、复杂交互、大数据列表、跨端兼容上有大量一线实战。",
    "工作之外，我在系统性地补全后端能力（Node.js / MySQL），这个网站就是我的练兵场。读完代码如果想说点什么，欢迎邮件。",
  ],
  values: [
    { label: "业务闭环", desc: "从需求到上线，能扛完整链路" },
    { label: "性能敏感", desc: "慢一秒，就多一批用户转身离开" },
    { label: "长期主义", desc: "写半年后自己还愿意维护的代码" },
  ],
  siteTech: [
    "Vue 3 + TypeScript + Vite",
    "GSAP ScrollTrigger 滚动叙事",
    "Lenis 平滑滚动",
    "手写 Canvas 粒子背景",
    "Element Plus 弹窗交互",
    "Node.js + MySQL 博客后端",
  ],
};
