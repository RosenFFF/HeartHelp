# 心桥 XinBridge — 项目技术文档

> 自用学习文档 | 2026-06-05

## 一、项目简介

心桥（XinBridge）是一个面向心理健康领域的全栈 Web 应用，包含用户前台（AI 心理咨询、情绪日记、知识库）和管理后台（数据仪表盘、内容管理、用户分析）。基于 Vue 3 全家桶 + Element Plus 构建。

---

## 二、技术栈逐项详解

### 2.1 核心框架

| 依赖 | 版本 | 做什么 | 为什么选它 |
|------|------|--------|-----------|
| **vue** | ^3.5 | 前端框架 | 2026 年国内前端实习/校招主流框架，Composition API 是面试必考 |
| **vite** | ^8.0 | 构建工具 | 秒级冷启动 + HMR 热更新，替代 Webpack 的下一代方案 |
| **vue-router** | ^4.6 | 前端路由 | SPA 页面跳转，支持路由懒加载、导航守卫 |
| **pinia** | ^3.0 | 状态管理 | Vue 3 官方推荐，TypeScript 友好，比 Vuex 更轻量 |

### 2.2 UI 层

| 依赖 | 版本 | 做什么 | 关键面试点 |
|------|------|--------|-----------|
| **element-plus** | ^2.14 | UI 组件库 | 国内最主流的 Vue 3 UI 库，按需引入 vs 全量引入、主题定制、locale 国际化 |
| **@element-plus/icons-vue** | ^2.3 | 图标库 | 全局注册 vs 按需引入的权衡 |
| **sass** | ^1.97 | CSS 预处理 | SCSS 变量、嵌套、mixin；与 CSS 变量的协作 |

### 2.3 业务依赖

| 依赖 | 做什么 | 为什么需要 |
|------|--------|-----------|
| **axios** | HTTP 请求 | 拦截器统一处理 token 注入、错误提示、响应数据解包 |
| **echarts** | 数据可视化 | 后台 Dashboard 的折线图/柱状图，大数据量下的性能优化是加分项 |
| **@wangeditor/editor** | 富文本编辑器 | 文章内容编辑，核心 API 手动管理生命周期（绕过 Vue wrapper 兼容问题） |
| **@microsoft/fetch-event-source** | SSE 事件源 | AI 对话的流式响应（打字机效果） |
| **vue-i18n** | ^10 | 国际化 | 本次新增：中英文双语切换，联动 Element Plus locale |

---

## 三、项目目录结构分层设计

