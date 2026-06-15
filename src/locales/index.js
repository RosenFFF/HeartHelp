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
  legacy: false,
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
  await loadElLocales();
}

// 预加载 EP locale（在 app mount 时调用）
export function preloadElLocale() {
  return loadElLocales();
}

export { i18n };
