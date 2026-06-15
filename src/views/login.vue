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
