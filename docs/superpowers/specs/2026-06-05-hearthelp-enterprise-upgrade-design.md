# HeartHelp 企业级改版设计文档

> 日期：2026-06-05 | 状态：已确认

## 一、目标总览

将 Vue 3 + Element Plus 心理健康资讯平台从「课程教程模板」升级为「简历级企业实战项目」，新增三项核心能力：

1. **UI 改版** — 统一全局配色/间距/圆角/阴影/排版，去掉 Element 原生生硬感，打造简约商务企业级风格
2. **主题切换** — 基于 Element Plus 内置暗黑模式 + CSS 变量，一键切换全站深色/浅色
3. **国际化** — 基于 vue-i18n 实现中英文全站双语切换

所有改动保持低侵入性，不影响现有业务功能（资讯发布、分类管理、用户留言、后台权限等）。

## 二、现有架构

```
src/
├── main.js              # 入口：安装 EP/Pinia/Router
├── style.css             # 全局 reset + 少量 EP 覆盖
├── App.vue               # 根组件，仅 <router-view>
├── config/index.js       # FileBaseUrl 配置
├── utils/request.js      # Axios 实例 + 请求/响应拦截器
│
├── router/index.js       # 路由树：FrontendRoutes + BackendRoutes + AuthRoutes
│
├── stores/admin.js       # Pinia：侧边栏折叠状态
│
├── api/
│   ├── admin.js          # 后台 API（CRUD 文章/咨询/情绪、统计分析）
│   └── frontend.js       # 前台 API（注册、SSE 流式对话、情绪日记、知识列表）
│
├── components/
│   ├── FrontendLayout.vue   # 前台壳：顶部导航 + <router-view> + Footer
│   ├── BackendLayout.vue    # 后台壳：Sidebar + Navbar + <router-view>
│   ├── authLayout.vue       # 认证壳：左右分栏（品牌展示 + 表单）
│   ├── Navbar.vue           # 后台顶部栏：折叠按钮 + 页面标题 + 用户下拉
│   ├── Sidebar.vue          # 后台侧边栏：品牌 + el-menu
│   ├── TableSearch.vue      # 通用搜索表单组件
│   ├── ArticleDialog.vue    # 文章新增/编辑弹窗（wangEditor）
│   ├── MarkdownRenderer.vue # Markdown 渲染组件
│   ├── RichTextEditor.vue   # 富文本编辑器（wangEditor 核心 API 版）
│   └── PageHead.vue         # 页面标题组件
│
├── views/
│   ├── home.vue             # 前台首页（渐变 Hero + 机器人）
│   ├── consultation.vue     # AI 心理咨询（SSE 流式对话 + 会话列表）
│   ├── emotionDiary.vue     # 情绪日记记录
│   ├── frontendKnowledge.vue # 前台知识库列表
│   ├── ArticleDetail.vue    # 文章详情
│   ├── login.vue / register.vue  # 登录/注册
│   ├── dashboard.vue        # 后台仪表盘（ECharts）
│   ├── knowledge.vue        # 后台文章管理（CRUD 表格 + 搜索）
│   ├── consultations.vue    # 后台咨询记录
│   └── emotional.vue        # 后台情绪日志管理
```

### 现有技术栈

| 依赖 | 版本 | 作用 |
|------|------|------|
| vue | ^3.5.34 | 前端框架 |
| element-plus | ^2.14.0 | UI 组件库 |
| pinia | ^3.0.4 | 状态管理 |
| vue-router | ^4.6.4 | 路由 |
| axios | ^1.16.1 | HTTP 请求 |
| echarts | ^6.1.0 | 图表（Dashboard） |
| @wangeditor/editor | ^5.1.23 | 富文本编辑器核心 |
| @microsoft/fetch-event-source | ^2.0.1 | SSE 事件源 |
| sass | ^1.97.2 | SCSS 预处理 |
| vite | ^8.0.12 | 构建工具 |

### 需新增的依赖

| 依赖 | 版本 | 作用 |
|------|------|------|
| vue-i18n | ^10.x | 国际化框架 |

> **不用** Pinia 管理主题/语言状态 — 主题用 `useTheme` composable 直读 `localStorage` + `html.dark`，语言用 vue-i18n 的 `locale` ref，全局注入 Element Plus 的 locale 联动。保持项目复杂度不膨胀。

## 三、设计方案

### 3.1 CSS 变量体系（设计令牌层）

