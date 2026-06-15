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
