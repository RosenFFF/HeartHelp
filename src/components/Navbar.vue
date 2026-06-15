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
