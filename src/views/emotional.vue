<template>
  <div>
    <PageHead title="情绪日志" />
    <TableSearch :formItems="formItems" @search="handleSearch" />

    <!-- 数据表格 -->
    <el-table :data="tableData" style="width: 100%" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="用户" width="120">
        <template #default="scope">
          <div class="user-cell">
            <el-avatar :size="32">{{ scope.row.nickname?.charAt(0) || '?' }}</el-avatar>
            <span class="user-nickname">{{ scope.row.nickname || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="diaryDate" label="记录日期" width="120" />
      <el-table-column label="情绪评分" width="160">
        <template #default="scope">
          <el-rate :model-value="scope.row.moodScore" :max="10" disabled size="small" />
        </template>
      </el-table-column>
      <el-table-column label="生活指标" width="110">
        <template #default="scope">
          <div class="life-indicators-cell">
            <span>😴{{ scope.row.sleepQuality || '-' }}/5</span>
            <span>😰{{ scope.row.stressLevel || '-' }}/5</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="emotionalTriggers" label="触发因素" min-width="120" show-overflow-tooltip />
      <el-table-column prop="diaryContent" label="日记内容" min-width="180" show-overflow-tooltip />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <el-button @click="viewSessionDetail(scope.row)" text type="primary" size="small">
            详情
          </el-button>
          <el-button @click="handleDelete(scope.row)" text type="danger" size="small">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      style="margin-top: 25px"
      background
      layout="prev, pager, next"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.size"
      @current-change="
        (val) => {
          pagination.currentPage = val;
          handleSearch();
        }
      "
    />

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="情绪日志详情"
      width="860px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="detail-wrapper" v-if="currentDetail">
        <div class="detail-left">
          <div class="detail-section">
            <h4>👤 用户信息</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="用户名">{{ currentDetail.username || '-' }}</el-descriptions-item>
              <el-descriptions-item label="昵称">{{ currentDetail.nickname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="用户ID">{{ currentDetail.id }}</el-descriptions-item>
              <el-descriptions-item label="记录日期">{{ currentDetail.diaryDate || '-' }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="detail-section">
            <h4>💭 情绪状态</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="情绪评分">
                <el-rate :model-value="currentDetail.moodScore" :max="10" disabled size="small" />
              </el-descriptions-item>
              <el-descriptions-item label="主要情绪">
                <el-tag :type="getEmotionTagType(currentDetail.dominantEmotion)" size="small">
                  {{ currentDetail.dominantEmotion || '-' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="睡眠质量">{{ currentDetail.sleepQuality || '-' }}/5</el-descriptions-item>
              <el-descriptions-item label="压力水平">{{ currentDetail.stressLevel || '-' }}/5</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="detail-section">
            <h4>📝 日记内容</h4>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="触发因素">{{ currentDetail.emotionTriggers || '-' }}</el-descriptions-item>
              <el-descriptions-item label="日记内容">{{ currentDetail.diaryContent || '-' }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="detail-section">
            <h4>🕐 时间信息</h4>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="创建时间">{{ currentDetail.createdAt || '-' }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ currentDetail.updatedAt || '-' }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </div>

        <div class="detail-right">
          <div class="detail-section ai-panel">
            <h4>🤖 AI 情绪分析</h4>
            <template v-if="aiData && Object.keys(aiData).length > 0">
              <div class="ai-stats">
                <div class="ai-stat-item">
                  <span class="ai-stat-label">主要情绪</span>
                  <el-tag :type="getAiEmotionTagType(aiData.primaryEmotion)" size="small">
                    {{ aiData.primaryEmotion || '-' }}
                  </el-tag>
                </div>
                <div class="ai-stat-item">
                  <span class="ai-stat-label">情绪强度</span>
                  <el-progress :percentage="aiData.emotionScore || 0" :color="getEmotionScoreColor(aiData.emotionScore)" :stroke-width="8" style="flex: 1" />
                </div>
                <div class="ai-stat-item">
                  <span class="ai-stat-label">风险等级</span>
                  <el-tag :type="getRiskLevelTagType(aiData.riskLevel)" size="small">
                    {{ getRiskLevelText(aiData.riskLevel) }}
                  </el-tag>
                </div>
                <div class="ai-stat-item">
                  <span class="ai-stat-label">情绪性质</span>
                  <el-tag :type="aiData.isNegative ? 'danger' : 'success'" size="small">
                    {{ aiData.isNegative ? '负面情绪' : '正面情绪' }}
                  </el-tag>
                </div>
              </div>
              <div class="ai-text-block">
                <h5>📋 分析结果</h5>
                <p>{{ aiData.suggestion || '无' }}</p>
              </div>
              <div class="ai-text-block">
                <h5>⚠️ 风险描述</h5>
                <p>{{ aiData.riskDescription || '无' }}</p>
              </div>
              <div class="ai-text-block">
                <h5>💡 改进建议</h5>
                <ul v-if="Array.isArray(aiData.improvementSuggestions) && aiData.improvementSuggestions.length">
                  <li v-for="(item, idx) in aiData.improvementSuggestions" :key="idx">{{ item }}</li>
                </ul>
                <p v-else>暂无建议</p>
              </div>
            </template>
            <div v-else class="ai-empty">
              <el-empty description="暂无 AI 分析数据" :image-size="80" />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import PageHead from "@/components/PageHead.vue";
import TableSearch from "@/components/TableSearch.vue";
import { getEmotionalPage, deleteEmotional } from "@/api/admin";

const formItems = [
  { comp: "input", prop: "userId", label: "用户ID", placeholder: "请输入用户ID" },
  {
    comp: "select", prop: "moodScreRange", label: "情绪评分", placeholder: "请选择评分范围",
    options: [
      { label: "(低分) 1-3", value: "1-3" },
      { label: "(中分) 4-6", value: "4-6" },
      { label: "(高分) 7-10", value: "7-10" },
    ],
  },
];

const tableData = ref([]);
const loading = ref(false);
const pagination = reactive({ currentPage: 1, size: 10, total: 0 });

const handleSearch = async (formData = {}) => {
  loading.value = true;
  try {
    const params = { currentPage: pagination.currentPage, size: pagination.size, ...formData };
    const { records, total } = await getEmotionalPage(params);
    tableData.value = records || [];
    pagination.total = total || 0;
  } catch {
    tableData.value = [];
    pagination.total = 0;
  } finally {
    loading.value = false;
  }
};

const dialogVisible = ref(false);
const currentDetail = ref(null);
const aiData = ref(null);

const viewSessionDetail = (row) => {
  currentDetail.value = row;
  if (row.aiEmotionAnalysis) {
    try {
      aiData.value = typeof row.aiEmotionAnalysis === "string"
        ? JSON.parse(row.aiEmotionAnalysis)
        : row.aiEmotionAnalysis;
    } catch (e) {
      console.error("解析 AI 分析数据失败:", e);
      aiData.value = null;
    }
  } else {
    aiData.value = null;
  }
  dialogVisible.value = true;
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确定要删除该条情绪日志吗？", "提示", {
      confirmButtonText: "确定", cancelButtonText: "取消", type: "warning",
    });
    await deleteEmotional(row.id);
    ElMessage.success("删除成功");
    handleSearch();
  } catch { /* 用户取消 */ }
};

const getEmotionTagType = (emotion) => {
  const m = { 快乐: "success", 平静: "info", 兴奋: "warning", 愤怒: "danger", 悲伤: "info", 焦虑: "warning" };
  return m[emotion] || "info";
};
const getAiEmotionTagType = (emotion) => {
  const m = { 快乐: "success", 平静: "success", 兴奋: "warning", 满足: "success", 愤怒: "danger", 悲伤: "info", 焦虑: "warning", 恐惧: "danger", 沮丧: "info", 压力: "warning" };
  return m[emotion] || "info";
};
const getEmotionScoreColor = (score) => {
  if (score >= 80) return "#f56c6c";
  if (score >= 60) return "#e6a23c";
  if (score >= 40) return "#909399";
  return "#67c23a";
};
const getRiskLevelTagType = (rl) => ({ 0: "success", 1: "info", 2: "warning", 3: "danger" }[rl] || "info");
const getRiskLevelText = (rl) => ({ 0: "正常", 1: "关注", 2: "预警", 3: "危机" }[rl] || "未知");

onMounted(() => { handleSearch(); });
</script>

<style lang="scss" scoped>
.user-cell { display: flex; align-items: center; gap: 8px; .user-nickname { font-size: 13px; color: #303133; } }
.life-indicators-cell { display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: #606266; }

.detail-wrapper { display: flex; gap: 24px; max-height: 65vh; overflow-y: auto; }
.detail-left { flex: 0 0 56%; min-width: 0; }
.detail-right { flex: 1; min-width: 0; }
.detail-section { margin-bottom: 20px;
  h4 { margin: 0 0 12px 0; color: #303133; font-size: 15px; font-weight: 600; }
}

.ai-panel { background: linear-gradient(135deg, #f8faff 0%, #f0f4ff 100%); border: 1px solid #e8ecf4; border-radius: 8px; padding: 16px; position: sticky; top: 0; }
.ai-stats { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px;
  .ai-stat-item { display: flex; align-items: center; gap: 10px;
    .ai-stat-label { flex: 0 0 64px; font-size: 13px; color: #606266; text-align: right; }
  }
}
.ai-text-block { margin-top: 14px; padding: 10px; background: var(--bg-card); border-radius: 6px; border: 1px solid #ebeef5;
  h5 { margin: 0 0 6px 0; font-size: 13px; color: #606266; }
  p { margin: 0; font-size: 13px; color: #303133; line-height: 1.6; }
  ul { margin: 0; padding-left: 20px; li { font-size: 13px; color: #303133; line-height: 1.6; margin-bottom: 4px; } }
}
.ai-empty { padding: 20px 0; }
</style>