```
HeartHelp/
├── index.html                  # Vite 入口 HTML
├── vite.config.js              # Vite 配置（alias、proxy）
├── package.json                # 依赖与脚本
│
├── public/                     # 静态资源（不经过编译）
│
├── src/
│   ├── main.js                 # 应用入口：安装插件、注册全局组件、挂载
│   ├── App.vue                 # 根组件：el-config-provider（EP locale）+ <router-view>
│   ├── style.css               # 全局 CSS Reset + 基础样式（CSS 变量引用）
│   │
│   ├── config/                 # 全局配置
│   │   └── index.js            # API 地址等环境变量
│   │
│   ├── styles/                 # 🆕 设计令牌层
│   │   ├── variables.css       # CSS 变量定义（品牌色/间距/圆角/阴影 light+dark）
│   │   └── element-overrides.scss  # Element Plus 全局样式覆盖
│   │
│   ├── composables/            # 🆕 组合式函数（Vue 3 逻辑复用核心）
│   │   └── useTheme.js         # 主题切换：读取/写入 html.dark + localStorage 持久化
│   │
│   ├── locales/                # 🆕 国际化
│   │   ├── index.js            # vue-i18n 初始化 + EP locale 联动
│   │   ├── zh-CN.json          # 中文翻译（按功能模块分组）
│   │   └── en-US.json          # 英文翻译
│   │
│   ├── router/                 # 路由层
│   │   └── index.js            # 路由树（前台/后台/认证）+ 导航守卫（角色权限）
│   │
│   ├── stores/                 # 状态管理层（Pinia）
│   │   └── admin.js            # 侧边栏折叠状态
│   │
│   ├── api/                    # 接口层
│   │   ├── admin.js            # 后台 API（文章 CRUD、咨询记录、情绪日志、统计）
│   │   └── frontend.js         # 前台 API（注册、SSE 流式对话、情绪日记）
│   │
│   ├── utils/                  # 工具层
│   │   └── request.js          # Axios 实例：请求拦截器注入 token、响应拦截器解包+错误处理
│   │
│   ├── components/             # 通用组件层
│   │   ├── FrontendLayout.vue  # 前台布局壳（导航栏 + 主题/语言切换 + footer）
│   │   ├── BackendLayout.vue   # 后台布局壳（侧边栏 + 顶栏 + 内容区）
│   │   ├── authLayout.vue      # 认证页布局（左右分栏品牌展示 + 表单）
│   │   ├── Navbar.vue          # 后台顶栏（折叠按钮 + 页面标题 + 主题/语言 + 用户下拉）
│   │   ├── Sidebar.vue         # 后台侧边栏（品牌 + el-menu + 折叠切换）
│   │   ├── ArticleDialog.vue   # 文章编辑弹窗（wangEditor）
│   │   ├── RichTextEditor.vue  # 富文本编辑器（wangEditor 核心 API 封装）
│   │   ├── MarkdownRenderer.vue # Markdown 渲染
│   │   ├── TableSearch.vue     # 通用搜索表单
│   │   └── PageHead.vue        # 页面标题组件
│   │
│   ├── views/                  # 页面视图层
│   │   ├── home.vue            # 前台首页（渐变 Hero + 品牌介绍）
│   │   ├── consultation.vue    # AI 咨询（SSE 流式对话 + 会话列表 + 情绪花园）
│   │   ├── emotionDiary.vue    # 情绪日记记录
│   │   ├── frontendKnowledge.vue # 前台知识库列表
│   │   ├── ArticleDetail.vue   # 文章详情
│   │   ├── login.vue           # 登录
│   │   ├── register.vue        # 注册
│   │   ├── dashboard.vue       # 后台仪表盘（ECharts 图表 + 统计卡片）
│   │   ├── knowledge.vue       # 后台文章管理（CRUD 表格）
│   │   ├── consultations.vue   # 后台咨询记录
│   │   └── emotional.vue       # 后台情绪日志管理
│   │
│   └── assets/                 # 静态资源（图片、图标）
│
├── docs/
│   ├── learning-notes.md       # 学习笔记（踩坑合集）
│   ├── project-doc.md          # 本文档
│   └── superpowers/            # 设计文档/实现计划
│
└── CLAUDE.md                   # 项目规则
```

### 分层设计思路

```
┌─────────────────────────────────────┐
│              视图层 (views)          │  ← 页面逻辑、数据获取、业务交互
├─────────────────────────────────────┤
│           通用组件层 (components)     │  ← 布局壳、可复用 UI 单元
├─────────────────────────────────────┤
│  状态管理 (stores)  │  接口层 (api)   │  ← 全局状态、HTTP 请求封装
├─────────────────────────────────────┤
│         工具层 (utils)               │  ← Axios 拦截器、格式化函数
├─────────────────────────────────────┤
│  路由 (router)  │  配置 (config)     │  ← 页面导航、环境变量
├─────────────────────────────────────┤
│      基础设施层 (styles/locales)     │  ← CSS 变量、国际化文案（全站共享）
└─────────────────────────────────────┘
```

---

## 四、核心功能实现原理

### 4.1 原有功能

#### 路由守卫（角色权限控制）

`router/index.js` 的 `beforeEach` 守卫实现三级权限：
- **未登录**：只能访问首页 + 登录/注册页，访问 `/back/*` 重定向至登录
- **管理员（userType=2）**：可访问前台 + 后台，已登录时不重复进 `/auth`
- **普通用户（userType=1）**：只能访问前台，禁止进入 `/back/*`

**面试考点：**
- Vue Router 导航守卫的执行顺序：`beforeEach` → `beforeResolve` → `afterEach`
- `next()` 的三种用法：`next()`（放行）、`next('/path')`（重定向）、`next(false)`（取消）
- localStorage 存取需 JSON.stringify/JSON.parse 配对，否则 `getItem` 返回字符串导致类型错误

#### Axios 拦截器

`utils/request.js`：
- **请求拦截器**：公开接口（登录/注册）不携带 token；其他接口从 localStorage 读取 token 注入 header
- **响应拦截器**：统一解包 `response.data.data`；`code !== "200"` 时区分业务错误（只提示）和认证失效（清 token + 跳转登录）；兼容 string/number 类型 code
- **错误拦截器**：网络异常（`Network Error`）给用户友好提示

**面试考点：**
- 拦截器的洋葱模型（请求拦截器：后注册先执行；响应拦截器：先注册先执行）
- `Promise.reject()` 的作用：把错误继续往下抛，让调用方的 `.catch()` 能捕获

