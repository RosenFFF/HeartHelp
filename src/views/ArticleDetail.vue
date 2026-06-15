<template>
  <div class="detail-container">
    <!-- 顶部 Banner -->
    <div class="header-section">
      <div class="header-content">
        <el-button class="back-btn" @click="goBack" text>
          <el-icon><ArrowLeft /></el-icon>
          返回知识库
        </el-button>
        <h1>{{ article.title || '文章详情' }}</h1>
      </div>
    </div>

    <!-- 加载中 -->
    <div class="content" v-if="loading">
      <div class="article-card">
        <el-skeleton :rows="3" animated />
        <el-skeleton :rows="8" animated style="margin-top: 30px" />
      </div>
    </div>

    <!-- 加载失败 -->
    <div class="content" v-else-if="loadError">
      <div class="article-card error-card">
        <el-result icon="error" title="加载失败" sub-title="文章数据加载失败，请稍后重试">
          <template #extra>
            <el-button type="primary" @click="fetchDetail">重新加载</el-button>
            <el-button @click="goBack">返回列表</el-button>
          </template>
        </el-result>
      </div>
    </div>

    <!-- 文章内容 -->
    <div class="content" v-else-if="article.id">
      <div class="article-card main-card">
        <!-- 封面图 -->
        <div class="cover-wrapper" v-if="article.coverImage">
          <img :src="getImage(article.coverImage)" alt="封面图" class="cover-image" />
        </div>

        <!-- 标题区 -->
        <div class="title-section">
          <h2 class="article-title">{{ article.title }}</h2>
          <div class="article-meta">
            <div class="meta-left">
              <div class="meta-item">
                <el-icon><Avatar /></el-icon>
                <span>{{ article.authorName || '未知作者' }}</span>
              </div>
              <el-divider direction="vertical" />
              <div class="meta-item">
                <el-icon><List /></el-icon>
                <span>{{ dayjs(article.updatedAt || article.publishedAt).format('YYYY-MM-DD HH:mm') }}</span>
              </div>
              <el-divider direction="vertical" />
              <el-tag size="small" type="primary" plain>{{ article.categoryName || '未分类' }}</el-tag>
            </div>
            <div class="meta-right">
              <div class="meta-item">
                <el-icon><Platform /></el-icon>
                <span>{{ article.readCount || 0 }} 次阅读</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 摘要 -->
        <div class="summary-block" v-if="article.summary">
          <blockquote>{{ article.summary }}</blockquote>
        </div>

        <!-- 正文 -->
        <div class="article-body" v-html="article.content"></div>

        <!-- 标签 -->
        <div class="tags-section" v-if="displayTags.length > 0">
          <el-tag
            v-for="tag in displayTags"
            :key="tag"
            class="article-tag"
            size="small"
          >
            #{{ tag }}
          </el-tag>
        </div>
      </div>

      <!-- 底部操作 -->
      <div class="bottom-actions">
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回知识库
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import dayjs from "dayjs";
import { getArticleDetail } from "@/api/frontend";
import { ArrowLeft, Avatar, List, Platform } from "@element-plus/icons-vue";

const route = useRoute();
const router = useRouter();

// ==================== 数据状态 ====================
const article = ref({});
const loading = ref(true);
const loadError = ref(false);

// 解析标签
const displayTags = computed(() => {
  if (!article.value.tags) return [];
  if (Array.isArray(article.value.tags)) return article.value.tags;
  if (typeof article.value.tags === 'string') {
    return article.value.tags.split(',').map(t => t.trim()).filter(Boolean);
  }
  return [];
});

// ==================== 获取数据 ====================
const fetchDetail = async () => {
  const id = route.params.id;
  if (!id) {
    loadError.value = true;
    loading.value = false;
    return;
  }

  loading.value = true;
  loadError.value = false;
  try {
    const data = await getArticleDetail(id);
    article.value = data || {};
  } catch {
    loadError.value = true;
    article.value = {};
  } finally {
    loading.value = false;
  }
};

// ==================== 工具函数 ====================
const getImage = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return 'http://159.75.169.224:1235' + url;
};

const goBack = () => {
  router.push('/Knowledge');
};

