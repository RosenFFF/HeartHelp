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
