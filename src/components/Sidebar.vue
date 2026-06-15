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