#### SSE 流式对话

`api/frontend.js` 的 `sendStreamMessage` 使用原生 `fetch` + `ReadableStream` 实现：
- 手动解析 SSE 格式（`data: xxx\n\n`）
- 通过回调函数 `onChunk` / `onDone` / `onError` 通知调用方
- 判断 `[DONE]` 标记流结束

**面试考点：**
- SSE vs WebSocket：SSE 单向（服务器→客户端）、基于 HTTP、自动重连；WebSocket 双向、独立协议
- `response.body.getReader()` 是 WHATWG Streams API，用于流式读取响应体
- 为什么不用 EventSource：EventSource 不支持 POST 请求和自定义 headers

#### wangEditor 集成

`RichTextEditor.vue` 使用 `@wangeditor/editor` 核心 API 手动管理编辑器生命周期：
- 在 `onMounted` 中 `createEditor()` + `createToolbar()`
- 在 `onBeforeUnmount` 中 `editor.destroy()`
- 通过 `editor.on('change')` 触发 `emit('update:modelValue')` 实现 v-model

**面试考点（高频）：**
- 为什么不用 Vue wrapper 组件：`@wangeditor/editor-for-vue@5.x` 与 Vue 3.5+ 的 vnode hoisting 优化不兼容，内部 ref 报 `Missing ref owner context` 错误
- Vue 3.5 的 vnode hoisting 原理：将不变更的静态 vnode 提升到 render 函数外部复用，导致 ref 失去 owner context

### 4.2 本次新增功能

#### 全局深色/浅色主题切换

**实现原理：**

```
用户点击按钮
    │
    ▼
useTheme().toggleTheme()
    │
    ├─→ theme.value = 'dark' | 'light'
    ├─→ document.documentElement.classList.toggle('dark', ...)
    └─→ localStorage.setItem('theme', ...)
         │
         ▼
    html.dark 生效
         │
    ┌────┼────┐
    ▼    ▼    ▼
  EP组件  CSS变量  自定义组件
```

**关键技术点：**

1. **Element Plus 内置暗黑模式**：EP 2.x 原生支持 `html.dark` 触发暗黑，无需额外配置
2. **CSS 变量双色板**：`:root` 定义浅色值，`html.dark` 覆盖为深色值，所有组件通过 `var(--xxx)` 引用
3. **防白屏闪烁**：`main.js` 中在 `app.mount()` 前先调用 `initTheme()` 同步设置 `html.dark` class
4. **状态持久化**：用户选择的主题存入 `localStorage('theme')`，下次访问自动恢复

**面试考点：**
- CSS 变量 vs SCSS 变量：CSS 变量运行时动态、可被 JS 修改、支持级联继承；SCSS 变量编译时静态
- `color-scheme: dark` 的作用：告诉浏览器使用暗色表单控件、滚动条等原生 UI
- 为什么在 `app.mount()` 前设置 class：避免 Vue 挂载时的白屏闪烁（FOUC — Flash of Unstyled Content）

#### 中英文全站国际化

**实现原理：**

```
vue-i18n 实例
    │
    ├─→ 模板中：{{ $t('nav.home') }} → 读取当前语言的翻译
    ├─→ JS 中：const { t } = useI18n(); t('auth.loginSuccess')
    └─→ EP 组件：el-config-provider :locale="elLocale" → 联动 EP 内部文案
         │
         ▼
    语言切换
    ├─→ setLang('en-US')
    ├─→ i18n.global.locale.value = 'en-US'
    ├─→ Element Plus locale 同步切换
    └─→ localStorage.setItem('lang', 'en-US')
```

**关键技术点：**

1. **Composition API 模式**（`legacy: false`）：使用 `useI18n()` 在 `<script setup>` 中获取 `t` 函数
2. **模块化 JSON 分组**：按 `common` / `nav` / `auth` / `home` / `backend` 等模块组织，避免扁平化 key 难以维护
3. **Element Plus 国际化联动**：通过 `el-config-provider` 的 `:locale` prop 注入 EP 官方 locale 文件，el-table 分页文案、el-pagination 等自动切换语言
4. **表单校验信息响应式**：`rules` 中的 `message` 使用函数 `() => t('xxx')`，确保语言切换后重新校验时文案更新

