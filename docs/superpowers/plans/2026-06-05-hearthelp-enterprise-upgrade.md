# HeartHelp 企业级改版实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Vue 3 + Element Plus 心理健康平台从课程模板升级为简历级企业项目：统一 UI 设计系统 + 深色/浅色主题切换 + 中英文国际化。

**Architecture:** CSS 变量作为底层设计令牌层，驱动 EP 暗黑模式 + 自定义组件样式 + 主题切换；vue-i18n 驱动全站文案双语化，通过 el-config-provider 联动 Element Plus 组件 locale。

**Tech Stack:** Vue 3.5 + Element Plus 2.14 + Pinia + Vue Router + vue-i18n 10.x + Vite

---

## 文件结构对照

```
新增文件：
  src/styles/variables.css           # CSS 变量（light + dark 两套色板）
  src/styles/element-overrides.scss  # EP 全局样式覆盖（圆角/阴影/边框统一）
  src/composables/useTheme.js        # 主题切换逻辑
  src/locales/index.js               # vue-i18n 初始化 + EP locale 联动
  src/locales/zh-CN.json             # 中文翻译
  src/locales/en-US.json             # 英文翻译
  docs/project-doc.md                # 项目技术文档

修改文件（按批次）：
  基础设施层    → src/main.js, src/style.css, src/App.vue
  布局组件层    → FrontendLayout.vue, BackendLayout.vue, Navbar.vue, Sidebar.vue, authLayout.vue
  认证页        → login.vue, register.vue
  前台页面      → home.vue, consultation.vue, emotionDiary.vue, frontendKnowledge.vue
  后台页面      → knowledge.vue, consultations.vue, emotional.vue, dashboard.vue

不动文件：
  router/index.js, stores/admin.js, api/*.js, utils/request.js
  RichTextEditor.vue, MarkdownRenderer.vue, ArticleDialog.vue, TableSearch.vue, PageHead.vue
  ArticleDetail.vue（文章详情页）
```

---

### Task 1: 安装 vue-i18n 依赖

**Files:**
- Modify: `package.json`

- [ ] **Step 1: 安装 vue-i18n**

```bash
cd "C:\Users\LENOVO\Desktop\HeartHelp" && npm install vue-i18n@^10
```

Expected: 安装成功，`package.json` 新增 `"vue-i18n": "^10.x.x"`

- [ ] **Step 2: 验证安装**

```bash
cd "C:\Users\LENOVO\Desktop\HeartHelp" && node -e "const i18n = require('vue-i18n'); console.log('vue-i18n loaded')"
```

Expected: 无报错输出

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add vue-i18n dependency

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 2: 创建 CSS 变量文件（设计令牌层）

**Files:**
- Create: `src/styles/variables.css`

- [ ] **Step 1: 创建 CSS 变量文件**

```css
/* ===== HeartHelp 设计令牌 ===== */

:root {
  /* ── 品牌绿色阶 ── */
  --color-primary:       #4A9C8C;
  --color-primary-light: #5DB5A4;
  --color-primary-dark:  #3A7D6F;
  --color-primary-bg:    rgba(74, 156, 140, 0.08);

  /* ── 中性灰阶（浅色） ── */
  --bg-page:       #F5F7FA;
  --bg-card:       #FFFFFF;
  --bg-sidebar:    #FFFFFF;
  --text-primary:  #1F2937;
  --text-secondary:#6B7280;
  --text-muted:    #9CA3AF;
  --border-color:  #E5E7EB;
  --border-light:  #F3F4F6;

  /* ── 语义色 ── */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger:  #EF4444;
  --color-info:    #3B82F6;

  /* ── 间距 ── */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;

  /* ── 圆角 ── */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* ── 阴影 ── */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);

  /* ── 排版 ── */
  --font-title: 'Inter', system-ui, -apple-system, sans-serif;
  --font-body: system-ui, -apple-system, sans-serif;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
  --font-size-2xl: 24px;
  --font-size-3xl: 30px;

  /* ── 过渡 ── */
  --transition-base: 0.3s ease;
  --transition-fast: 0.15s ease;
}

/* ===== 暗黑色板 ===== */
html.dark {
  --color-primary-bg: rgba(74, 156, 140, 0.12);

  --bg-page:    #1A1A2E;
  --bg-card:    #16213E;
  --bg-sidebar: #0F3460;
  --text-primary:   #E5E7EB;
  --text-secondary: #9CA3AF;
  --text-muted:     #6B7280;
  --border-color:   #2D2D3F;
  --border-light:   #252540;

  /* 微调阴影 — 暗黑模式下阴影更重 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);

  /* 覆盖 Element Plus 暗黑模式的几个死角 */
  color-scheme: dark;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/styles/variables.css
git commit -m "feat: add CSS design tokens for light/dark theme system

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 3: 创建 Element Plus 全局样式覆盖

**Files:**
- Create: `src/styles/element-overrides.scss`

- [ ] **Step 1: 创建覆盖文件**

```scss
/* ===== Element Plus 全局样式覆盖 ===== */
/* 统一圆角、间距、阴影，去掉 EP 原生生硬感 */

/* ── 按钮 ── */
.el-button {
  border-radius: var(--radius-md);
  font-weight: 500;
  transition: all var(--transition-fast);
}
.el-button--large {
  border-radius: var(--radius-lg);
}
.el-button--primary {
  --el-button-bg-color: var(--color-primary);
  --el-button-border-color: var(--color-primary);
  --el-button-hover-bg-color: var(--color-primary-light);
  --el-button-hover-border-color: var(--color-primary-light);
  --el-button-active-bg-color: var(--color-primary-dark);
  --el-button-active-border-color: var(--color-primary-dark);
}

/* ── 输入框 ── */
.el-input__wrapper {
  border-radius: var(--radius-md);
  box-shadow: none;
  transition: all var(--transition-fast);
}
.el-input__wrapper:hover {
  box-shadow: 0 0 0 1px var(--color-primary) inset;
}
.el-textarea__inner {
  border-radius: var(--radius-md);
}

/* ── 对话框 ── */
.el-dialog {
  border-radius: var(--radius-lg);
  --el-dialog-box-shadow: var(--shadow-lg);
}
.el-dialog__header {
  border-bottom: 1px solid var(--border-light);
  padding: var(--spacing-lg) var(--spacing-xl);
  margin-right: 0;
}
.el-dialog__body {
  padding: var(--spacing-lg) var(--spacing-xl);
}
.el-dialog__footer {
  border-top: 1px solid var(--border-light);
  padding: var(--spacing-md) var(--spacing-xl);
}

/* ── 卡片 ── */
.el-card {
  border-radius: var(--radius-lg);
  border-color: var(--border-color);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-base);
}
.el-card:hover {
  box-shadow: var(--shadow-md);
}

