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
