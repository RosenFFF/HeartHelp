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