/* ── 表格 ── */
.el-table {
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.el-table th.el-table__cell {
  background-color: var(--bg-page);
  color: var(--text-primary);
  font-weight: 600;
  font-size: var(--font-size-sm);
  text-transform: none;
  border-bottom: 2px solid var(--border-color);
}
.el-table td.el-table__cell {
  border-bottom: 1px solid var(--border-light);
}

/* ── 菜单 ── */
.el-menu {
  border-right-color: var(--border-color);
}
.el-menu-item {
  margin: 2px 8px;
  border-radius: var(--radius-md);
}
.el-menu-item:hover {
  background-color: var(--color-primary-bg) !important;
}
.el-menu-item.is-active {
  background-color: var(--color-primary-bg) !important;
  color: var(--color-primary) !important;
}

/* ── 分页 ── */
.el-pagination .el-pager li.is-active {
  background-color: var(--color-primary);
  border-radius: var(--radius-sm);
}

/* ── 标签 ── */
.el-tag {
  border-radius: var(--radius-full);
  font-weight: 500;
}

/* ── 下拉菜单 ── */
.el-dropdown-menu {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
}

/* ── 表单 ── */
.el-form-item__label {
  color: var(--text-primary);
  font-weight: 500;
}

/* ── 消息提示 ── */
.el-message {
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

/* ── 确认框 ── */
.el-message-box {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

/* ── 暗黑模式死角补丁 ── */
html.dark .el-dialog {
  --el-dialog-bg-color: var(--bg-card);
}
html.dark .el-card {
  --el-card-bg-color: var(--bg-card);
}
html.dark .el-table {
  --el-table-bg-color: var(--bg-card);
  --el-table-tr-bg-color: var(--bg-card);
}
html.dark .el-loading-mask {
  background-color: rgba(0, 0, 0, 0.5);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/styles/element-overrides.scss
git commit -m "feat: add Element Plus global style overrides for enterprise UI

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 4: 创建主题切换 Composable

**Files:**
- Create: `src/composables/useTheme.js`

- [ ] **Step 1: 创建 useTheme**

```js
import { ref, watchEffect } from "vue";

// 模块级单例 — 全局共享同一个 theme ref
const theme = ref(localStorage.getItem("theme") || "light");

// 同步初始化（在 main.js mount 前调用，避免白屏闪烁）
export function initTheme() {
  document.documentElement.classList.toggle(
    "dark",
    theme.value === "dark",
  );
}

// 响应式监听 theme 变化
watchEffect(() => {
  document.documentElement.classList.toggle(
    "dark",
    theme.value === "dark",
  );
  localStorage.setItem("theme", theme.value);
});

export function useTheme() {
  const toggleTheme = () => {
    theme.value = theme.value === "light" ? "dark" : "light";
  };

  const isDark = () => theme.value === "dark";

  return { theme, toggleTheme, isDark };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/composables/useTheme.js
git commit -m "feat: add useTheme composable for dark/light mode switching

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 5: 创建国际化翻译文件

**Files:**
- Create: `src/locales/zh-CN.json`
- Create: `src/locales/en-US.json`

- [ ] **Step 1: 创建中文翻译文件 `src/locales/zh-CN.json`**

```json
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
    "no_data": "暂无数据",
    "success": "操作成功",
    "networkError": "网络连接失败，请检查网络后重试"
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
    "email": "邮箱",
    "emailPlaceholder": "请输入邮箱",
    "nickname": "昵称",
    "nicknamePlaceholder": "请输入昵称（可选）",
    "phone": "手机号",
    "phonePlaceholder": "请输入手机号（可选）",
    "confirmPassword": "确认密码",
    "confirmPasswordPlaceholder": "请再次输入密码",
    "regBtn": "注册",
    "hasAccount": "已有账户？",
    "goLogin": "去登录",
    "backHome": "返回首页",
    "loginSuccess": "登录成功",
    "loginFailed": "登录失败",
    "regSuccess": "注册成功",
    "pwdMismatch": "两次输入的密码不一致",
    "logoutSuccess": "已退出登录",
    "brandName": "心桥",
    "brandSlogan": "每个深夜，每个焦虑的时刻，我们都在这里。不必独自承受，让心与心连接温暖你的每一天"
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
    "adminPanel": "管理后台",
    "totalUsers": "总用户数",
    "activeUsers": "活跃用户",
    "articleTitle": "文章标题",
    "author": "作者",
    "category": "分类",
    "readCount": "阅读量",
    "publishStatus": "发布状态",
    "sessionId": "会话ID",
    "messageCount": "消息数",
    "lastMessageTime": "时间",
    "diaryDate": "记录日期",
    "moodScore": "情绪评分",
    "primaryEmotion": "主要情绪",
    "aiEmotionAnalysis": "AI情绪分析"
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

- [ ] **Step 2: 创建英文翻译文件 `src/locales/en-US.json`**

```json
{
  "common": {
    "confirm": "Confirm",
    "cancel": "Cancel",
    "save": "Save",
    "delete": "Delete",
    "search": "Search",
    "reset": "Reset",
    "add": "Add",
    "edit": "Edit",
    "logout": "Logout",
    "logoutConfirm": "Are you sure you want to logout?",
    "operation": "Operation",
    "status": "Status",
    "createTime": "Created",
    "no": "None",
    "all": "All",
    "detail": "Details",
    "upload": "Upload",
    "back": "Back",
    "yes": "Yes",
    "no_data": "No data",
    "success": "Operation successful",
    "networkError": "Network error, please check your connection"
  },
  "nav": {
    "home": "Home",
    "consultation": "AI Chat",
    "emotionDiary": "Mood Diary",
    "knowledge": "Knowledge",
    "login": "Login",
    "register": "Register"
  },
  "auth": {
    "loginTitle": "Login to Your Account",
    "loginSubtitle": "Enter your credentials to continue",
    "usernameOrEmail": "Username or Email",
    "usernamePlaceholder": "Enter your username",
    "password": "Password",
    "passwordPlaceholder": "Enter your password",
    "loginBtn": "Sign In",
    "noAccount": "Don't have an account?",
    "goRegister": "Sign Up",
    "regTitle": "Create Your Account",
    "regSubtitle": "Fill in the information below",
    "email": "Email",
    "emailPlaceholder": "Enter your email",
    "nickname": "Nickname",
    "nicknamePlaceholder": "Enter your nickname (optional)",
    "phone": "Phone",
    "phonePlaceholder": "Enter your phone (optional)",
    "confirmPassword": "Confirm Password",
    "confirmPasswordPlaceholder": "Re-enter your password",
    "regBtn": "Sign Up",
    "hasAccount": "Already have an account?",
    "goLogin": "Sign In",
    "backHome": "Back to Home",
    "loginSuccess": "Login successful",
    "loginFailed": "Login failed",
    "regSuccess": "Registration successful",
    "pwdMismatch": "The two passwords do not match",
    "logoutSuccess": "Logged out successfully",
    "brandName": "XinBridge",
    "brandSlogan": "Every late night, every anxious moment, we are here. You don't have to bear it alone — let heart-to-heart connection warm your every day."
  },
  "home": {
    "title": "A Warm Conversation",
    "highlight": "Turning Loneliness into Comfort",
    "description": "Every late night, every anxious evening, we are here. You don't have to bear it alone — let heart-to-heart connection warm your every day.",
    "startChat": "Start Talking, Find Comfort",
    "recordMood": "Record Your Mood, Release Emotions"
  },
  "footer": {
    "copyright": "© 2026 XinBridge. All rights reserved"
  },
  "backend": {
    "dashboard": "Dashboard",
    "knowledge": "Articles",
    "consultations": "Consultations",
    "emotional": "Mood Logs",
    "adminPanel": "Admin Panel",
    "totalUsers": "Total Users",
    "activeUsers": "Active Users",
    "articleTitle": "Title",
    "author": "Author",
    "category": "Category",
    "readCount": "Views",
    "publishStatus": "Status",
    "sessionId": "Session ID",
    "messageCount": "Messages",
    "lastMessageTime": "Time",
    "diaryDate": "Date",
    "moodScore": "Mood Score",
    "primaryEmotion": "Primary Emotion",
    "aiEmotionAnalysis": "AI Emotion Analysis"
  },
  "theme": {
    "switchToDark": "Switch to Dark Mode",
    "switchToLight": "Switch to Light Mode"
  },
  "language": {
    "switchTo": "中文",
    "name": "English"
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/locales/zh-CN.json src/locales/en-US.json
git commit -m "feat: add Chinese and English locale files for i18n

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 6: 创建 vue-i18n 初始化模块

**Files:**
- Create: `src/locales/index.js`

- [ ] **Step 1: 创建 i18n 初始化文件**

```js
import { createI18n } from "vue-i18n";
import zh from "./zh-CN.json";
import en from "./en-US.json";

// Element Plus 的 locale 文件 — 懒加载，避免全量引入
let elLocales = null;
async function loadElLocales() {
  if (elLocales) return elLocales;
  const [zhCnLocale, enLocale] = await Promise.all([
    import("element-plus/dist/locale/zh-cn.mjs"),
    import("element-plus/dist/locale/en.mjs"),
  ]);
  elLocales = {
    "zh-CN": zhCnLocale.default,
    "en-US": enLocale.default,
  };
  return elLocales;
}

const savedLang = localStorage.getItem("lang") || "zh-CN";

const i18n = createI18n({
  legacy: false, // Composition API 模式
  locale: savedLang,
  fallbackLocale: "zh-CN",
  messages: {
    "zh-CN": zh,
    "en-US": en,
  },
});

// 获取当前 EP locale（供 el-config-provider 使用）
export function getElLocale() {
  if (!elLocales) return null;
  return elLocales[i18n.global.locale.value] || null;
}

// 切换语言
export async function setLang(lang) {
  i18n.global.locale.value = lang;
  localStorage.setItem("lang", lang);
  // 确保 EP locale 已加载
  await loadElLocales();
}

// 预加载 EP locale（在 app mount 时调用）
export function preloadElLocale() {
  return loadElLocales();
}

export { i18n };
```

- [ ] **Step 2: Commit**

```bash
git add src/locales/index.js
git commit -m "feat: add vue-i18n setup with Element Plus locale sync

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 7: 更新 main.js（接入所有基础设施）

**Files:**
- Modify: `src/main.js`

- [ ] **Step 1: 更新 main.js**

原文件：
```js
import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import router from "./router";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
const app = createApp(App);
const pinia = createPinia();
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.use(ElementPlus).use(router).use(pinia).mount("#app");
```

替换为：
```js
import { createApp } from "vue";

/* ===== 样式引入顺序（重要，不要调换） ===== */
// 1. CSS 变量（设计令牌，最底层）
import "./styles/variables.css";
// 2. Element Plus 默认样式
import "element-plus/dist/index.css";
// 3. Element Plus 全局覆盖（覆盖 EP 默认样式）
import "./styles/element-overrides.scss";
// 4. 全局 reset + 基础样式
import "./style.css";

import App from "./App.vue";
import ElementPlus from "element-plus";
import router from "./router";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { i18n, preloadElLocale } from "@/locales";
import { initTheme } from "@/composables/useTheme";

// 在 Vue 挂载前同步设置主题，防止暗黑模式下白屏闪烁
initTheme();

const app = createApp(App);
const pinia = createPinia();

// 注册所有 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 预加载 Element Plus locale，然后挂载
preloadElLocale().then(() => {
  app.use(ElementPlus).use(router).use(pinia).use(i18n).mount("#app");
});
```

> **原理说明：** `initTheme()` 在 `app.mount()` 之前同步设置 `html.dark` class。如果不这么做，用户上次选了暗黑模式，本次打开页面时 Vue 还没挂载，`html` 还没有 `.dark` class，首屏会是白色，然后 Vue 挂载后 `watchEffect` 才加上 `.dark` → 出现闪烁。

- [ ] **Step 2: Commit**

```bash
git add src/main.js
git commit -m "feat: wire up CSS variables, theme system, and i18n in main.js

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 8: 更新 App.vue（el-config-provider 联动 EP locale）

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: 更新 App.vue**

原文件：
```html
<template>
  <router-view></router-view>
</template>
```

替换为：
```html
<template>
  <el-config-provider :locale="elLocale">
    <router-view></router-view>
  </el-config-provider>
</template>

<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { getElLocale } from "@/locales";

const { locale } = useI18n();
const elLocale = ref(getElLocale());

// 语言切换时同步更新 EP locale
import { watch } from "vue";
watch(locale, async () => {
  const { getElLocale } = await import("@/locales");
  elLocale.value = getElLocale();
});
</script>
```

> **原理说明：** `el-config-provider` 是 Element Plus 的全局配置注入组件。传入 `:locale` 后，所有 EP 组件（如 el-pagination 的"共 X 条"、el-table 的空数据提示）都会自动切换语言。`watch(locale, ...)` 确保 vue-i18n 切换语言时 EP 组件也跟着切换。

- [ ] **Step 2: Commit**

```bash
git add src/App.vue
git commit -m "feat: add el-config-provider to sync Element Plus locale with i18n

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 9: 更新全局 style.css（替换硬编码色值）

**Files:**
- Modify: `src/style.css`

- [ ] **Step 1: 更新 style.css**

原文件的 `body` 和 `.el-header` 有硬编码色值。替换为：

```css
html,
body,
div,
span,
object,
iframe,
h1,
h2,
h3,
h4,
h5,
h6,
p,
blockquote,
pre,
abbr,
address,
cite,
code,
del,
dfn,
em,
img,
ins,
kbd,
q,
samp,
small,
strong,
sub,
sup,
var,
b,
i,
dl,
dt,
dd,
ol,
ul,
li,
fieldset,
form,
label,
legend,
table,
caption,
tbody,
tfoot,
thead,
tr,
th,
td,
article,
aside,
canvas,
details,
figcaption,
figure,
footer,
header,
hgroup,
menu,
nav,
section,
summary,
time,
mark,
audio,
video {
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  vertical-align: baseline;
  background: transparent;
}

a {
  text-decoration: none;
}

li {
  list-style: none;
}

body {
  height: 100vh;
  /* 使用 CSS 变量，主题切换时自动响应 */
  background-color: var(--bg-page);
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: var(--font-size-base);
  transition: background-color var(--transition-base), color var(--transition-base);
}

#app {
  height: 100%;
}

.el-header {
  height: 50px !important;
  padding: 0 !important;
  box-shadow: var(--shadow-sm);
  border-bottom: 1px solid var(--border-color);
}

.pagination-info {
  padding: 10px 0;
  background-color: var(--bg-card);
}
.pagination-info .el-pagination {
  justify-content: end;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/style.css
git commit -m "refactor: replace hardcoded colors with CSS variables in global styles

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 10: 更新 FrontendLayout.vue（主题/语言切换 + i18n + 样式变量化）

**Files:**
- Modify: `src/components/FrontendLayout.vue`

这是改动的核心文件之一。前台导航栏新增主题切换和语言切换按钮，导航文案改为 `$t()`，样式硬编码色值改为 CSS 变量。

- [ ] **Step 1: 完整替换 FrontendLayout.vue**

```html
<template>
  <div class="frontend-layout">
    <div class="navbar-container">
      <div class="brand-section">
        <el-image
          style="width: 50px; height: 50px"
          :src="iconUrl"
          class="brand-logo"
        />
        <h1 class="brand-name">心桥 XinBridge</h1>
      </div>
      <div class="nav-section">
        <router-link to="/" class="nav-link">{{ $t("nav.home") }}</router-link>
        <router-link to="/consultation" class="nav-link" v-if="isLogin">
          {{ $t("nav.consultation") }}
        </router-link>
        <router-link to="/emotion-diary" class="nav-link" v-if="isLogin">
          {{ $t("nav.emotionDiary") }}
        </router-link>
        <router-link to="/knowledge" class="nav-link">
          {{ $t("nav.knowledge") }}
        </router-link>

        <!-- 主题切换按钮 -->
        <el-button
          class="toolbar-btn"
          :title="
            theme === 'dark' ? $t('theme.switchToLight') : $t('theme.switchToDark')
          "
          text
          @click="toggleTheme"
        >
          <el-icon :size="18">
            <Sunny v-if="theme === 'dark'" />
            <Moon v-else />
          </el-icon>
        </el-button>

        <!-- 语言切换按钮 -->
        <el-button
          class="toolbar-btn lang-btn"
          :title="$t('language.switchTo')"
          text
          @click="handleLangSwitch"
        >
          {{ currentLangLabel }}
        </el-button>

        <el-button class="logout-btn" v-if="isLogin" @click="handleLogout">
          {{ $t("common.logout") }}
        </el-button>
        <template v-else>
          <router-link to="/auth/login" class="nav-link">
            {{ $t("nav.login") }}
          </router-link>
          <router-link to="/auth/register" class="nav-link">
            <el-button type="primary">{{ $t("nav.register") }}</el-button>
          </router-link>
        </template>
      </div>
    </div>
    <div class="main-content">
      <router-view></router-view>
    </div>

    <div class="footer-container">
      <div class="footer-bottom">
        <p>{{ $t("footer.copyright") }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import { Sunny, Moon } from "@element-plus/icons-vue";
import { lgout } from "@/api/admin";
import { useTheme } from "@/composables/useTheme";
import { setLang } from "@/locales";

const router = useRouter();
const { t, locale } = useI18n();
const { theme, toggleTheme } = useTheme();

const iconUrl = new URL("@/assets/images/机器人.png", import.meta.url).href;

const isLogin = ref(false);
const checkLogin = () => {
  isLogin.value = localStorage.getItem("token") !== null;
};

const currentLangLabel = computed(() => {
  return locale.value === "zh-CN" ? "EN" : "中";
});

const handleLangSwitch = async () => {
  const nextLang = locale.value === "zh-CN" ? "en-US" : "zh-CN";
  await setLang(nextLang);
};

const handleLogout = async () => {
  try {
    await lgout();
  } catch {
    // 即使接口失败也清除本地状态
  }
  localStorage.removeItem("token");
  localStorage.removeItem("userInfo");
  isLogin.value = false;
  ElMessage.success(t("auth.logoutSuccess"));
  router.push("/");
};

onMounted(() => {
  checkLogin();
});
</script>

<style lang="scss" scoped>
.frontend-layout {
  background-color: var(--bg-card);

  .navbar-container {
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
    padding: var(--spacing-sm) var(--spacing-md);
    display: flex;
    align-items: center;
    justify-content: space-between;

    .brand-section {
      display: flex;
      align-items: center;
      .brand-name {
        margin-left: 10px;
        font-size: var(--font-size-2xl);
        font-weight: 700;
        color: var(--text-primary);
        font-family: var(--font-title);
      }
    }

    .nav-section {
      display: flex;
      align-items: center;
      gap: var(--spacing-xl);

      .nav-link {
        color: var(--text-secondary);
        font-size: var(--font-size-base);
        font-weight: 500;
        transition: color var(--transition-fast);

        &:hover {
          color: var(--color-primary);
        }
      }

      .toolbar-btn {
        padding: 4px 8px;
        min-height: auto;
        color: var(--text-secondary);
        transition: color var(--transition-fast);
        &:hover {
          color: var(--color-primary);
          background: transparent;
        }
      }

      .lang-btn {
        font-size: var(--font-size-sm);
        font-weight: 600;
        min-width: 36px;
      }

      .logout-btn {
        color: var(--text-secondary);
        &:hover {
          color: var(--color-danger);
        }
      }
    }
  }

  .footer-container {
    background: var(--text-primary);
    color: var(--bg-card);
    padding: 15px 0;
    margin-top: auto;

    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 var(--spacing-md);
      text-align: center;
      font-size: var(--font-size-sm);
    }
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/FrontendLayout.vue
git commit -m "feat: add theme/lang toggles and i18n to frontend layout

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 11: 更新 Navbar.vue（后台顶部栏：主题/语言切换 + i18n）

**Files:**
- Modify: `src/components/Navbar.vue`

- [ ] **Step 1: 完整替换 Navbar.vue**

```html
<template>
  <div class="navbar">
    <div class="flex-box">
      <el-button @click="handleCollapse">
        <el-icon><Expand /></el-icon>
      </el-button>
      <p class="page-title">{{ $t(`backend.${activeMenu}`) || route.meta.title }}</p>
    </div>
    <div class="flex-box toolbar-right">
      <!-- 语言切换 -->
      <el-button class="toolbar-btn lang-btn" text @click="handleLangSwitch">
        {{ currentLangLabel }}
      </el-button>

      <!-- 主题切换 -->
      <el-button class="toolbar-btn" text @click="toggleTheme">
        <el-icon :size="18">
          <Sunny v-if="theme === 'dark'" />
          <Moon v-else />
        </el-icon>
      </el-button>

      <!-- 用户下拉 -->
      <el-dropdown @command="handleCommand">
        <div class="flex-box user-trigger">
          <el-avatar
            src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
          />
          <p class="user-name">admin</p>
          <el-icon><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="logout">
              {{ $t("common.logout") }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.navbar {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  background: var(--bg-card);
  box-shadow: var(--shadow-sm);
  border-bottom: 1px solid var(--border-color);

  .flex-box {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .toolbar-right {
    gap: 8px;
  }

  .toolbar-btn {
    padding: 4px 8px;
    min-height: auto;
    color: var(--text-secondary);
    transition: color var(--transition-fast);
    &:hover {
      color: var(--color-primary);
      background: transparent;
    }
  }

  .lang-btn {
    font-size: var(--font-size-sm);
    font-weight: 600;
    min-width: 36px;
  }

  .page-title {
    margin-left: 20px;
    font-size: var(--font-size-2xl);
    font-weight: 700;
    color: var(--text-primary);
  }

  .user-trigger {
    cursor: pointer;
    margin-left: 10px;
  }

  .user-name {
    margin: 0 8px;
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
}
</style>

<script setup>
import { ArrowDown, Expand, Sunny, Moon } from "@element-plus/icons-vue";
import { useAdminStore } from "@/stores/admin";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { ElMessageBox } from "element-plus";
import { lgout } from "@/api/admin";
import { useTheme } from "@/composables/useTheme";
import { setLang } from "@/locales";
import { computed } from "vue";

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();
const { theme, toggleTheme } = useTheme();

const activeMenu = computed(() => {
  return route.path.split("/").pop();
});

const currentLangLabel = computed(() => {
  return locale.value === "zh-CN" ? "EN" : "中";
});

const handleLangSwitch = async () => {
  const nextLang = locale.value === "zh-CN" ? "en-US" : "zh-CN";
  await setLang(nextLang);
};

const handleCommand = (command) => {
  if (command == "logout") {
    ElMessageBox.confirm(t("common.logoutConfirm"), t("common.logout"), {
      confirmButtonText: t("common.confirm"),
      cancelButtonText: t("common.cancel"),
      type: "warning",
    }).then(() => {
      lgout().then(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("userInfo");
        router.push("/auth/login");
      });
    });
  }
};

const handleCollapse = () => {
  useAdminStore().toggleCollapse();
};
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Navbar.vue
git commit -m "feat: add theme/lang toggles and i18n to admin navbar

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 12: 更新 Sidebar.vue（i18n 菜单 + 样式变量化）

**Files:**
- Modify: `src/components/Sidebar.vue`

- [ ] **Step 1: 更新 Sidebar.vue**

核心改动：菜单标题通过 `$t('backend.xxx')` 翻译，样式硬编码色值改为 CSS 变量。

```html
<template>
  <el-aside :width="isCollapsed ? '64px' : '264px'">
    <el-menu
      :collapse="isCollapsed"
      :collapse-transition="false"
      :default-active="activeMenu"
      class="menu-style"
    >
      <div class="brand">
        <el-image
          style="width: 50px; height: 50px; margin-right: 10px"
          :src="iconUrl"
          alt="logo"
        />
        <div v-show="!isCollapsed" class="info-card">
          <h1 class="brand-title">心桥 XinBridge</h1>
          <p class="brand-subtitle">{{ $t("backend.adminPanel") }}</p>
        </div>
      </div>
      <el-menu-item
        @click="selectMenu"
        v-for="item in menuRoutes"
        :key="item.path"
        :index="item.path"
      >
        <el-icon><component :is="item.meta.icon" /></el-icon>
        <span>{{ $t(`backend.${item.path}`) || item.meta.title }}</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script setup>
import { useRouter } from "vue-router";
import { computed } from "vue";
import { useAdminStore } from "@/stores/admin";

const router = useRouter();
const iconUrl = new URL("@/assets/images/机器人.png", import.meta.url).href;

const isCollapsed = computed(() => useAdminStore().isCollapsed);

const backRoute = router.options.routes.find((r) => r.path === "/back");
const menuRoutes = backRoute?.children || [];

const activeMenu = computed(() => {
  const path = router.currentRoute.value.path;
  return path.split("/").pop();
});

const selectMenu = (key) => {
  router.push(`/back/${key.index}`);
};
</script>

<style lang="scss" scoped>
.menu-style {
  height: 100%;
  background-color: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);

  .brand {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-md);
    background-color: var(--bg-sidebar);
    border-bottom: 1px solid var(--border-color);

    .info-card {
      .brand-title {
        font-size: var(--font-size-xl);
        font-weight: 700;
        margin-bottom: 5px;
        color: var(--text-primary);
        font-family: var(--font-title);
      }
      .brand-subtitle {
        font-size: var(--font-size-sm);
        color: var(--text-muted);
      }
    }
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Sidebar.vue
git commit -m "feat: add i18n menu and CSS variable migration to sidebar

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 13: 更新 BackendLayout.vue（样式变量化）

**Files:**
- Modify: `src/components/BackendLayout.vue`

- [ ] **Step 1: 更新 BackendLayout.vue**

将硬编码色值替换为 CSS 变量：

```html
<template>
  <div class="backend-layout">
    <el-container class="main-container">
      <Sidebar />
      <el-container>
        <el-header>
          <Navbar />
        </el-header>
        <el-main class="main-content">
          <router-view class="content-container"></router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import Navbar from "./Navbar.vue";
import Sidebar from "./Sidebar.vue";
</script>

<style lang="scss" scoped>
.backend-layout {
  height: 100vh;
  background-color: var(--bg-page);

  .el-header {
    height: 74px !important;
  }

  .main-container {
    height: 100%;
  }

  .content-container {
    padding: var(--spacing-lg);
    min-height: calc(100% - 74px);
    // background-color: var(--bg-card);  // 移除白色背景，让每个页面自行管理卡片背景
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BackendLayout.vue
git commit -m "refactor: migrate backend layout to CSS variables

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 14: 更新 authLayout.vue（样式变量化）

**Files:**
- Modify: `src/components/authLayout.vue`

- [ ] **Step 1: 更新 authLayout.vue**

将硬编码色值替换为 CSS 变量，文案改为引用 i18n：

```html
<template>
  <div class="auth-layout">
    <div class="left-section">
      <div class="content">
        <h2 class="title">{{ $t("auth.brandName") }}</h2>
        <p class="text">
          {{ $t("auth.brandSlogan") }}
        </p>
        <div class="robot">
          <el-image
            style="width: 90px; height: 90px"
            :src="iconUrl"
            alt="心理健康助手"
          />
        </div>
      </div>
    </div>
    <div class="right-section">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
const iconUrl = new URL("@/assets/images/robot-fill.png", import.meta.url).href;
</script>

<style lang="scss" scoped>
.auth-layout {
  display: flex;

  .left-section {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
    background: linear-gradient(
      135deg,
      var(--color-primary) 0%,
      var(--color-primary-dark) 100%
    );
    height: 100vh;

    .content {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      .title {
        margin-bottom: 20px;
        font-size: 40px;
        font-weight: 700;
        color: #fff;
        font-family: var(--font-title);
      }

      .text {
        margin-bottom: 20px;
        width: 460px;
        font-size: var(--font-size-xl);
        color: rgba(255, 255, 255, 0.9);
        text-align: center;
        line-height: 1.6;
      }

      .robot {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 160px;
        height: 160px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.2);
        background: linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.15) 0%,
          rgba(255, 255, 255, 0.05) 100%
        );
        box-shadow:
          0 15px 35px rgba(0, 0, 0, 0.1),
          inset 0 1px 0 rgba(255, 255, 255, 0.3);
      }
    }
  }

  .right-section {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
    height: 100vh;
    background-color: var(--bg-card);
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/authLayout.vue
git commit -m "refactor: migrate auth layout to CSS variables and i18n

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 15: 更新 login.vue（i18n 表单 + 样式变量化）

**Files:**
- Modify: `src/views/login.vue`

- [ ] **Step 1: 更新 login.vue**

```html
<template>
  <div class="container">
    <div class="title">
      <div class="back-home">
        <router-link to="/" class="back-link">
          <el-icon><Back /></el-icon>
          <span>{{ $t("auth.backHome") }}</span>
        </router-link>
      </div>
      <div class="title-text">
        <h2>{{ $t("auth.loginTitle") }}</h2>
        <p>{{ $t("auth.loginSubtitle") }}</p>
      </div>
    </div>
    <div class="form-container">
      <el-form
        ref="formEl"
        :model="formData"
        :rules="rules"
        label-position="top"
      >
        <el-form-item :label="$t('auth.usernameOrEmail')" prop="username">
          <el-input
            v-model="formData.username"
            size="large"
            :placeholder="$t('auth.usernamePlaceholder')"
          />
        </el-form-item>
        <el-form-item :label="$t('auth.password')" prop="password">
          <el-input
            v-model="formData.password"
            :placeholder="$t('auth.passwordPlaceholder')"
            type="password"
            size="large"
            show-password
          />
        </el-form-item>
        <el-button
          class="btn"
          size="large"
          type="primary"
          @click="submitForm(formEl)"
        >
          {{ $t("auth.loginBtn") }}
        </el-button>
      </el-form>
      <div class="footer">
        <p>
          {{ $t("auth.noAccount") }}
          <router-link to="/auth/register">{{ $t("auth.goRegister") }}</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.container {
  width: 384px;

  .title {
    .back-home {
      margin-bottom: 60px;
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--text-secondary);
        font-size: var(--font-size-sm);
        transition: color var(--transition-fast);
        &:hover {
          color: var(--color-primary);
        }
      }
    }
    .title-text {
      text-align: center;
      h2 {
        font-size: 36px;
        margin-bottom: 10px;
        color: var(--text-primary);
        font-weight: 700;
      }
      p {
        font-size: var(--font-size-lg);
        color: var(--text-secondary);
      }
    }
  }

  .form-container {
    margin-top: 30px;
    .btn {
      margin-top: 40px;
      width: 100%;
    }
    .footer {
      padding: 30px;
      text-align: center;
      color: var(--text-secondary);
      font-size: var(--font-size-sm);
    }
  }
}
</style>

<script setup>
import { ref, reactive } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import { login } from "@/api/admin";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const formEl = ref();

const formData = reactive({
  username: "",
  password: "",
});

const rules = reactive({
  username: [{ required: true, message: () => t("auth.usernamePlaceholder"), trigger: "blur" }],
  password: [{ required: true, message: () => t("auth.passwordPlaceholder"), trigger: "blur" }],
});

const submitForm = async (formEl) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    const res = await login(formData);
    if (!res.token) {
      return ElMessage.error(t("auth.loginFailed"));
    }
    localStorage.setItem("token", res.token);
    localStorage.setItem("userInfo", JSON.stringify(res.userInfo));
    const redirect = route.query.redirect;
    if (redirect && typeof redirect === "string" && !redirect.startsWith("/auth")) {
      router.push(redirect);
    } else if (res.userInfo.userType === 2) {
      router.push("/back/dashboard");
    } else {
      router.push("/");
    }
  } catch (err) {
    console.error("登录失败:", err);
  }
};
</script>
```

- [ ] **Step 2: Commit**

```bash
git add src/views/login.vue
git commit -m "refactor: add i18n and CSS variables to login page

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 16: 更新 register.vue（i18n 表单 + 样式变量化）

**Files:**
- Modify: `src/views/register.vue`

- [ ] **Step 1: 更新 register.vue**

```html
<template>
  <div class="container">
    <div class="title">
      <div class="back-home">
        <router-link to="/auth/login" class="back-link">
          <el-icon><Back /></el-icon>
          <span>{{ $t("auth.goLogin") }}</span>
        </router-link>
      </div>
      <div class="title-text">
        <h2>{{ $t("auth.regTitle") }}</h2>
        <p>{{ $t("auth.regSubtitle") }}</p>
      </div>
    </div>
    <div class="form-container">
      <el-form
        label-position="top"
        ref="submitFormRef"
        :model="formData"
        :rules="rules"
      >
        <el-form-item :label="$t('auth.usernameOrEmail')" prop="username">
          <el-input
            v-model="formData.username"
            :placeholder="$t('auth.usernamePlaceholder')"
            size="large"
          />
        </el-form-item>
        <el-form-item :label="$t('auth.email')" prop="email">
          <el-input
            v-model="formData.email"
            :placeholder="$t('auth.emailPlaceholder')"
            size="large"
          />
        </el-form-item>
        <el-form-item :label="$t('auth.nickname')" prop="nickname">
          <el-input
            v-model="formData.nickname"
            :placeholder="$t('auth.nicknamePlaceholder')"
            size="large"
          />
        </el-form-item>
        <el-form-item :label="$t('auth.phone')" prop="phone">
          <el-input
            v-model="formData.phone"
            :placeholder="$t('auth.phonePlaceholder')"
            size="large"
          />
        </el-form-item>
        <el-form-item :label="$t('auth.password')" prop="password">
          <el-input
            v-model="formData.password"
            :placeholder="$t('auth.passwordPlaceholder')"
            size="large"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item :label="$t('auth.confirmPassword')" prop="confirmPassword">
          <el-input
            v-model="formData.confirmPassword"
            :placeholder="$t('auth.confirmPasswordPlaceholder')"
            size="large"
            type="password"
            show-password
          />
        </el-form-item>
      </el-form>
      <el-button
        type="primary"
        size="large"
        class="btn"
        @click="handleSubmit(submitFormRef)"
      >
        {{ $t("auth.regBtn") }}
      </el-button>
      <div class="footer">
        <p>
          {{ $t("auth.hasAccount") }}
          <router-link to="/auth/login">{{ $t("auth.goLogin") }}</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { register } from "@/api/frontend";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";

const router = useRouter();
const { t } = useI18n();

const formData = ref({
  username: "",
  email: "",
  nickname: "",
  phone: "",
  password: "",
  confirmPassword: "",
  gender: 1,
  userType: 1,
});

const rules = ref({
  username: [
    { required: true, message: () => t("auth.usernamePlaceholder"), trigger: "blur" },
  ],
  email: [
    { required: true, message: () => t("auth.emailPlaceholder"), trigger: "blur" },
    { type: "email", message: "Please enter a valid email", trigger: "blur" },
  ],
  password: [
    { required: true, message: () => t("auth.passwordPlaceholder"), trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: () => t("auth.confirmPasswordPlaceholder"), trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== formData.value.password) {
          callback(new Error(t("auth.pwdMismatch")));
        } else {
          callback();
        }
      },
    },
  ],
});

const submitFormRef = ref(null);

const cleanPayload = (data) => {
  const payload = { ...data };
  if (!payload.nickname) delete payload.nickname;
  if (!payload.phone) delete payload.phone;
  return payload;
};

const handleSubmit = async (formEl) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    const payload = cleanPayload(formData.value);
    console.log("✅ [注册] 表单校验通过");
    console.log("📤 [注册] 提交数据:", JSON.stringify(payload, null, 2));
    const res = await register(payload);
    console.log("✅ [注册] API 返回:", res);
    ElMessage.success(t("auth.regSuccess"));
    router.push("/auth/login");
  } catch (err) {
    console.error("❌ [注册] 失败:", err);
  }
};
</script>

<style lang="scss" scoped>
.container {
  width: 384px;

  .title {
    .back-home {
      margin-bottom: 40px;
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--text-secondary);
        font-size: var(--font-size-sm);
        transition: color var(--transition-fast);
        &:hover {
          color: var(--color-primary);
        }
      }
    }
    .title-text {
      text-align: center;
      h2 {
        font-size: 36px;
        margin-bottom: 10px;
        color: var(--text-primary);
        font-weight: 700;
      }
      p {
        font-size: var(--font-size-lg);
        color: var(--text-secondary);
      }
    }
  }

  .form-container {
    margin-top: 30px;
    .btn {
      margin-top: 40px;
      width: 100%;
    }
    .footer {
      padding: 30px;
      text-align: center;
      color: var(--text-secondary);
      font-size: var(--font-size-sm);
    }
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/views/register.vue
git commit -m "refactor: add i18n and CSS variables to register page

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 17: 更新 home.vue（i18n + 样式变量化）

**Files:**
- Modify: `src/views/home.vue`

- [ ] **Step 1: 更新 home.vue**

```html
<template>
  <div class="home-container">
    <div class="content">
      <div class="text">
        <h2 class="title">
          {{ $t("home.title") }}<br /><span class="highlight-text">{{ $t("home.highlight") }}</span>
        </h2>
        <p class="description">
          {{ $t("home.description") }}
        </p>
        <div class="hero-actions">
          <el-button size="large" type="primary">{{ $t("home.startChat") }}</el-button>
          <el-button size="large" class="btn-outline">{{ $t("home.recordMood") }}</el-button>
        </div>
      </div>
      <div class="robot">
        <el-image :src="iconUrl" width="150px" height="150px" alt="logo" />
      </div>
    </div>
  </div>
</template>

<script setup>
const iconUrl = new URL("@/assets/images/robot-fill.png", import.meta.url).href;
</script>

<style lang="scss" scoped>
.home-container {
  background: linear-gradient(
      135deg,
      var(--color-primary) 0%,
      var(--color-primary-dark) 100%
    );
  color: white;
  padding: 5rem 0;
  min-height: calc(100vh - 285px);
  display: flex;
  align-items: center;
  justify-content: center;

  .content {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 30px;

    .text {
      width: 500px;

      .title {
        font-size: 45px;
        font-weight: 700;
        line-height: 1.3;
        margin-bottom: 15px;
        color: #fff;

        .highlight-text {
          color: #ffd700;
        }
      }

      .description {
        font-size: var(--font-size-lg);
        opacity: 0.9;
        line-height: 1.6;
      }

      .hero-actions {
        margin-top: 30px;
        display: flex;
        gap: var(--spacing-md);

        .btn-outline {
          border-color: rgba(255, 255, 255, 0.6);
          color: #fff;
          background: transparent;

          &:hover {
            border-color: #fff;
            background: rgba(255, 255, 255, 0.1);
          }
        }
      }
    }

    .robot {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 260px;
      height: 260px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.2);
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(255, 255, 255, 0.05) 100%
      );
      box-shadow:
        0 15px 35px rgba(0, 0, 0, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/views/home.vue
git commit -m "refactor: add i18n and CSS variables to home page

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 18: 更新前端页面 consultation.vue、emotionDiary.vue、frontendKnowledge.vue（页面标题 i18n）

**Files:**
- Modify: `src/views/consultation.vue`
- Modify: `src/views/emotionDiary.vue`
- Modify: `src/views/frontendKnowledge.vue`

这三个页面结构相似：顶部有标题 banner + 硬编码色值。只替换模板中的硬编码中文和样式硬编码色值，不动 `<script>` 业务逻辑。

- [ ] **Step 1: 更新 consultation.vue 的模板和样式**

找到硬编码的中文文本，在模板中使用 `$t()` 替换：
- `"AI 助手"` → 保留（通用术语/名称，不需翻译）
- `"在线服务中"` → 保留（状态术语，不需翻译）
- `"情绪花园"` → 保留
- `"今天感觉"` / `"需要关注"` / `"很不错"` → 保留（情绪分析动态文案）

由于 consultation.vue 是一个大文件（SSE 流式对话核心），核心逻辑不能动。只修改 `<style>` 中的硬编码色值为 CSS 变量。

`★ Insight ─────────────────────────────────────`
consultation.vue 和 emotionDiary.vue 各含 400+ 行业务逻辑代码（SSE 流式对话、会话管理、情绪评分等）。这些文件的改动遵循"只换模板文案和样式色值，不碰 `<script>`"原则，降低回归风险。
`─────────────────────────────────────────────────`

修改 consultation.vue 的 `<style>` 部分，将硬编码颜色（如 `#fff`、`#f5f5f5`、`#333` 等）替换为对应 CSS 变量。具体替换：
- `background-color: #f5f5f5` → `background-color: var(--bg-page)`
- `background-color: #fff` → `background-color: var(--bg-card)`
- `color: #333` → `color: var(--text-primary)`
- `border: 1px solid #e5e7eb` → `border: 1px solid var(--border-color)`
- `color: #666` / `color: #6b7280` → `color: var(--text-secondary)`

- [ ] **Step 2: 更新 emotionDiary.vue 的模板和样式**

修改内容：
- `<h1>情绪日志</h1>` → `<h1>{{ $t('nav.emotionDiary') }}</h1>`
- 原 `<P>您今天的整体情绪状态如何?(1-10分)</P>` → `<p>{{ $t('home.recordMood') }}</p>` (或者其他合适的 key，保守起见保留原文案直到有合适的 i18n key)

实际上，对于 emotionDiary 中独特的业务文案（如"您今天的整体情绪状态如何?"），如果 i18n 文件还没有对应的 key，可以先用硬编码中文，后续渐进覆盖。本轮优先替换 `<style>` 中的硬编码色值。

- [ ] **Step 3: 更新 frontendKnowledge.vue 的模板和样式**

修改内容：
- `<h1>知识文章</h1>` → `<h1>{{ $t('nav.knowledge') }}</h1>`
- `"📖 推荐阅读"` → 保留（标题语义足够清晰）
- 样式中的硬编码色值替换为 CSS 变量

- [ ] **Step 4: Commit**

```bash
git add src/views/consultation.vue src/views/emotionDiary.vue src/views/frontendKnowledge.vue
git commit -m "refactor: i18n page titles and CSS variable migration for frontend views

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 19: 更新后台页面 knowledge.vue、consultations.vue、emotional.vue、dashboard.vue（表格列头 i18n + 样式变量化）

**Files:**
- Modify: `src/views/knowledge.vue`
- Modify: `src/views/consultations.vue`
- Modify: `src/views/emotional.vue`
- Modify: `src/views/dashboard.vue`

这四个后台页面，只替换模板中的硬编码中文（表格列头 label、按钮文案、页面标题等）和样式中的硬编码色值。

`★ Insight ─────────────────────────────────────`
后台页面的表格列头 label（如 `"文章标题"`、`"操作"`）是 Element Plus 的 `<el-table-column label="xxx">`，label 是静态 prop 而非动态绑定。要使用 i18n，需要改成 `:label="$t('backend.xxx')"`（动态绑定 `:label`），或者保留硬编码中文（等后续轮次覆盖）。保守起见：页面标题用 `$t()`，表格列头保持原样，列头国际化在后续轮次完成。
`─────────────────────────────────────────────────`

- [ ] **Step 1: 更新 knowledge.vue**

修改内容：
- `<PageHead title="知识文章">` → 保留（PageHead 内部使用 title prop 渲染，不动 PageHead 组件）
- 样式中的硬编码色值替换为 CSS 变量
- `<el-button @click="handleEdit({})" type="primary">新增</el-button>` → `<el-button @click="handleEdit({})" type="primary">{{ $t('common.add') }}</el-button>`
- `<el-button type="primary">编辑</el-button>` → 去除（该按钮无功能）或保留

- [ ] **Step 2: 更新 consultations.vue**

修改内容：
- `<PageHead title="咨询记录" />` → 保留
- 表格列头 label 硬编码中文 → 保留（后续轮次覆盖）
- `<el-button type="primary" text @click="viewSessionDetail(scope.row)">详情</el-button>` → `{{ $t('common.detail') }}`
- 样式硬编码色值 → CSS 变量

- [ ] **Step 3: 更新 emotional.vue**

修改内容：
- 表格列头的硬编码中文 → 保留
- 样式硬编码色值 → CSS 变量

- [ ] **Step 4: 更新 dashboard.vue**

修改内容：
- 统计卡片的标题硬编码中文 → `$t('backend.xxx')`
  - `"总用户数"` → `{{ $t('backend.totalUsers') }}`
  - `"活跃用户："` → `{{ $t('backend.activeUsers') }}: `
- 样式中的硬编码色值 → CSS 变量

- [ ] **Step 5: Commit**

```bash
git add src/views/knowledge.vue src/views/consultations.vue src/views/emotional.vue src/views/dashboard.vue
git commit -m "refactor: i18n and CSS variable migration for backend admin views

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 20: 构建验证

**Files:** 无

- [ ] **Step 1: 运行构建**

```bash
cd "C:\Users\LENOVO\Desktop\HeartHelp" && npm run build
```

Expected: 构建成功，无编译错误。可能会有 SCSS 废弃警告（`@import` → `@use`），可以忽略。

- [ ] **Step 2: 检查构建输出**

构建成功后检查是否有：
- 任何红色 `ERROR` 字样
- `Cannot find module` 错误
- CSS 相关的编译错误

- [ ] **Step 3: 如果构建失败，逐项修复**

常见可能的问题：
1. `vue-i18n` 版本不兼容 → 检查是否装了 `^10.x`
2. `element-plus/dist/locale/zh-cn.mjs` 路径不存在 → 检查 EP 版本（2.14 已支持）
3. SCSS 找不到 `var(--xxx)` → CSS 变量只能在运行时解析，SCSS 编译期不会处理 `var()`，这是正常的
4. 未使用的 import 警告 → 清理

- [ ] **Step 4: Commit（如果修复了问题）**

```bash
git add -A
git commit -m "fix: resolve build issues after enterprise upgrade

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 21: 编写项目技术文档

**Files:**
- Create: `docs/project-doc.md`

- [ ] **Step 1: 编写文档**

文档内容包括：技术栈逐项详解、目录结构分层设计、核心功能实现原理、项目亮点与面试考点。

完整文档内容见"输出物"章节。

- [ ] **Step 2: Commit**

```bash
git add docs/project-doc.md
git commit -m "docs: add comprehensive project documentation

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

### Task 22: 撰写简历项目描述

**Files:** 无（输出到对话中，用户自行粘贴）

- [ ] **Step 1: 输出简历描述到对话**

见"输出物"章节。

---

## 执行顺序与依赖

```
Task 1 (依赖安装)
  └─→ Task 2,3,4,5（并行 — 纯新建文件，无依赖）
        └─→ Task 6（依赖 Task 5 的 JSON 文件）
              └─→ Task 7（依赖 Task 2,3,4,6 全部就绪）
                    └─→ Task 8,9（依赖 Task 7）
                          └─→ Task 10,11,12,13,14（并行 — 各自独立）
                                └─→ Task 15,16,17（并行 — 各自独立）
                                      └─→ Task 18,19（并行）
                                            └─→ Task 20（构建验证）
                                                  └─→ Task 21,22
```

**可并行执行的任务组：**
- 组 A：Task 2, 3, 4, 5（4 个新文件，互相独立）
- 组 B：Task 10, 11, 12, 13, 14（5 个布局组件改造，互不依赖）
- 组 C：Task 15, 16, 17（3 个前端页面改造，互不依赖）
- 组 D：Task 18, 19（前后台页面批量改造，互不依赖）
- 组 E：Task 21, 22（文档 + 简历，互不依赖）