CSS 变量是所有视觉改动的底层基础设施，主题切换和 EP 暗黑模式都依赖同一套变量。

#### 3.1.1 品牌色板

```css
:root {
  /* ===== 品牌绿色阶 ===== */
  --color-primary:       #4A9C8C;
  --color-primary-light: #5DB5A4;   /* hover */
  --color-primary-dark:  #3A7D6F;   /* active */
  --color-primary-bg:    rgba(74, 156, 140, 0.08);  /* 浅底 */

  /* ===== 中性灰阶 ===== */
  --bg-page:       #F5F7FA;   /* 页面底色 */
  --bg-card:       #FFFFFF;   /* 卡片/容器底色 */
  --bg-sidebar:    #FFFFFF;   /* 侧边栏底色 */
  --text-primary:  #1F2937;   /* 标题/主文字 */
  --text-secondary:#6B7280;   /* 辅助文字 */
  --text-muted:    #9CA3AF;   /* 次要文字 */
  --border-color:  #E5E7EB;   /* 边框/分割线 */
  --border-light:  #F3F4F6;   /* 浅分割 */

  /* ===== 语义色 ===== */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger:  #EF4444;
  --color-info:    #3B82F6;
}
```

#### 3.1.2 暗黑色板

```css
html.dark {
  --bg-page:       #1A1A2E;
  --bg-card:       #16213E;
  --bg-sidebar:    #0F3460;
  --text-primary:  #E5E7EB;
  --text-secondary:#9CA3AF;
  --text-muted:    #6B7280;
  --border-color:  #2D2D3F;
  --border-light:  #252540;
  --color-primary-bg: rgba(74, 156, 140, 0.12);
}
```

#### 3.1.3 设计令牌

```css
:root {
  /* 间距 */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;

  /* 圆角 */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* 阴影 */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);

  /* 排版 */
  --font-title: 'Inter', system-ui, -apple-system, sans-serif;
  --font-body: system-ui, -apple-system, sans-serif;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
  --font-size-2xl: 24px;
  --font-size-3xl: 30px;

  /* 过渡 */
  --transition-base: 0.3s ease;
  --transition-fast: 0.15s ease;
}
```

#### 3.1.4 与 Element Plus 的协作方式

```
            html.dark 类
                 │
    ┌────────────┼────────────┐
    ▼            ▼            ▼
  EP 组件    全局 CSS 变量    自定义组件
 (内置暗黑)  (var() 自动响应)  (var() 自动响应)
```

- **EP 组件**：`html.dark` 触发 EP 内置暗黑模式，el-button/el-input/el-table 等自动切换背景/文字/边框色
- **全局 CSS 变量**：`html.dark` 下的变量覆盖自动生效，所有使用 `var()` 的地方自动切换
- **自定义组件**：模板和样式引用 `var(--xxx)`，无额外逻辑

#### 3.1.5 Element Plus 全局覆盖

在 `element-overrides.scss` 中统一覆盖 EP 默认样式：

```scss
// 输入框圆角统一
.el-input__wrapper { border-radius: var(--radius-md); }

// 按钮圆角 + 间距
.el-button { border-radius: var(--radius-md); }
.el-button--large { border-radius: var(--radius-lg); }

// 对话框
.el-dialog { border-radius: var(--radius-lg); }

// 卡片
.el-card { border-radius: var(--radius-lg); border-color: var(--border-color); }

// 菜单
.el-menu { border-right-color: var(--border-color); }

// 表格
.el-table th.el-table__cell { background-color: var(--bg-page); }
```

### 3.2 主题切换机制

#### 3.2.1 核心实现

```js
// src/composables/useTheme.js
import { ref, watchEffect } from 'vue'

const theme = ref(localStorage.getItem('theme') || 'light')

watchEffect(() => {
  document.documentElement.classList.toggle('dark', theme.value === 'dark')
  localStorage.setItem('theme', theme.value)
})

export function useTheme() {
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }
  return { theme, toggleTheme }
}
```

#### 3.2.2 切换按钮

- **前台**：FrontendLayout 导航栏右侧（语言切换按钮旁）
- **后台**：Navbar 组件顶部栏右侧（管理员头像旁）

按钮统一为图标按钮（el-button + el-icon），`Sunny` / `Moon` 图标切换。

#### 3.2.3 初始化时序

```
App.vue 挂载
  └─ <script setup> 中调用 useTheme() 的 watchEffect
       └─ 读取 localStorage('theme')
       └─ 设置 html.dark class（在 DOM 渲染前完成）
       └─ 避免白屏闪烁
```

