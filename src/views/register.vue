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
