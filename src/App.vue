<template>
  <el-config-provider :locale="elLocale">
    <router-view></router-view>
  </el-config-provider>
</template>

<script setup>
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { getElLocale } from "@/locales";

const { locale } = useI18n();
const elLocale = ref(getElLocale());

// 语言切换时同步更新 Element Plus locale
watch(locale, () => {
  elLocale.value = getElLocale();
});
</script>