**面试考点（高频）：**
- vue-i18n 的 `legacy` 模式区别：`legacy: true`（Vue 2 Options API 风格，`$t` 全局注入）、`legacy: false`（Vue 3 Composition API 风格，`useI18n()` 按需引入）
- `el-config-provider` 的作用：Element Plus 的依赖注入组件，为所有后代 EP 组件提供全局配置（locale、size、zIndex 等）
- JSON 按模块分组的优势：避免 key 冲突、方便按页面拆包、利于多人协作

---

## 五、项目亮点

| 亮点 | 说明 |
|------|------|
| **企业级设计系统** | 自建 CSS 变量体系（品牌色/间距/圆角/阴影/排版），全站样式统一，支持一键主题切换 |
| **暗黑模式** | 基于 Element Plus 内置暗黑 + CSS 变量双色板，15 行核心代码实现，防白屏闪烁 |
| **全站国际化** | vue-i18n 渐进式覆盖，中英文双语切换，联动 Element Plus 组件 locale |
| **SSE 流式对话** | 原生 Fetch API + ReadableStream 实现 AI 打字机效果，不依赖第三方 SSE 库 |
| **wangEditor 核心 API 集成** | 绕过不兼容的 Vue wrapper，手动管理编辑器生命周期，解决 Vue 3.5 vnode hoisting 兼容问题 |
| **角色路由守卫** | 三级权限（未登录/普通用户/管理员），支持登录后跳回原页面 |
| **Axios 拦截器链** | 统一 token 注入、响应解包、错误分类处理（业务错误 vs 认证失效 vs 网络异常） |
| **低侵入式改造** | 主题/国际化改动不修改业务逻辑，不碰 API 层/路由/状态管理 |

---

## 六、技术难点与面试高频考点

### 🟡 高优先级（面试必问）

| # | 难点 | 涉及知识点 | 面试问法 |
|---|------|-----------|---------|
| 1 | **CSS 变量 vs SCSS 变量** | CSS 变量的运行时动态性、级联继承、JS 可修改 | "CSS 变量和 SCSS 变量有什么区别？什么时候用哪个？" |
| 2 | **Vue 3 Composition API** | `ref`/`reactive` 区别、`computed`/`watch`/`watchEffect` 用法、`setup` 语法糖 | "ref 和 reactive 的区别？为什么 ref 需要 .value？" |
| 3 | **Vue Router 导航守卫** | `beforeEach`/`beforeResolve`/`afterEach` 执行顺序、`next()` 的用法 | "路由守卫的执行顺序？如何实现登录拦截？" |
| 4 | **组件通信** | props/emit（父子）、provide/inject（跨层级）、Pinia（全局） | "Vue 3 有哪些组件通信方式？分别适用什么场景？" |
| 5 | **v-model 原理** | 语法糖拆解：`:modelValue` + `@update:modelValue` | "v-model 的本质是什么？如何在自定义组件中实现？" |

### 🟠 中优先级（加分项）

| # | 难点 | 涉及知识点 | 面试问法 |
|---|------|-----------|---------|
| 6 | **Composable 设计模式** | 逻辑复用、模块级单例、与 React Hooks 的对比 | "Vue 3 如何做逻辑复用？composable 和 mixin 有什么区别？" |
| 7 | **Element Plus 主题定制** | CSS 变量覆盖、`el-config-provider`、SCSS 变量 vs CSS 变量 | "如何定制 Element Plus 的主题色？" |
| 8 | **Axios 拦截器** | 请求/响应拦截器链、token 注入、错误统一处理 | "拦截器的执行顺序？如何在拦截器中处理 token 过期？" |
| 9 | **国际化实现** | vue-i18n、`$t()` vs `useI18n()`、Element Plus locale 联动 | "前端国际化怎么实现？如何处理组件库的国际化？" |
| 10 | **localStorage 封装** | JSON.stringify/JSON.parse 配对、过期策略、安全性 | "localStorage 和 sessionStorage 的区别？存储 token 安全吗？" |

### 🔵 低优先级（了解即可）

| # | 难点 | 涉及知识点 |
|---|------|-----------|
| 11 | **Vue 3.5 vnode hoisting** | 编译器优化、静态提升、对第三方组件的影响 |
| 12 | **SSE vs WebSocket** | 单向/双向、HTTP 协议依赖性、自动重连 |
| 13 | **Vite proxy 配置** | 开发代理、跨域解决方案对比 |
| 14 | **ECharts 按需引入** | Tree-shaking、图表实例管理、resize 监听 |

---

## 七、本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

开发服务器默认运行在 `http://localhost:5173`，API 请求通过 Vite proxy 转发至后端。