注意：`main.js` 中在 `app.mount()` 前先执行一次同步的 class 设置，防止暗黑模式下首次渲染白屏闪烁。

### 3.3 国际化方案

#### 3.3.1 文件结构

```
src/locales/
├── index.js          # createI18n 实例 + ElLocale 联动
├── zh-CN.json        # 中文翻译
└── en-US.json        # 英文翻译
```

#### 3.3.2 JSON 结构设计

按「页面/功能模块」分组，避免扁平化 key 难以维护：

```json
// zh-CN.json
{
  "common": {
    "confirm": "确定",
    "cancel": "取消",
    "save": "保存",
    "delete": "删除",
    "search": "搜索",
    "reset": "重置",
    "add": "新增",
    "edit": "编辑",
    "logout": "退出登录",
    "logoutConfirm": "确定要退出登录吗？",
    "operation": "操作",
    "status": "状态",
    "createTime": "创建时间",
    "no": "无",
    "all": "全部",
    "detail": "详情",
    "upload": "上传",
    "back": "返回",
    "yes": "是",
    "no_data": "暂无数据"
  },

  "nav": {
    "home": "首页",
    "consultation": "AI咨询",
    "emotionDiary": "情绪日记",
    "knowledge": "知识库",
    "login": "登录",
    "register": "注册"
  },

  "auth": {
    "loginTitle": "登录您的账户",
    "loginSubtitle": "请输入您的登录信息",
    "usernameOrEmail": "用户名或邮箱",
    "usernamePlaceholder": "请输入用户名",
    "password": "密码",
    "passwordPlaceholder": "请输入密码",
    "loginBtn": "登录",
    "noAccount": "还没有账户？",
    "goRegister": "去注册",
    "regTitle": "创建新账户",
    "regSubtitle": "填写信息完成注册",
    "confirmPassword": "确认密码",
    "regBtn": "注册",
    "hasAccount": "已有账户？",
    "goLogin": "去登录",
    "backHome": "返回首页"
  },

  "home": {
    "title": "一次温暖的对话",
    "highlight": "化孤独为慰藉",
    "description": "每个深夜，每个焦虑的夜晚，我们都在这里。不必独自承受，让心与心的连接温暖您的每一天",
    "startChat": "开始倾诉，获得陪伴",
    "recordMood": "记录心情，释放感情"
  },

  "footer": {
    "copyright": "© 2026 心桥 XinBridge. All rights reserved"
  },

  "backend": {
    "dashboard": "数据分析",
    "knowledge": "知识文章",
    "consultations": "咨询记录",
    "emotional": "情绪日志",
    "adminPanel": "管理后台"
  },

  "theme": {
    "switchToDark": "切换至深色模式",
    "switchToLight": "切换至浅色模式"
  },

  "language": {
    "switchTo": "English",
    "name": "中文"
  }
}
```

#### 3.3.3 vue-i18n 初始化

```js
// src/locales/index.js
import { createI18n } from 'vue-i18n'
import zh from './zh-CN.json'
import en from './en-US.json'
import zhCnLocale from 'element-plus/dist/locale/zh-cn.mjs'
import enLocale from 'element-plus/dist/locale/en.mjs'

const messages = {
  'zh-CN': zh,
  'en-US': en
}

const elLocales = {
  'zh-CN': zhCnLocale,
  'en-US': enLocale
}

const savedLang = localStorage.getItem('lang') || 'zh-CN'

const i18n = createI18n({
  legacy: false,          // Composition API 模式
  locale: savedLang,
  fallbackLocale: 'zh-CN',
  messages
})

// 切换语言时同步 Element Plus locale
export function setLang(lang) {
  i18n.global.locale.value = lang
  localStorage.setItem('lang', lang)
}

export { i18n, elLocales }
```

#### 3.3.4 在 main.js 中注册

```js
import { i18n } from '@/locales'
app.use(i18n)
```

Element Plus 的 locale 通过 `el-config-provider` 在 App.vue 或布局组件中注入，与 vue-i18n 的 locale 联动。

#### 3.3.5 渐进式覆盖策略

