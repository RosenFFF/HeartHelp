<template>
  <div class="knowledge-container">
    <!-- 顶部 banner -->
    <div class="header-section">
      <div class="header-content">
        <el-image :src="iconUrl" style="width: 60px; height: 60px" />
        <h1>{{ $t('nav.knowledge') }}</h1>
      </div>
    </div>

    <!-- 主体：左右双栏 -->
    <div class="content">
      <!-- 左侧：推荐阅读 -->
      <aside class="recommend-section">
        <div class="section-title">📖 推荐阅读</div>
        <div class="recommend-list" v-if="recommendList.length > 0">
          <div
            class="recommend-item"
            v-for="item in recommendList"
            :key="item.id"
            @click="goToArticle(item.id)"
          >
            <h4>{{ item.title }}</h4>
            <p class="read-count">
              <el-icon><Histogram /></el-icon>
              阅读量 {{ item.readCount }}
            </p>
          </div>
        </div>
        <div v-else class="recommend-empty">
          <p>暂无推荐文章</p>
        </div>
      </aside>

      <!-- 右侧：文章列表 + 分页 -->
      <main class="article-section">
        <div v-if="articleList.length > 0" class="article-list">
          <div
            v-for="item in articleList"
            :key="item.id"
            class="article-item"
            @click="goToArticle(item.id)"
          >
            <el-image
              :src="getImage(item.coverImage)"
              style="width: 240px; height: 150px; flex-shrink: 0"
              fit="cover"
            />
            <div class="info">
              <div class="title">
                <h3>{{ item.title }}</h3>
                <el-tag plain type="primary" size="small">{{
                  item.categoryName
                }}</el-tag>
              </div>
              <div class="meta-row">
                <div class="flex-box">
                  <el-icon><Avatar /></el-icon>
                  <span>{{ item.authorName }}</span>
                </div>
                <div class="flex-box">
                  <el-icon><List /></el-icon>
                  <span>{{ dayjs(item.updatedAt).format("YYYY-MM-DD") }}</span>
                </div>
              </div>
              <div class="meta-row">
                <div class="flex-box">
                  <el-icon><Platform /></el-icon>
                  <span>阅读量 {{ item.readCount }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              background
              :page-size="pagination.size"
              layout="prev, pager, next"
              :total="pagination.total"
              :current-page="pagination.currentPage"
              @current-change="handlePageChange"
            />
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <el-empty description="暂无文章" :image-size="120" />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import dayjs from "dayjs";
import { getKnowledgeList } from "@/api/frontend";
import { Avatar, Histogram, Platform, List } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";

const router = useRouter();
const iconUrl = new URL("@/assets/images/book.png", import.meta.url).href;

// ==================== 推荐阅读（左侧） ====================
const recommendList = ref([]);

const fetchRecommendList = async () => {
  try {
    const { records } = await getKnowledgeList({
      sortField: "readCount",
      sortDirection: "desc",
      currentPage: 1,
      size: 5,
    });
    recommendList.value = records || [];
  } catch {
    recommendList.value = [];
  }
};

// ==================== 文章列表（右侧） ====================
const pagination = reactive({ currentPage: 1, size: 10, total: 0 });
const articleList = ref([]);

const fetchArticleList = async () => {
  try {
    const params = {
      sortField: "publishedAt",
      sortDirection: "desc",
      currentPage: pagination.currentPage,
      size: pagination.size,
    };
    const { records, total } = await getKnowledgeList(params);
    articleList.value = records || [];
    pagination.total = total || 0;
  } catch {
    articleList.value = [];
    pagination.total = 0;
  }
};

const handlePageChange = (page) => {
  pagination.currentPage = page;
  fetchArticleList();
};
const goToArticle = (id) => {
  router.push({
    name: "knowledge-detail",
    params: {
      id,
    },
  });
};

// ==================== 工具函数 ====================
const getImage = (url) => {
  return url
    ? "http://159.75.169.224:1235" + url
    : "https://file.itndedu.com/psychology_ai.png";
};

// ==================== 初始化 ====================
onMounted(() => {
  fetchRecommendList();
  fetchArticleList();
});
</script>

<style lang="scss" scoped>
.knowledge-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

  // ---------- 顶部 Banner ----------
  .header-section {
    background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
    color: var(--bg-card);
    padding: 48px;
    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
      h1 {
        margin: 0;
        font-size: 28px;
      }
    }
  }

  // ---------- 主体双栏 ----------
  .content {
    display: flex;
    gap: 24px;
    max-width: 1200px;
    margin: 0 auto;
    padding: 24px 20px;
    align-items: flex-start;
  }

  // ---------- 左侧：推荐阅读 ----------
  .recommend-section {
    flex: 0 0 280px;
    background: var(--bg-card);
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
    padding: 20px;
    position: sticky;
    top: 24px;

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 16px;
    }

    .recommend-list {
      display: flex;
      flex-direction: column;
      gap: 14px;

      .recommend-item {
        border-left: 4px solid #f59e0b;
        padding-left: 12px;
        cursor: pointer;
        transition: border-color 0.2s;

        &:hover {
          border-left-color: #8b5cf6;
        }

        h4 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #303133;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .read-count {
          margin: 0;
          font-size: 12px;
          color: #909399;
          display: flex;
          align-items: center;
          gap: 6px;
        }
      }
    }

    .recommend-empty {
      text-align: center;
      color: #909399;
      font-size: 13px;
      padding: 40px 0;
    }
  }

  // ---------- 右侧：文章列表 ----------
  .article-section {
    flex: 1;
    min-width: 0;
  }

  .article-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .article-item {
    display: flex;
    background: var(--bg-card);
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
    padding: 16px;
    gap: 20px;
    transition: box-shadow 0.2s;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;

      .title {
        display: flex;
        align-items: center;
        gap: 10px;
        h3 {
          margin: 0;
          font-size: 16px;
          color: #303133;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }

      .meta-row {
        display: flex;
        gap: 24px;
      }
    }
  }

  // ---------- 通用 ----------
  .flex-box {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #606266;
    span {
      margin: 0;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    padding: 16px 0 30px;
  }

  .empty-state {
    padding: 80px 0;
  }
}
</style>