// ==================== 初始化 ====================
onMounted(() => {
  fetchDetail();
});

// 监听路由参数变化（同一组件内跳转时 re-fetch）
watch(() => route.params.id, () => {
  if (route.params.id) fetchDetail();
});
</script>

<style lang="scss" scoped>
.detail-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

  // ========== Banner ==========
  .header-section {
    background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
    color: white;
    padding: 36px 48px;

    .header-content {
      max-width: 900px;
      margin: 0 auto;

      h1 {
        margin: 12px 0 0 0;
        font-size: 26px;
        font-weight: 600;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .back-btn {
      color: rgba(255, 255, 255, 0.85);
      font-size: 14px;
      padding: 0;

      &:hover {
        color: #fff;
      }
    }
  }

  // ========== 内容区 ==========
  .content {
    max-width: 900px;
    margin: 0 auto;
    padding: 24px 20px 60px;
  }

  .article-card {
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    padding: 32px;
  }

  .error-card {
    text-align: center;
    padding: 48px;
  }

  // ========== 封面图 ==========
  .cover-wrapper {
    margin: -32px -32px 24px -32px;
    border-radius: 12px 12px 0 0;
    overflow: hidden;
    max-height: 400px;

    .cover-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  // ========== 标题区 ==========
  .title-section {
    margin-bottom: 20px;

    .article-title {
      margin: 0 0 16px 0;
      font-size: 24px;
      font-weight: 700;
      color: #1a1a2e;
      line-height: 1.4;
    }

    .article-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 13px;
      color: #909399;

      .meta-left,
      .meta-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .el-divider--vertical {
        height: 14px;
        margin: 0 4px;
      }
    }
  }

  // ========== 摘要 ==========
  .summary-block {
    margin-bottom: 24px;

    blockquote {
      margin: 0;
      padding: 12px 16px;
      background: linear-gradient(135deg, #fef5e7 0%, #fdf2f8 100%);
      border-left: 4px solid #f59e0b;
      border-radius: 0 8px 8px 0;
      color: #606266;
      font-size: 14px;
      line-height: 1.6;
      font-style: italic;
    }
  }

  // ========== 正文富文本 ==========
  .article-body {
    line-height: 1.8;
    color: #303133;
    font-size: 15px;

    // 富文本内容样式覆盖
    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4) {
      margin: 24px 0 12px 0;
      color: #1a1a2e;
    }

    :deep(h2) { font-size: 22px; }
    :deep(h3) { font-size: 18px; }
    :deep(h4) { font-size: 16px; }

    :deep(p) {
      margin: 0 0 12px 0;
    }

    :deep(ul), :deep(ol) {
      padding-left: 24px;
      margin-bottom: 12px;
    }

    :deep(li) {
      margin-bottom: 6px;
    }

    :deep(img) {
      max-width: 100%;
      border-radius: 8px;
      margin: 12px 0;
    }

    :deep(blockquote) {
      margin: 12px 0;
      padding: 12px 16px;
      background: #f8f9fa;
      border-left: 3px solid #8b5cf6;
      border-radius: 0 6px 6px 0;
    }

    :deep(pre) {
      background: #1e1e2e;
      color: #cdd6f4;
      padding: 16px;
      border-radius: 8px;
      overflow-x: auto;
      font-size: 13px;
      line-height: 1.6;
      margin: 12px 0;
    }

    :deep(code) {
      background: #f0f0f5;
      color: #e74c3c;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 13px;
    }

    :deep(pre code) {
      background: transparent;
      color: inherit;
      padding: 0;
    }

    :deep(table) {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
    }

    :deep(th), :deep(td) {
      border: 1px solid #ebeef5;
      padding: 8px 12px;
      text-align: left;
    }

    :deep(th) {
      background: #f5f7fa;
      font-weight: 600;
    }

    :deep(a) {
      color: #8b5cf6;
      text-decoration: none;
      &:hover { text-decoration: underline; }
    }
  }

  // ========== 标签 ==========
  .tags-section {
    margin-top: 32px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .article-tag {
      cursor: default;
    }
  }

  // ========== 底部 ==========
  .bottom-actions {
    margin-top: 24px;
    text-align: center;
  }
}
</style>