| 轮次 | 覆盖内容 | 涉及文件 |
|------|---------|---------|
| 第 1 轮 | 导航菜单、按钮文案、Footer | FrontendLayout, Navbar, Sidebar, authLayout |
| 第 2 轮 | 登录/注册表单、表单 label/placeholder | login.vue, register.vue |
| 第 3 轮 | 后台页面标题、表格列头、操作按钮 | knowledge.vue, consultations.vue, emotional.vue, dashboard.vue |
| 第 4 轮 | 前台页面标题、弹窗、提示信息 | home.vue, consultation.vue, emotionDiary.vue |
| 第 5 轮 | 校验信息、Toast 提示、确认弹窗 | 各组件中的 JS 文案 |

### 3.4 组件改造清单

#### 3.4.1 新建文件

| 文件 | 作用 |
|------|------|
| `src/styles/variables.css` | CSS 变量定义（light + dark） |
| `src/styles/element-overrides.scss` | Element Plus 全局样式覆盖 |
| `src/composables/useTheme.js` | 主题切换逻辑 |
| `src/locales/index.js` | vue-i18n 初始化 |
| `src/locales/zh-CN.json` | 中文翻译 |
| `src/locales/en-US.json` | 英文翻译 |
| `docs/project-doc.md` | 项目技术文档 |
| 简历项目描述（在对话中输出） | 简历粘贴文本 |

#### 3.4.2 修改文件

| 文件 | 改动内容 |
|------|---------|
| `src/main.js` | ① 引入 `variables.css` + `element-overrides.scss` ② 安装 i18n ③ `app.mount()` 前设置初始主题 class |
| `src/style.css` | 替换硬编码色值为 CSS 变量 |
| `src/App.vue` | 添加 `el-config-provider` 包裹 `router-view`，联动 EP locale |
| `src/components/FrontendLayout.vue` | ① 添加主题切换 + 语言切换按钮 ② 导航文案改为 `$t()` ③ 移除硬编码色值 |
| `src/components/BackendLayout.vue` | 样式变量化 |
| `src/components/Navbar.vue` | ① 添加主题/语言切换图标 ② "退出登录"改为 `$t()` |
| `src/components/Sidebar.vue` | ① 菜单标题从路由 meta 读并用 `$t()` 翻译 ② 样式变量化 |
| `src/components/authLayout.vue` | 样式变量化，品牌文案可配 |
| `src/views/login.vue` | 表单 label/placeholder/按钮用 `$t()`，移除硬编码色值 |
| `src/views/register.vue` | 同 login.vue |
| `src/views/home.vue` | 标题/按钮用 `$t()`，移除硬编码色值 |
| 其余 views | 逐个替换硬编码色值和中文文案 |

### 3.5 不改动的部分

为防止引入 bug，以下部分保持不动：

- **路由配置**（`router/index.js`）— 路由树结构和守卫逻辑不变
- **状态管理**（`stores/admin.js`）— 仅侧边栏折叠状态，无修改必要
- **API 层**（`api/admin.js`、`api/frontend.js`）— 所有接口函数不变
- **工具函数**（`utils/request.js`）— Axios 拦截器逻辑不动
- **wangEditor 相关**（`RichTextEditor.vue`）— 已是稳定版本，不修改
- **SSE 流式对话**（`consultation.vue` 核心逻辑）— 只换文案，不改逻辑
- **所有组件的 `<script>` 业务逻辑** — 只替换模板中的硬编码中文和样式中的硬编码色值

## 四、风险点

1. **Element Plus 暗黑模式覆盖不完整** — EP 的 dark 机制对某些组件（如 `el-dialog` 遮罩、`el-loading`）覆盖可能不完美，需手动补充 CSS
2. **vue-i18n 运行时依赖** — 模板中大量使用 `$t()`，初次渲染可能有轻微延迟；Composition API 模式下用 `useI18n()` 替代 `$t()` 更稳定
3. **CSS 变量兼容性** — 所有现代浏览器都支持 CSS 变量，无需担心
4. **SCSS 变量与 CSS 变量混用** — 组件 scoped 样式中应统一改用 `var()` 引用，不再用 SCSS 变量定义颜色

## 五、验收标准

- [ ] 全站浅色/深色主题一键切换，无闪烁、无样式错乱
- [ ] 中英文切换后，菜单、按钮、表单、提示全部变为对应语言
- [ ] 所有页面在 light/dark 下均可读、元素清晰可见
- [ ] 原有 CRUD、登录注册、AI 对话、情绪日记、数据统计功能正常运行
- [ ] `npm run build` 无报错
- [ ] 输出技术文档 `docs/project-doc.md`
- [ ] 输出简历项目描述
