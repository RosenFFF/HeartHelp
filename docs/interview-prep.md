# 心桥 XinBridge — 暑期实习面试备战手册

> 项目全貌 · 技术细节 · 面试问答 · 底气十足
> 撰写日期：2026-06-10

---

## 目录

1. [项目一句话介绍](#一项目一句话介绍)
2. [完整技术栈](#二完整技术栈)
3. [项目架构设计](#三项目架构设计)
4. [核心功能实现细节](#四核心功能实现细节)
5. [项目技术亮点](#五项目技术亮点)
6. [面试官高频提问（附答案）](#六面试官高频提问)
   - [基础必问：Vue 3 核心概念](#61-基础必问vue-3-核心概念)
   - [项目架构与工程化](#62-项目架构与工程化)
   - [路由与权限设计](#63-路由与权限设计)
   - [HTTP 请求与错误处理](#64-http-请求与错误处理)
   - [SSE 流式对话](#65-sse-流式对话)
   - [暗黑模式与主题系统](#66-暗黑模式与主题系统)
   - [国际化 (i18n)](#67-国际化-i18n)
   - [富文本编辑器集成](#68-富文本编辑器集成)
   - [CSS 设计令牌体系](#69-css-设计令牌体系)
   - [组件通信与状态管理](#610-组件通信与状态管理)
   - [调试与排错经验](#611-调试与排错经验)
   - [综合素质考察](#612-综合素质考察)
7. [面试前自查清单](#七面试前自查清单)

---

## 一、项目一句话介绍

**心桥（XinBridge）** 是一个面向心理健康领域的全栈 Web 单页应用（SPA），包含 **用户前台**（AI 心理咨询实时对话、情绪日记记录、心理健康知识库）和 **管理后台**（数据仪表盘、文章 CRUD 管理、咨询记录查看、情绪日志分析），基于 Vue 3 全家桶 + Element Plus 构建，支持中英文双语切换与深色/浅色主题。

---

## 二、完整技术栈

### 2.1 核心框架与构建

| 技术 | 版本 | 角色 |
|------|------|------|
| **Vue 3** | ^3.5.34 | 前端框架，Composition API（`<script setup>`）模式 |
| **Vite** | ^8.0 | 构建工具，开发服务器秒级冷启动，HMR 热更新 |
| **vue-router** | ^4.6.4 | SPA 前端路由（`createWebHistory` 模式） |
| **Pinia** | ^3.0.4 | 状态管理（Vue 3 官方推荐替代 Vuex） |

### 2.2 UI 与样式

| 技术 | 版本 | 角色 |
|------|------|------|
| **Element Plus** | ^2.14.0 | UI 组件库（表单、表格、弹窗、布局等 40+ 组件） |
| **@element-plus/icons-vue** | ^2.3.2 | 图标库（全局注册，模板中按名使用） |
| **Sass** | ^1.97.2 | CSS 预处理器（嵌套、变量、mixins） |
| **ECharts** | ^6.1.0 | 数据可视化（Dashboard 折线图/柱状图） |

### 2.3 业务依赖

| 技术 | 版本 | 用途 |
|------|------|------|
| **axios** | ^1.16.1 | HTTP 请求库，拦截器统一处理 token + 错误 |
| **@microsoft/fetch-event-source** | ^2.0.1 | SSE 事件源，实现 AI 对话流式打字机效果 |
| **@wangeditor/editor** | ^5.1.23 | 富文本编辑器**核心 API**（手动管理生命周期，弃用 Vue wrapper） |
| **vue-i18n** | ^10.0.8 | 国际化框架，中英文双语切换 |
| **dayjs** | (间接依赖) | 日期格式化（情绪日记、文章时间） |

### 2.4 后端接口

- 后端服务器：`http://159.75.169.224:1235`
- 开发环境通过 Vite proxy 转发 `/api` 请求
- 认证方式：登录后返回 token，后续请求在 header 中携带 `token` 字段

---

## 三、项目架构设计

### 3.1 完整目录结构

```
HeartHelp/
├── index.html                     # Vite 入口 HTML，挂载 #app
├── vite.config.js                 # Vite 配置：@ alias + /api proxy
├── package.json                   # 依赖与 npm scripts
│
├── src/
│   ├── main.js                    # 应用入口：样式加载 → initTheme() → 注册插件 → mount
│   ├── App.vue                    # 根组件：el-config-provider（EP 国际化） + router-view
│   ├── style.css                  # 全局 CSS Reset + body 基础样式
│   │
│   ├── config/
│   │   └── index.js               # 全局常量（API 基础 URL）
│   │
│   ├── styles/                    # 🏗️ 设计令牌层（Design Tokens）
│   │   ├── variables.css          # CSS 变量全集（品牌色/中性色/间距/圆角/阴影/排版 light+dark）
│   │   └── element-overrides.scss # Element Plus 全局样式覆盖（圆角/阴影/暗黑补丁）
│   │
│   ├── composables/               # Vue 3 组合式函数（逻辑复用）
│   │   └── useTheme.js            # 深色/浅色主题切换（模块级单例 ref + watchEffect + initTheme）
│   │
│   ├── locales/                   # 🌐 国际化
│   │   ├── index.js               # vue-i18n 初始化 + Element Plus locale 动态加载 + setLang()
│   │   ├── zh-CN.json             # 中文翻译（按 common/nav/auth/home/backend/theme 模块分组）
│   │   └── en-US.json             # 英文翻译（同结构）
│   │
│   ├── router/
│   │   └── index.js               # 路由树（前台/后台/认证三颗子树）+ beforeEach 导航守卫
│   │
│   ├── stores/
│   │   └── admin.js               # Pinia store：侧边栏折叠状态（isCollapsed）
│   │
│   ├── api/
│   │   ├── admin.js               # 后台 API：登录、文章 CRUD、咨询记录、情绪日志、数据统计
│   │   └── frontend.js            # 前台 API：注册、会话、情绪日记、知识库、SSE 流式对话
│   │
│   ├── utils/
│   │   └── request.js             # Axios 实例：请求拦截器（token 注入）+ 响应拦截器（解包/错误分类）
│   │
│   ├── components/                # 🔧 通用组件层
│   │   ├── FrontendLayout.vue     # 前台布局壳：顶栏导航 + 主题/语言切换 + footer
│   │   ├── BackendLayout.vue      # 后台布局壳：Sidebar + Navbar + router-view
│   │   ├── authLayout.vue         # 认证页布局：左右分栏（品牌展示 + 表单）
│   │   ├── Navbar.vue             # 后台顶栏：折叠按钮 + 页面标题 + 主题/语言 + 用户下拉菜单
│   │   ├── Sidebar.vue            # 后台侧边栏：品牌标识 + el-menu 菜单导航 + 折叠动画
│   │   ├── ArticleDialog.vue      # 文章编辑弹窗：表单校验 + 封面图上传 + wangEditor 富文本
│   │   ├── RichTextEditor.vue     # 富文本编辑器核心封装（createEditor API 手动管理生命周期）
│   │   ├── MarkdownRenderer.vue   # Markdown → HTML 渲染器（XSS 防护 + AI 消息样式）
│   │   ├── TableSearch.vue        # 通用搜索表单（动态组件渲染 input/select）
│   │   └── PageHead.vue           # 页面标题 + 操作按钮栏
│   │
│   ├── views/                     # 📄 页面视图层
│   │   ├── home.vue               # 前台首页：渐变 Hero + 品牌文案
│   │   ├── consultation.vue       # ⭐ AI 咨询核心页：SSE 流式对话 + 会话列表 + 情绪花园面板
│   │   ├── emotionDiary.vue       # 情绪日记：评分 + 情绪卡片选择 + 详细记录表单
│   │   ├── frontendKnowledge.vue  # 前台知识库：双栏布局（推荐阅读 + 文章列表 + 分页）
│   │   ├── ArticleDetail.vue      # 文章详情：封面 + 标题区 + 富文本正文 + 标签
│   │   ├── login.vue              # 登录页：表单校验 + token 存储 + 角色路由跳转
│   │   ├── register.vue           # 注册页：表单校验 + 空字段清洗 + 密码确认
│   │   ├── dashboard.vue          # 后台仪表盘：4 个统计卡片 + 3 个 ECharts 图表
│   │   ├── knowledge.vue          # 后台文章管理：搜索 + 表格 + 分页 + 发布/下线/删除
│   │   ├── consultations.vue      # 后台咨询记录：会话列表 + 对话详情弹窗
│   │   └── emotional.vue          # 后台情绪日志：搜索 + 表格 + 双栏详情弹窗（基础信息+AI分析）
│   │
│   └── assets/                    # 静态资源（机器人图标、情绪表情图片等）
│
├── docs/
│   ├── learning-notes.md          # 学习笔记（踩坑合集，持续更新）
│   ├── project-doc.md             # 项目技术文档
│   └── interview-prep.md          # 📌 本文档
│
└── CLAUDE.md                      # 项目规范（学习笔记规则 + UI 设计规范 + 品牌配色）
```

### 3.2 分层架构设计思想

```
┌─────────────────────────────────────────────────┐
│                  视图层 (views)                   │  ← 页面级逻辑、数据获取、业务交互
├─────────────────────────────────────────────────┤
│              通用组件层 (components)              │  ← 布局壳（3 个 Layout）、可复用 UI 单元
├────────────────────┬────────────────────────────┤
│ 状态管理 (stores)   │      接口层 (api)           │  ← Pinia 全局状态、HTTP 请求函数
├────────────────────┴────────────────────────────┤
│              工具层 (utils / config)              │  ← Axios 实例+拦截器、全局常量
├─────────────────────────────────────────────────┤
│   路由层 (router)   │   composables / locales    │  ← 导航守卫、主题逻辑、国际化
├─────────────────────────────────────────────────┤
│          基础设施层 (styles / main.js)            │  ← CSS 变量令牌、样式覆盖、应用入口
└─────────────────────────────────────────────────┘
```

**各层职责明确、单向依赖：** 上层可以引用下层，下层绝不引用上层。视图层不知道 HTTP 请求的细节（它只调 API 函数），API 层不知道视图的存在。

### 3.3 页面路由结构

```
/                           → FrontendLayout → home.vue          （前台首页 - 公开）
/consultation               → FrontendLayout → consultation.vue  （AI 咨询 - 需登录）
/emotion-diary              → FrontendLayout → emotionDiary.vue  （情绪日记 - 需登录）
/knowledge                  → FrontendLayout → frontendKnowledge.vue （知识库 - 公开）
/knowledge/:id              → FrontendLayout → ArticleDetail.vue （文章详情 - 公开）

/auth/login                 → AuthLayout → login.vue             （登录 - 公开）
/auth/register              → AuthLayout → register.vue          （注册 - 公开）

/back/dashboard             → BackendLayout → dashboard.vue      （数据仪表盘 - 管理员）
/back/knowledge             → BackendLayout → knowledge.vue      （文章管理 - 管理员）
/back/consultations         → BackendLayout → consultations.vue  （咨询记录 - 管理员）
/back/emotional             → BackendLayout → emotional.vue      （情绪日志 - 管理员）

/:pathMatch(.*)*            → 重定向至 /                         （404 兜底）
```

---

## 四、核心功能实现细节

### 4.1 路由守卫 — 三级角色权限

**文件：** `src/router/index.js` — `router.beforeEach()`

**三种角色路由策略：**

| 角色 | userType | 可访问页面 | 限制 |
|------|----------|-----------|------|
| 未登录 | — | `/`、`/auth/*` | 访问其他页面 → 重定向登录页（记住目标路径） |
| 普通用户 | 1 | 所有前台页面 | `/back/*` 禁止 → 重定向首页；`/auth/*` 禁止 → 回首页 |
| 管理员 | 2 | 所有前台 + 后台 | `/auth/*` 禁止 → 回 Dashboard（已登录不需重复认证） |

**关键实现细节：**
- 登录后跳回原页面：`next({ path: "/auth/login", query: { redirect: to.fullPath } })`
- `localStorage.getItem("userInfo")` 返回字符串，必须 `JSON.parse()` 后才能访问 `.userType`
- 守卫逻辑遵循"按需拦截"原则——只拦截明确不该访问的路径，其余放行

### 4.2 Axios 拦截器 — 统一请求/响应处理

**文件：** `src/utils/request.js`

**请求拦截器：**
- 白名单机制：`/user/add`（注册）和 `/user/login`（登录）不携带 token
- 其他所有请求自动从 `localStorage` 读取 token 注入 `config.headers.token`
- 开发调试：打印请求 method、URL、headers、body

**响应拦截器（成功回调）：**
- 统一解包：`response.data.data`（后端统一格式 `{code, msg, data}`）
- `code === "200"`（兼容 string/number）→ 返回 `data.data`
- `code === "-1"` → 区分业务错误（公开接口只提示）和认证失效（清 token + 跳登录）
- 其他 code → `ElMessage.error` 提示

**响应拦截器（错误回调）：**
- `Network Error` / `timeout` → 友好提示"网络连接失败"

**面试要点：** 拦截器的洋葱模型——请求拦截器后注册先执行，响应拦截器先注册先执行。

### 4.3 SSE 流式 AI 对话 — 打字机效果

**文件：** `src/api/frontend.js` — `sendStreamMessage()` + `src/views/consultation.vue` — `startAIRsponse()`

**技术方案：** 使用 `@microsoft/fetch-event-source` 库（基于原生 `fetch`）而非 `EventSource`，因为：
- `EventSource` 只支持 GET 请求，不支持自定义 headers（无法携带 token）
- 本项目需要 POST 请求 + JSON body + 自定义 `token` header

**数据流（以 consultation.vue 为例）：**

```
用户输入消息
  │
  ▼
sendMessage()
  ├─ 临时会话 → startSession() 创建会话（一次性完成创建+首条消息+AI 回复）
  └─ 已有会话 → startAIRsponse(sessionId, text)
       │
       ▼
     fetchEventSource("/api/psychological-chat/stream", {
       method: "POST",
       headers: { token, "Content-Type": "application/json" },
       body: JSON.stringify({ sessionId, userMessage }),
       signal: ctrl.signal,
       onopen()    → 检查 HTTP 状态码（非 200 抛异常）
       onmessage() → 解析 SSE data → 累加内容到 aiMessage.content
                      ├─ 兼容多种后端格式（data.content / choices[0].delta.content）
                      ├─ [DONE] 信号 → 加载情绪分析 → 停止流
                      └─ 非 JSON → 直接当文本追加
       onerror()   → 标记 aiMessage.isError = true → 显示错误样式
       onclose()   → isAiTyping = false
     })
```

**关键状态管理：**
- `isAiTyping`：防止用户重复发送（发送按钮 disabled）
- `AbortController`：错误时主动取消 SSE 连接
- AI 消息气泡带 `ai_` 前缀 ID + 随机后缀，确保 v-for 的 key 唯一

### 4.4 情绪花园 — 实时情绪分析面板

**文件：** `src/views/consultation.vue` — 左侧边栏情绪花园区域

**功能：** 每次用户发送消息后 / 点击会话后，调用 `getSessionEmotions(sessionId)` 获取 AI 对当前会话的情绪分析结果。

**展示内容：**
| 元素 | 数据来源 | 视觉表现 |
|------|---------|---------|
| 主情绪名称 | `primaryEmotion` | 粉色渐变圆形徽章 |
| 情绪评分 | `emotionScore` (0-100) | 3 级强度圆点（31/61 分界） |
| 风险等级 | `riskLevel` (0-3) | 正常/关注/预警/危机 文本 |
| 温暖建议 | `suggestion` | 💝 卡片 |
| 治愈行动 | `improvementSuggestions[]` | ✨ 行动列表 |
| 风险提示 | `riskDescription` | ⚠️ 黄色警告卡片 |

**关键细节：** 后端不同接口对 sessionId 格式不一致——情绪 API 需要 `"session_27681"` 格式，消息 API 需要 `"27681"` 格式。通过 `toNumericId()` / `session_` 前缀统一处理。

### 4.5 暗黑模式 — CSS 变量双色板

**文件：** `src/composables/useTheme.js` + `src/styles/variables.css`

**实现原理：**

```
用户点击 🌙 按钮
  │
  ▼
toggleTheme()
  ├─ theme.value = 'dark' | 'light'
  ├─ document.documentElement.classList.toggle('dark')
  └─ localStorage.setItem('theme', theme.value)
       │
       ▼
  html.dark 选择器生效
       │
  ┌────┼──────────────┐
  ▼    ▼              ▼
EP组件   自定义CSS变量  浏览器原生控件
（内置） （variables.css）（color-scheme: dark）
```

**防白屏闪烁（FOUC）：**
在 `main.js` 中 `app.mount()` **之前**同步执行 `initTheme()`：
```js
// main.js — 在 Vue 实例创建前执行
initTheme();  // 同步：读 localStorage → 设置 html.dark class
// ... 然后才创建 app、注册插件、mount
```

**CSS 变量双色板示例：**
```css
:root {
  --bg-card: #FFFFFF;        /* 浅色 */
  --text-primary: #1F2937;
}
html.dark {
  --bg-card: #16213E;        /* 深色 */
  --text-primary: #E5E7EB;
  color-scheme: dark;        /* 浏览器原生控件也变暗 */
}
```

### 4.6 国际化 — 中英文全站切换

**文件：** `src/locales/index.js` + `src/locales/{zh-CN,en-US}.json`

**三层覆盖策略：**

| 层级 | 覆盖范围 | 实现方式 |
|------|---------|---------|
| 自定义文案 | 模板中所有文本 | `{{ $t('nav.home') }}` / `t('auth.loginSuccess')` |
| Element Plus 组件 | 分页、表格空数据等 | `el-config-provider :locale="elLocale"` |
| 表单校验信息 | 实时切换语言后重新校验 | `message: () => t('auth.usernamePlaceholder')` |

**Element Plus locale 懒加载：**
```js
// 首次切换语言时动态 import，不是全量打包
const [zhCnLocale, enLocale] = await Promise.all([
  import("element-plus/dist/locale/zh-cn.mjs"),
  import("element-plus/dist/locale/en.mjs"),
]);
```

**JSON 按功能模块分组：** `common` / `nav` / `auth` / `home` / `backend` / `theme` / `language`，避免 key 冲突，方便维护。

### 4.7 wangEditor 富文本编辑器 — 核心 API 集成

**文件：** `src/components/RichTextEditor.vue`

**为什么不使用 Vue wrapper 组件：** `@wangeditor/editor-for-vue@5.1.12` 是 2022 年为 Vue 3.0-3.4 编译的，与 Vue 3.5+ 的 vnode hoisting 优化不兼容，内部 ref 报 `Missing ref owner context` 错误，编辑器完全无法输入。

**解决方案：** 使用 `@wangeditor/editor` 核心 API，在 Vue 生命周期中手动管理：
```
onMounted → createEditor() + createToolbar() → 监听 change/created/destroyed 事件
onBeforeUnmount → editor.destroy()
```

**v-model 实现：** 通过 `editor.on('change')` 触发 `emit('update:modelValue', html)` 实现双向绑定。编辑模式下通过 `emit('created', editor)` 通知父组件调用 `editor.setHtml()`。

### 4.8 Dashboard 数据可视化

**文件：** `src/views/dashboard.vue`

**3 个 ECharts 图表：**
| 图表 | 类型 | 数据来源 |
|------|------|---------|
| 情绪趋势分析 | 双 Y 轴折线图（情绪评分 + 记录数量） | `aiData.emotionTrend[]` |
| 咨询活动统计 | 双系列柱状图（会话数量 + 参与用户数） | `aiData.consultationStats.dailyTrend[]` |
| 用户活跃度趋势 | 4 线折线图（活跃/新增/日记/咨询用户） | `aiData.userActivity[]` |

**ECharts 集成规范（踩坑总结）：**
1. 每个图表用独立 ref（`emotionChartRef` ≠ `consultationChartRef`）
2. API 返回后在 `.then()` 中调用 `initXxxChart()`
3. `window.addEventListener('resize', () => chart?.resize())` 确保自适应
4. 数据初始化提供完整嵌套默认值，防止 `undefined.xxx` 导致组件崩溃

---

## 五、项目技术亮点

| 亮点 | 详细说明 |
|------|---------|
| **企业级设计令牌系统** | 自建 CSS 变量体系（品牌色/中性色/间距/圆角/阴影/排版），全站 60+ 处引用，一键切换主题 |
| **暗黑模式零白屏** | `initTheme()` 在 Vue 挂载前同步执行，消除 FOUC（Flash of Unstyled Content） |
| **全站国际化** | vue-i18n Composition API 模式 + Element Plus locale 联动，覆盖模板/JS/表单校验三层 |
| **SSE 流式对话** | 使用 `fetchEventSource` 支持 POST + 自定义 headers，兼容多种后端返回格式 |
| **绕过不兼容的第三方 Vue 组件** | 弃用 wangEditor Vue wrapper，手动用核心 API 管理编辑器生命周期，解决了 Vue 3.5 兼容问题 |
| **三级角色路由守卫** | 未登录/普通用户/管理员三级权限，支持登录后跳回原路径 |
| **Axios 拦截器链** | 统一 token 注入、响应解包（兼容 string/number code）、错误分类处理（业务错误 vs 认证失效 vs 网络异常） |
| **前后端数据清洗** | 注册时删除空的非必填字段（`nickname`/`phone`），避免空字符串触发后端校验失败 |
| **防御性编程** | 模板 `v-if` 守卫 + `Array.isArray()` 类型检查 + JSON.parse 前 `typeof` 判断 |

---

## 六、面试官高频提问

### 6.1 基础必问：Vue 3 核心概念

#### Q1: ref 和 reactive 有什么区别？什么时候用哪个？

**答：**

| 维度 | `ref` | `reactive` |
|------|-------|-----------|
| 包装类型 | 任意类型（基本类型 + 对象） | 只能包装对象/数组 |
| 访问方式 | `.value` 取值/赋值 | 直接访问属性 |
| 解构安全 | 解构后仍保持响应式（是对象包裹） | 解构后失去响应式（需要 `toRefs`） |
| 替换整个值 | ✅ `ref.value = newObj` | ❌ 不能直接替换（会断开引用） |
| 模板中 | 自动解包（不用 `.value`） | 直接使用 |

**在这个项目中的实践：**
- 基本类型状态（如 `isAiTyping`、`dialogVisible`）→ `ref`
- 表单数据（如 `formData`、`diaryForm`）→ `reactive`（因为需要整体重置用 `Object.assign`）
- API 返回的嵌套数据 → `ref`（提供完整的默认结构防止深层属性访问报错）

```js
// dashboard.vue — 嵌套对象用 ref 并预设完整默认值
const aiData = ref({
  systemOverview: { totalUsers: 0, activeUsers: 0, ... },
  emotionTrend: [],
  consultationStats: { dailyTrend: [] },
});
```

#### Q2: computed 和 watch 的区别？watchEffect 又是什么？

**答：**

| | `computed` | `watch` | `watchEffect` |
|---|-----------|--------|--------------|
| 返回值 | 有（计算后的值） | 无 | 无 |
| 执行时机 | 惰性（依赖变化时才重新计算） | 惰性（默认） | 立即执行一次 |
| 依赖追踪 | 自动（函数内访问的响应式数据） | 手动指定数据源 | 自动（函数内访问的响应式数据） |
| 典型场景 | 派生状态（格式化、过滤） | 数据变化时执行副作用（API 调用） | 响应式地将副作用与状态同步 |

**项目中的使用：**
```js
// computed — Sidebar 的 activeMenu 是路径的派生状态
const activeMenu = computed(() => route.path.split("/").pop());

// watch — 语言切换后同步 Element Plus locale
watch(locale, () => { elLocale.value = getElLocale(); });

// watchEffect — 暗黑模式自动同步 DOM
watchEffect(() => {
  document.documentElement.classList.toggle("dark", theme.value === "dark");
  localStorage.setItem("theme", theme.value);
});
```

#### Q3: v-model 的本质是什么？如何在自定义组件中实现？

**答：** `v-model` 是语法糖，Vue 编译器将其拆解为：
```html
<!-- 你写的 -->
<MyInput v-model="username" />

<!-- Vue 编译后 -->
<MyInput :modelValue="username" @update:modelValue="username = $event" />
```

**在自定义组件中实现（本项目 ArticleDialog.vue）：**
```js
// 子组件
const props = defineProps({ modelValue: Boolean });
const emit = defineEmits(["update:modelValue"]);

// 通过 computed get/set 桥接，避免直接修改 props（props 只读）
const dialogVisible = computed({
  get() { return props.modelValue; },
  set(val) { emit("update:modelValue", val); },
});
```

**多个 v-model（Vue 3 新特性）：** `v-model:title="xxx"` 对应 `update:title` 事件。

#### Q4: Vue 3 组件通信有哪些方式？分别适用什么场景？

**答：**

| 方式 | 方向 | 适用场景 | 项目实例 |
|------|------|---------|---------|
| **props + emit** | 父↔子 | 直接父子组件 | ArticleDialog ⇄ 父页面 |
| **provide / inject** | 祖先→后代 | 跨层级传递（主题、locale） | `el-config-provider` 传递 locale |
| **Pinia store** | 全局 | 任意组件间共享状态 | `useAdminStore()` 侧边栏折叠状态 |
| **路由参数** | 页面间 | 页面跳转传参 | `/knowledge/:id` 文章 ID |
| **localStorage** | 跨页面/刷新 | 持久化状态 | token、theme、lang |

#### Q5: `<script setup>` 相比 Options API 有什么优势？

**答：**
1. **更简洁：** 不需要 `data()`、`methods`、`computed` 等选项分块，直接写顶层变量
2. **更好的 TypeScript 支持：** 类型推断自然，不需要 `this` 类型注解
3. **逻辑复用：** composable 函数天然支持（`useTheme()`、`useI18n()`）
4. **编译优化：** 静态变量可以被编译器更好地优化（hoisting）
5. **运行时性能：** 不需要通过 `this` 代理访问，直接变量引用

---

### 6.2 项目架构与工程化

#### Q6: 为什么选择 Vite 而不是 Webpack？

**答：**

| | Vite | Webpack |
|---|------|--------|
| 冷启动 | <1s（ESM 按需编译） | 30s+（全量打包） |
| HMR | 极快（模块级 ESM 替换） | 随项目增大变慢 |
| 配置复杂度 | 极简（零配置即可用） | 需要 loader/plugin 配置 |
| 生产构建 | 基于 Rollup，Tree-shaking 优异 | 自身打包，配置灵活 |
| 生态成熟度 | 2026 年已非常成熟 | 历史更久，插件更多 |

本项目 Vite 配置仅 20 行——`@ alias` + `/api` proxy，没有额外 loader 和 plugin 配置。

#### Q7: 为什么 Pinia 代替 Vuex？

**答：**
1. **更简洁的 API：** 没有 mutations，直接 `store.xxx = value` 修改状态
2. **TypeScript 友好：** 完整的类型推断，不需要额外的类型声明
3. **模块化天然：** `defineStore('name', () => {...})` 即创建独立 store，不需要嵌套 modules
4. **Vue 3 官方推荐：** Vuex 5 已与 Pinia 合并

本项目 Pinia 使用示例——侧边栏折叠状态：
```js
export const useAdminStore = defineStore("admin", () => {
  const isCollapsed = ref(false);
  const toggleCollapse = () => { isCollapsed.value = !isCollapsed.value; };
  return { isCollapsed, toggleCollapse };
});
```

#### Q8: 项目的样式引入顺序为什么重要？CSS 变量的层级是怎样的？

**答：** `main.js` 中的引入顺序决定了样式的层叠优先级：

```
1. variables.css           ← CSS 变量定义（最底层，定义 --var 值）
2. element-plus/dist/index.css  ← EP 默认样式（中间层）
3. element-overrides.scss  ← EP 全局覆盖（覆盖 EP 默认值）
4. style.css               ← 全局 reset + body 基础样式
```

**原则：** 先定义变量 → 再加载框架默认样式（内部可能引用变量）→ 最后覆盖框架样式。如果顺序不对，覆盖可能不生效。

#### Q9: 项目的依赖注入是怎么做的？

**答：** 使用 Element Plus 的 `el-config-provider` 组件实现依赖注入：

```html
<!-- App.vue — 根组件包裹 router-view -->
<el-config-provider :locale="elLocale">
  <router-view></router-view>
</el-config-provider>
```

`el-config-provider` 内部使用 Vue 的 `provide/inject` 机制，为所有后代 Element Plus 组件提供全局配置（locale、size、zIndex 等），无需逐组件传递 props。

---

### 6.3 路由与权限设计

#### Q10: 路由守卫的核心逻辑是什么？`next()` 的几种用法？

**答：** 本项目路由守卫实现三级权限管控，核心思路是"按需拦截，而非全面封锁"：

```js
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");

  if (token) {
    // 已登录 → 只拦截 /auth（已登录不需要重复认证）
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    if (userInfo.userType === 2) {
      to.path.startsWith("/auth") ? next("/back/dashboard") : next();
    } else if (userInfo.userType === 1) {
      (to.path.startsWith("/back") || to.path.startsWith("/auth")) ? next("/") : next();
    }
  } else {
    // 未登录 → 只拦截需要登录的页面
    const publicPaths = ["/", "/auth/login", "/auth/register"];
    publicPaths.includes(to.path) || to.path.startsWith("/auth/")
      ? next()
      : next({ path: "/auth/login", query: { redirect: to.fullPath } });
  }
});
```

**`next()` 的三种用法：**
- `next()` — 放行，进入目标路由
- `next('/path')` — 重定向到指定路径
- `next(false)` — 取消导航，停留在当前页

**执行顺序：** `beforeEach` → `beforeResolve` → `afterEach`。`beforeEach` 中必须调用 `next()`，否则导航永远挂起。

#### Q11: 如何实现登录后跳回原页面？

**答：**
```js
// 守卫中
next({ path: "/auth/login", query: { redirect: to.fullPath } });

// 登录成功后
const redirect = route.query.redirect;
if (redirect && typeof redirect === "string" && !redirect.startsWith("/auth")) {
  router.push(redirect);  // 跳回原页面
} else {
  // 根据角色跳转默认页
  router.push(res.userInfo.userType === 2 ? "/back/dashboard" : "/");
}
```

安全检查：不跳回 `/auth` 路径（避免死循环），验证 `typeof === "string"`。

#### Q12: 路由懒加载是怎么实现的？

**答：** 使用动态 `import()`：
```js
{
  path: "dashboard",
  component: () => import("@/views/dashboard.vue"),  // 按需加载
}
```

Vite/Rollup 在构建时会将每个动态导入的组件拆分为独立的 chunk，用户访问对应路由时才加载。这在大型项目中显著减少首屏加载体积。

---

### 6.4 HTTP 请求与错误处理

#### Q13: Axios 拦截器的执行顺序是怎样的？洋葱模型是什么？

**答：** 拦截器遵循"洋葱模型"：

```
请求拦截器：后注册 → 先执行（类似栈，后进先出）
响应拦截器：先注册 → 先执行（类似队列，先进先出）

         ┌──────────────────────────┐
         │   请求拦截器2 (后注册)      │ ← 先执行
         │     ┌──────────────────┐  │
         │     │ 请求拦截器1 (先注册) │  │ ← 后执行
         │     │    ┌─────────┐   │  │
         │     │    │ 实际请求  │   │  │
         │     │    └─────────┘   │  │
         │     │ 响应拦截器1 (先注册) │  │ ← 先执行
         │     └──────────────────┘  │
         │   响应拦截器2 (后注册)       │ ← 后执行
         └──────────────────────────┘
```

#### Q14: 响应拦截器中如何处理不同类型的错误？

**答：** 本项目实现了三层错误分类：

```js
service.interceptors.response.use(
  (response) => {
    const code = String(data.code);  // 兼容 string/number 类型
    if (code === "200") return data.data;  // ✅ 正常

    if (code === "-1") {
      // 公开接口（登录/注册）的 -1 是业务错误（密码错误等），只提示不跳转
      if (isPublicApi) { ElMessage.error(data.msg); return Promise.reject(data); }
      // 其余接口的 -1 视为认证失效 → 清 token + 强制跳转登录
      localStorage.removeItem("token");
      window.location.href = "/auth/login";
    }
    // 其他 code（如 500）→ 只提示
    ElMessage.error(data.msg || "请求失败");
    return Promise.reject(data);
  },
  (error) => {
    // 网络异常（断网/超时）→ 友好提示
    if (error.message?.includes("Network Error")) {
      ElMessage.error("网络连接失败，请检查网络后重试");
    }
    return Promise.reject(error);
  }
);
```

**为什么公开接口的 `-1` 和后台接口的 `-1` 要区分处理？** 登录时密码错误返回 `-1`，是正常的业务反馈，只需提示用户。但其他接口的 `-1` 意味着 token 已失效（过期或被踢下线），需要跳转登录页。

#### Q15: 为什么 code 要做 `String()` 类型转换？

**答：** JSON 中 `200`（number）和 `"200"`（string）是不同的类型。不同后端框架序列化行为不同（Spring Boot 默认 number，某些框架默认 string），使用 `String()` 归一化避免 `"200" !== 200` 导致正常响应被误判为错误。

---

### 6.5 SSE 流式对话

#### Q16: SSE 和 WebSocket 有什么区别？为什么这个项目选 SSE？

**答：**

| | SSE (Server-Sent Events) | WebSocket |
|---|------------------------|-----------|
| 方向 | 单向（服务器 → 客户端） | 双向（全双工） |
| 协议 | HTTP/1.1 或 HTTP/2 | 独立协议 `ws://` / `wss://` |
| 自动重连 | 内置支持 | 需手动实现 |
| 穿透防火墙/代理 | 天然兼容（就是 HTTP） | 部分代理不支持 |
| 复杂度 | 简单（EventSource API） | 较复杂（需心跳保活） |

**本项目选 SSE 的原因：** AI 对话场景是用户发一条消息、AI 流式返回——本质是"一次请求、持续响应"，单向数据流足够。同时需要 POST 请求 + 自定义 headers（token），所以使用 `fetchEventSource` 而非原生 `EventSource`。

#### Q17: 流式对话的技术实现细节？

**答：** 核心流程：
```
1. 创建 AbortController（用于错误时取消连接）
2. fetchEventSource POST 到 /api/psychological-chat/stream
3. onopen：检查 HTTP 状态码
4. onmessage：解析 SSE 格式
   - data: {"data":{"content":"你好"}} → JSON.parse → 提取 content 字段 → 累加到 aiMessage.content
   - data: [DONE] → 流结束
   - 解析失败 → 直接当文本追加（兼容非 JSON 格式）
5. onerror：标记 aiMessage.isError = true，显示错误样式
6. onclose：设置 isAiTyping = false
```

**为什么要兼容多种 JSON 格式？**
```js
const content = payload.data?.content
             || payload.content
             || payload.choices?.[0]?.delta?.content  // OpenAI 兼容格式
             || "";
```
因为后端可能切换 AI 服务商（如从自建模型迁移到 OpenAI API），返回格式不同。这种防御性解析确保前端不需要改动。

#### Q18: isAiTyping 状态的作用是什么？

**答：** 三个作用：
1. **防止重复发送**：用户点击发送按钮时检查，如果 AI 正在回复则 `ElMessage.warning` 提示
2. **UI 反馈**：AI 消息气泡显示"正在输入中"文字 + 三个跳动圆点动画（typing-indicator）
3. **输入框 disabled**：AI 回复期间禁用输入框

---

### 6.6 暗黑模式与主题系统

#### Q19: CSS 变量和 SCSS 变量有什么区别？项目中如何配合使用？

**答：**

| 维度 | CSS 变量（`--xxx`） | SCSS 变量（`$xxx`） |
|------|-------------------|-------------------|
| 作用时机 | 运行时（浏览器解析） | 编译时（Sass → CSS） |
| 动态修改 | ✅ JS 可读写 | ❌ 编译后固定 |
| 级联继承 | ✅ 子元素继承父元素变量值 | ❌ 不存在继承 |
| 主题切换 | ✅ 切换 class 即可换色板 | ❌ 需重新编译 |
| 性能 | 微小的运行时开销 | 零运行时开销 |

**本项目的配合策略：**
- 需要运行时切换的颜色/间距/阴影 → CSS 变量（`variables.css`）
- 编译时计算的数学关系（如 `darken($color, 10%)`）→ SCSS
- Element Plus 组件覆盖 → SCSS 文件中写 `var(--xxx)` 引用 CSS 变量

#### Q20: 如何防止暗黑模式刷新时的白屏闪烁（FOUC）？

**答：** 在 Vue 应用挂载前同步执行主题初始化：

```js
// main.js
import { initTheme } from "@/composables/useTheme";

initTheme();  // ← 关键：在 app.mount() 之前同步执行
// initTheme() 内部：
// document.documentElement.classList.toggle("dark", localStorage.getItem("theme") === "dark")

const app = createApp(App);
// ... 注册插件 ...
app.mount("#app");
```

**原理：** `initTheme()` 是纯同步操作（读 localStorage + 修改 DOM classList），在浏览器解析 HTML 构建 DOM 时就会执行。当 Vue 开始挂载渲染时，`<html>` 上已经有 `.dark` class，CSS 变量的暗色值立即生效——用户看到的首帧就是暗色的。

如果把这个逻辑放在 `watchEffect` 中（`app.mount()` 之后），Vue 响应式系统是异步的，浏览器已经渲染了浅色首帧，然后才切换到暗色 → 明显的白色闪烁。

#### Q21: Element Plus 的暗黑模式是如何工作的？

**答：** Element Plus 2.x 内置 CSS 变量命名规范 `--el-xxx`。当 `html.dark` class 存在时，EP 的选择器规则（如 `.dark .el-button`）覆盖默认变量值：

- 我们的 CSS 变量（`--bg-card` 等）→ 自定义组件样式
- EP 的 CSS 变量（`--el-bg-color` 等）→ EP 组件内部样式

两套变量并行运作，互不冲突。

**补丁：** EP 的暗黑模式对少数组件（`el-dialog`、`el-card`、`el-table`）的变量覆盖不完整，在 `element-overrides.scss` 中手动补充：
```scss
html.dark .el-dialog { --el-dialog-bg-color: var(--bg-card); }
html.dark .el-card   { --el-card-bg-color: var(--bg-card); }
html.dark .el-table  { --el-table-bg-color: var(--bg-card); }
```

---

### 6.7 国际化 (i18n)

#### Q22: 这个项目的国际化是怎么实现的？三层覆盖是什么？

**答：**

**第一层 — 自定义文案：** 模板中用 `$t('key')`，JS 中用 `useI18n().t('key')`
```html
<h2>{{ $t("auth.loginTitle") }}</h2>
```
```js
const { t } = useI18n();
ElMessage.success(t("auth.loginSuccess"));
```

**第二层 — Element Plus 组件内部文案：** 通过 `el-config-provider` 注入 EP locale
```html
<el-config-provider :locale="elLocale">
  <router-view />
</el-config-provider>
```
切换语言时 `watch(locale)` 同步更新 `elLocale`，el-pagination、el-table 等组件的内部文案（"前往第X页"、"暂无数据"）自动切换。

**第三层 — 表单校验信息：** 使用箭头函数实现响应式
```js
// ✅ 语言切换后重新校验时文案也会变
{ required: true, message: () => t("auth.usernamePlaceholder"), trigger: "blur" }

// ❌ 直接写死，语言切换后不会变
{ required: true, message: "请输入用户名", trigger: "blur" }
```

#### Q23: vue-i18n 的 legacy 模式有什么区别？

**答：**

| | `legacy: true` | `legacy: false`（本项目） |
|---|---------------|------------------------|
| API 风格 | Vue 2 Options API | Vue 3 Composition API |
| 模板使用 | `$t()` 全局注入 | `$t()` 全局注入（兼容） |
| JS 使用 | `this.$t()` | `useI18n().t` |
| 适用场景 | 迁移 Vue 2 项目 | 新项目 |

本项目用 `legacy: false` 以配合 `<script setup>` Composition API 风格。

#### Q24: Element Plus locale 文件为什么用动态 import？

**答：** 避免全量打包——`element-plus/dist/locale/zh-cn.mjs` 和 `en.mjs` 各约 20KB+，如果静态 import 会同时打包两种语言。用动态 `import()` 按需加载，用户只下载当前语言的 locale 文件。

---

### 6.8 富文本编辑器集成

#### Q25: 为什么弃用 wangEditor 的 Vue wrapper 组件？

**答：** 控制台报错：
```
Missing ref owner context. ref cannot be used on hoisted vnodes.
```

**根因：** `@wangeditor/editor-for-vue@5.1.12`（2022 年发布）编译时目标 Vue 版本是 3.0-3.4。Vue 3.5 引入了 vnode hoisting 优化——编译器将不变更的静态 vnode 提升到 render 函数外部以减少每次渲染的开销。但这个优化导致包装组件内部使用的 `ref` 失去了 owner context，编辑器根本无法初始化。

**解决方案：** 完全绕过 Vue 包装组件，直接用核心库的 JS API：
```js
import { createEditor, createToolbar } from '@wangeditor/editor';

onMounted(() => {
  const editor = createEditor({ selector: divRef.value, html, config });
  createToolbar({ editor, selector: toolbarRef.value, config });
  editor.on('change', () => emit('update:modelValue', editor.getHtml()));
});

onBeforeUnmount(() => { editor.destroy(); });
```

#### Q26: 富文本编辑器如何实现 v-model？

**答：** 核心 API 没有内置 v-model 支持，需要手动桥接：
```js
// 1. 初始化时设置初始值
const editor = createEditor({ html: props.modelValue });

// 2. 内容变化时通过 emit 通知父组件
editor.on('change', () => {
  emit('update:modelValue', editor.getHtml());
  emit('change', { html: editor.getHtml(), text: editor.getText() });
});

// 3. 父组件通过 expose 的方法在编辑模式下 setHtml
defineExpose({ getHtml, getText, setHtml, clear });
```

---

### 6.9 CSS 设计令牌体系

#### Q27: 什么是设计令牌（Design Tokens）？项目中如何落地？

**答：** 设计令牌是将设计决策（颜色、间距、圆角、阴影、字体）抽象为命名变量，确保整个应用的视觉一致性。

**本项目的三层层级：**

```
Layer 1 — 变量定义（variables.css）
  :root { --color-primary: #4A9C8C; --spacing-md: 16px; ... }
  html.dark { --color-primary: ...（暗色覆盖） }

Layer 2 — 组件库覆盖（element-overrides.scss）
  .el-button { border-radius: var(--radius-md); }

Layer 3 — 组件消费（各 .vue 文件）
  .my-card { color: var(--text-primary); padding: var(--spacing-md); }
```

**带来的好处：**
- 修改品牌色只需改一处（`:root` 的 `--color-primary`），全站生效
- 暗黑模式只需覆盖 Layer 1 的变量值，Layer 3 代码零修改
- 设计师可以独立调整令牌值，不需要前端改代码

#### Q28: 品牌色为什么选 `#4A9C8C`？

**答：** 这是心理健康领域的行业色——绿色象征生命力、平和与治愈。符合"心桥"品牌定位。色彩心理学中绿色能降低焦虑感，适合心理咨询场景。

**CSS 变量定义的品牌色阶：**
```css
--color-primary:       #4A9C8C;   /* 主色 */
--color-primary-light: #5DB5A4;   /* 浅色（hover 态） */
--color-primary-dark:  #3A7D6F;   /* 深色（active 态） */
--color-primary-bg:    rgba(74,156,140,0.08);  /* 极浅背景 */
```

---

### 6.10 组件通信与状态管理

#### Q29: 项目中哪些数据放 Pinia，哪些放组件内部？

**答：**

**放 Pinia：**
- 跨多个组件/页面共享的状态（如侧边栏折叠状态）
- 当前项目中 Pinia 使用较少——仅 `isCollapsed`，因为其他状态通过路由守卫、localStorage、API 调用解决

**放组件内部（ref/reactive）：**
- 页面级数据（API 返回的列表、表单输入）
- 组件 UI 状态（弹窗开关、loading 状态）
- 生命周期内使用的临时状态（如 `isAiTyping`）

**为什么 Pinia 用得少？** 这不是偷懒，而是遵循"能本地就不全局"的原则——全局状态越多，数据流越难追踪，bug 越难排查。

#### Q30: composable 是什么？和 React Hooks 有什么异同？

**答：** Composable 是 Vue 3 的逻辑复用机制，本质是一个返回响应式数据和方法的函数。

**本项目示例 — `useTheme()`：**
```js
// 模块级单例 ref — 全局共享同一个 theme 状态
const theme = ref(localStorage.getItem("theme") || "light");

export function useTheme() {
  const toggleTheme = () => { theme.value = theme.value === "light" ? "dark" : "light"; };
  return { theme, toggleTheme };
}
```

**和 React Hooks 的关键差异：**
| | Vue Composable | React Hooks |
|---|---------------|-------------|
| 调用时机 | `setup` 中同步调用一次 | 每次渲染都重新执行 |
| 依赖追踪 | 自动（Proxy 代理） | 手动声明依赖数组 |
| 重渲染 | 精确更新（依赖追踪到属性级别） | 组件级重渲染 |
| 心智模型 | 更像"服务"（service） | 更像"钩子"（hook） |

---

### 6.11 调试与排错经验

#### Q31: 你在项目中遇到的最难的 Bug 是什么？怎么解决的？

**答：** （选 2-3 个最有故事性的）

**Bug 1：注册一直失败 — 空字符串 vs 缺失字段**

现象：后端返回 `code: -1, msg: "注册失败，请稍后重试"`，但后端文档测试正常。

排查：用 curl 逐字段排除，发现规律：
- 不含 `phone` 字段 → ✅ 成功
- `phone: ""` → ❌ 失败

根因：`JSON.stringify` 序列化空字符串但序列化不了 `undefined`。后端的 phone 校验规则是"如果传了 phone，必须是非空合法手机号"。空字符串触发了校验。

修复：发送前删除空的非必填字段：
```js
const cleanPayload = (data) => {
  const payload = { ...data };
  if (!payload.nickname) delete payload.nickname;
  if (!payload.phone) delete payload.phone;
  return payload;
};
```

**Bug 2：富文本编辑器完全无法输入 — Vue 3.5 兼容问题**

现象：控制台报 `Missing ref owner context`，编辑器无法初始化。

排查：两轮排查——第一轮怀疑是响应式数据导致 `setHtml()` 反复触发重置光标，改 `computed` 为 `ref` 后问题依旧。第二轮定位到控制台警告来自 `@wangeditor/editor-for-vue` 的 Vue 包装组件。

根因：该包装组件是 2022 年为 Vue 3.0-3.4 编译的，Vue 3.5 的 vnode hoisting 优化导致其中 `ref` 失去 owner context。

修复：完全弃用 Vue wrapper，用核心 JS API 在 `onMounted`/`onBeforeUnmount` 中手动管理编辑器生命周期。

**Bug 3：`localStorage.getItem("userInfo")` 后直接用 `.userType` — 导航静默挂起**

现象：登录返回 200，但界面卡住，没有任何报错。

根因：`getItem` 返回的是字符串 `'{"userType":2,...}'`，直接 `.userType` 返回 `undefined`，`undefined === 2` 为 `false`，守卫中两个分支都不进、没有调用 `next()`，导航永久挂起。

修复：`JSON.parse(localStorage.getItem("userInfo") || "{}")`

#### Q32: 项目中做过的防御性编程有哪些？

**答：**
1. **模板 null 安全**：`v-if="aiData && Object.keys(aiData).length"` + `Array.isArray(list)`
2. **JSON.parse 类型守卫**：`typeof x === "string" ? JSON.parse(x) : x`
3. **响应 code 类型兼容**：`String(data.code)` 归一化
4. **嵌套对象默认值**：`ref({ systemOverview: { totalUsers: 0, ... } })`
5. **空字段清洗**：注册前 `delete payload.phone`（如果是空字符串）
6. **API 返回兼容**：`res.records || []`（后端空列表可能省略 records 字段）
7. **SSE 多格式兼容**：同时兼容 `data.content` / `choices[0].delta.content` 等格式

---

### 6.12 综合素质考察

#### Q33: 这个项目给你最大的收获是什么？

**建议回答框架：**

1. **从"会用框架"到"理解框架"**：比如 Vue 3.5 的 vnode hoisting 看似是编译器优化，但实际影响到了第三方组件的兼容性。理解原理后才能定位这种深层 bug。

2. **调试方法论**：从"凭直觉改代码"到"系统性排查"——打印 API 实际返回字段、curl 逐字段隔离、二分法定位问题代码。

3. **工程化思维**：CSS 变量设计令牌体系、样式分层加载顺序、防御性编程——这些都不是业务需求，但决定了项目的可维护性。

4. **踩坑之后的抽象能力**：每个 bug 解决后总结为"学习笔记"，找出通用模式（如"后端空列表不返回 records"→ 养成 `res.records || []` 的习惯）。

#### Q34: 如果让你重构这个项目，你会怎么做？

**建议回答：**

1. **TypeScript 迁移**：目前是纯 JavaScript，类型安全可以避免很多低级错误（如 localStorage.getItem 后忘记 JSON.parse）
2. **API 层类型定义**：给每个 API 返回值定义 interface，IDE 自动补全字段、编译期发现字段名拼写错误
3. **按路由拆分 i18n 消息包**：目前全量加载中英文 JSON，大项目应该按路由懒加载翻译文件
4. **组件测试**：给核心组件（consultation、ArticleDialog、RichTextEditor）补单元测试
5. **封装 localStorage 工具**：统一 get/set/remove + JSON 序列化/反序列化 + 过期机制
6. **环境变量管理**：API 地址从硬编码迁移到 `.env` 文件（`VITE_API_BASE_URL`）

#### Q35: 你如何保证代码质量？

**答：**
1. **遵循项目风格一致**：命名、文件组织、CSS 变量使用都遵循已有规范
2. **学习笔记驱动**：每次踩坑后记录，避免同类问题重复出现
3. **防御性编程**：模板 null 守卫、类型检查、兼容多种数据格式
4. **开发即测试**：每改一个功能就在浏览器中验证（使用 Chrome DevTools MCP 自动化）
5. **Git 提交原子化**：每个功能/修复独立提交，消息描述做了什么 + 为什么

---

## 七、面试前自查清单

面试前 30 分钟，过一遍这个清单：

### 能说清楚的事

- [ ] 用一句话介绍项目是什么、给谁用、解决什么问题
- [ ] 项目的技术栈（Vue 3 + Element Plus + Vite + Pinia）
- [ ] 项目目录结构和分层设计思路（6 层架构）
- [ ] 三个 Layout 组件的作用和路由组织方式
- [ ] 路由守卫三级权限逻辑（能画出流程图）
- [ ] Axios 拦截器的 token 注入和错误分类处理
- [ ] SSE 流式对话的完整数据流（用户输入 → 打字机效果显示）
- [ ] 暗黑模式的实现原理（CSS 变量双色板 + initTheme 防白屏）
- [ ] 国际化的三层覆盖策略（自定义文案 + EP locale + 表单校验）
- [ ] wangEditor 弃用 Vue wrapper 改用核心 API 的原因和实现

### 能写出的代码

- [ ] `ref` vs `reactive` 的使用场景
- [ ] `computed` 的 get/set 实现 v-model 桥接
- [ ] 路由守卫中 `beforeEach` 的基础结构
- [ ] Axios 拦截器的基本骨架
- [ ] `<script setup>` + `defineProps` + `defineEmits` 的语法
- [ ] `watch` / `watchEffect` / `computed` 的区别和使用

### 能讲出的故事

- [ ] 最难的一个 bug 是什么、怎么排查、怎么修复（建议选"注册空字符串"或"富文本编辑器兼容"）
- [ ] 项目中做的一个技术决策（为什么选 SSE 而不是 WebSocket）
- [ ] 从这个项目中学到了什么
- [ ] 如果重新做会怎么改进

---

> 💡 **面试建议：** 面试官不期待你什么都懂，但期待你对自己做过的项目了如指掌。每个技术点都能讲出"做了什么、为什么这样做、踩过什么坑"三句话，远比背八股文有说服力。
>
> 祝面试顺利！🎯
