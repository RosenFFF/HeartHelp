<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="never">
          <div class="card-content">
            <div class="avatar users">
              <el-image
                style="width: 40px; height: 40px"
                :src="iconUrl1"
              ></el-image>
            </div>
            <div class="info">
              <p class="title">{{ $t('backend.totalUsers') }}</p>
              <p class="number">{{ aiData.systemOverview.totalUsers }}</p>
              <p class="subtitle-title">
                {{ $t('backend.activeUsers') }}: {{ aiData.systemOverview.activeUsers }}
              </p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="card-content">
            <div class="avatar like">
              <el-image
                style="width: 40px; height: 40px"
                :src="iconUrl2"
              ></el-image>
            </div>
            <div class="info">
              <p class="title">{{ $t('backend.totalDiaries') }}</p>
              <p class="number">{{ aiData.systemOverview.totalDiaries }}</p>
              <p class="subtitle-title">
                {{ $t('backend.todayNewDiaries') }}: {{ aiData.systemOverview.todayNewDiaries }}
              </p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="card-content">
            <div class="avatar comments">
              <el-image
                style="width: 40px; height: 40px"
                :src="iconUrl3"
              ></el-image>
            </div>
            <div class="info">
              <p class="title">{{ $t('backend.totalSessions') }}</p>
              <p class="number">{{ aiData.systemOverview.totalSessions }}</p>
              <p class="subtitle-title">
                {{ $t('backend.todayNewSessions') }}: {{ aiData.systemOverview.activeUsers }}
              </p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never">
          <div class="card-content">
            <div class="avatar smile">
              <el-image
                style="width: 40px; height: 40px"
                :src="iconUrl4"
              ></el-image>
            </div>
            <div class="info">
              <p class="title">{{ $t('backend.avgMoodScore') }}</p>
              <p class="number">{{ aiData.systemOverview.avgMoodScore }}</p>
              <p class="subtitle-title">{{ $t('backend.healthyMoodIndex') }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row style="margin-top: 20px" :gutter="20">
      <el-col :span="12">
        <el-card shadow="never" style="width: 100%">
          <template #header>
            <div class="card-header">{{ $t('backend.emotionTrend') }}</div>
          </template>
          <div class="chart-content">
            <div ref="emotionChartRef" style="width: 100%; height: 300px"></div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" style="width: 100%">
          <template #header>
            <div class="card-header">{{ $t('backend.consultationStats') }}</div>
          </template>
          <div class="chart-content">
            <div v-if="aiData.consultationStats" class="consultation-stats">
              <div class="stat-item">
                <div class="stat-label">{{ $t('backend.totalSessions') }}</div>
                <div class="stat-value">
                  {{ aiData.consultationStats.totalSessions }}
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-label">{{ $t('backend.avgDuration') }}</div>
                <div class="stat-value">
                  {{ aiData.consultationStats.avgDurationMinutes }}
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-label">{{ $t('backend.activeUsers') }}</div>
                <div class="stat-value">
                  {{ aiData.systemOverview.activeUsers }}
                </div>
              </div>
            </div>
            <div
              ref="consultationChartRef"
              style="width: 100%; height: 260px"
            ></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row style="margin-top: 20px">
      <el-card style="width: 100%">
        <template #header>
          <div class="card-header">{{ $t('backend.userActivity') }}</div>
        </template>
        <div class="chart-content">
          <div
            ref="userActivityChartRef"
            style="width: 100%; height: 300px"
          ></div>
        </div>
      </el-card>
    </el-row>
  </div>
</template>
<script setup>
import { ref, onMounted } from "vue";
import { getAnalyticsOverview } from "@/api/admin";
import * as echarts from "echarts";

//统计图片引入
const iconUrl1 = new URL("@/assets/images/users.png", import.meta.url).href;
const iconUrl2 = new URL("@/assets/images/like.png", import.meta.url).href;
const iconUrl3 = new URL("@/assets/images/comments.png", import.meta.url).href;
const iconUrl4 = new URL("@/assets/images/smile.png", import.meta.url).href;

const aiData = ref({
  systemOverview: {
    totalUsers: 0,
    activeUsers: 0,
    totalDiaries: 0,
    todayNewDiaries: 0,
    totalSessions: 0,
    avgMoodScore: 0,
  },
});

//情绪分析图表
let emotionChart = null;
const emotionChartRef = ref(null);
const initEmotionChart = () => {
  if (!emotionChartRef.value) return;
  const trendData = aiData.value.emotionTrend;
  if (!trendData || !trendData.length) return;

  if (emotionChart) {
    emotionChart.dispose();
  }
  emotionChart = echarts.init(emotionChartRef.value);
  const option = {
    title: {
      text: "情绪分析",
      textStyle: {
        color: "#2d3436",
        fontSize: 16,
        fontWeight: 600,
      },
      left: "center",
      top: "10px",
    },
    tooltip: {
      trigger: "axis",
      borderColor: "#fab1a0",
      borderWidth: 1,
      textStyle: {
        color: "#2d3436",
      },
    },
    legend: {
      data: ["平均情绪评分", "记录数量"],
      top: 40,
    },
    grid: {
      left: "3%",
      right: "5%",
      bottom: "3%",
      top: 80,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: trendData.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: "#2d3436",
        },
      },
    },
    yAxis: [
      {
        type: "value",
        name: "情绪评分",
        position: "left",
        axisLine: {
          lineStyle: {
            color: "#2d3436",
          },
        },
      },
      {
        type: "value",
        name: "记录数量",
        position: "right",
        axisLine: {
          lineStyle: {
            color: "#2d3436",
          },
        },
      },
    ],
    series: [
      {
        name: "平均情绪评分",
        type: "line",
        yAxisIndex: 0,
        data: trendData.map((item) => item.avgMoodScore),
        smooth: true,
        itemStyle: {
          color: "#fab1a0",
        },
        lineStyle: {
          width: 3,
          color: "#fab1a0",
        },
      },
      {
        name: "记录数量",
        type: "line",
        yAxisIndex: 1,
        data: trendData.map((item) => item.recordCount),
        smooth: true,
        itemStyle: {
          color: "#eeb5a3",
        },
        lineStyle: {
          width: 3,
          color: "#eeb5a3",
        },
      },
    ],
  };
  emotionChart.setOption(option);
};
//咨询会话图表
let consultationChart = null;
const consultationChartRef = ref(null);
const initConsultationChart = () => {
  if (!consultationChartRef.value) return;
  const stats = aiData.value.consultationStats;
  if (!stats) return;
  const dailyTrend = stats.dailyTrend;
  if (!dailyTrend || !dailyTrend.length) return;
  if (consultationChart) {
    consultationChart.dispose();
  }
  consultationChart = echarts.init(consultationChartRef.value);
  const option = {
    title: {
      text: "咨询活动统计",
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: "#2d3436",
      },
      left: "center",
      top: 10,
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderColor: "#fab1a0",
      borderWidth: 1,
      textStyle: {
        color: "#2d3436",
      },
    },
    legend: {
      data: ["会话数量", "参与用户数"],
      top: 40,
      textStyle: {
        color: "#636e72",
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: 80,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: dailyTrend.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.3)",
        },
      },
      axisLabel: {
        color: "#636e72",
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#636e72",
      },
      axisLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.3)",
        },
      },
      splitLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.1)",
        },
      },
    },
    series: [
      {
        name: "会话数量",
        type: "bar",
        data: dailyTrend.map((item) => item.sessionCount),
        itemStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#74b9ff" },
              { offset: 1, color: "#0984e3" },
            ],
          },
        },
        barWidth: "40%",
      },
      {
        name: "参与用户数",
        type: "bar",
        data: dailyTrend.map((item) => item.userCount),
        itemStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#fdcb6e" },
              { offset: 1, color: "#f39c12" },
            ],
          },
        },
        barWidth: "40%",
      },
    ],
  };
  consultationChart.setOption(option);
};
//用户活跃度分析图表
let userActivityChart = null;
const userActivityChartRef = ref(null);
const initUserActivityChart = () => {
  if (!userActivityChartRef.value) return;
  const trendData = aiData.value.userActivity;
  if (!trendData || !trendData.length) return;
  if (userActivityChart) {
    userActivityChart.dispose();
  }
  userActivityChart = echarts.init(userActivityChartRef.value);
  const option = {
    title: {
      text: "用户活跃度趋势",
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: "#2d3436",
      },
      left: "center",
      top: 10,
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderColor: "#fab1a0",
      borderWidth: 1,
      textStyle: {
        color: "#2d3436",
      },
    },
    legend: {
      data: ["活跃用户", "新增用户", "日记用户", "咨询用户"],
      top: 40,
      textStyle: {
        color: "#636e72",
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: 80,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: trendData.map((item) => item.date),
      axisLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.3)",
        },
      },
      axisLabel: {
        color: "#636e72",
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#636e72",
      },
      axisLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.3)",
        },
      },
      splitLine: {
        lineStyle: {
          color: "rgba(244, 162, 97, 0.1)",
        },
      },
    },
    series: [
      {
        name: "活跃用户",
        type: "line",
        data: trendData.map((item) => item.activeUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#a29bfe",
        },
        itemStyle: {
          color: "#a29bfe",
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(162, 155, 254, 0.4)" },
              { offset: 1, color: "rgba(162, 155, 254, 0.1)" },
            ],
          },
        },
      },
      {
        name: "新增用户",
        type: "line",
        data: trendData.map((item) => item.newUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#fdcb6e",
        },
        itemStyle: {
          color: "#fdcb6e",
        },
      },
      {
        name: "日记用户",
        type: "line",
        data: trendData.map((item) => item.diaryUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#00b894",
        },
        itemStyle: {
          color: "#00b894",
        },
      },
      {
        name: "咨询用户",
        type: "line",
        data: trendData.map((item) => item.consultationUsers),
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#fab1a0",
        },
        itemStyle: {
          color: "#fab1a0",
        },
      },
    ],
  };
  userActivityChart.setOption(option);
};

//窗口大小变化时自适应
window.addEventListener("resize", () => {
  emotionChart?.resize();
  consultationChart?.resize();
  userActivityChart?.resize();
});
onMounted(() => {
  getAnalyticsOverview()
    .then((res) => {
      console.log(res);
      aiData.value = res;
      initEmotionChart();
      initConsultationChart();
      initUserActivityChart();
    })
    .catch(() => {
      // 静默处理，保持默认值显示
    });
});
</script>
<style lang="scss" scoped>
.dashboard-container {
  .card-content {
    display: flex;
    align-items: center;
    .avatar {
      margin-right: 12px;
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      &.users {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      &.like {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }
      &.comments {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }
      &.smile {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }
    .info {
      .title {
        font-size: 14px;
        color: #7f8c8d;
        margin-bottom: 4px;
      }
      .value {
        font-size: 24px;
        font-weight: 700;
        color: #2c3e50;
        margin-bottom: 4px;
      }
      .subtitle-title {
        font-size: 12px;
        color: #95a5a6;
      }
    }
  }
  .chart-content {
    padding: 20px;
    height: 300px;
    position: relative;

    canvas {
      width: 100% !important;
      height: 100% !important;
    }

    .consultation-stats {
      display: flex;
      justify-content: space-around;
      margin-bottom: 20px;

      .stat-item {
        text-align: center;

        .stat-label {
          font-size: 12px;
          color: #7f8c8d;
          margin-bottom: 4px;
        }

        .stat-value {
          font-size: 18px;
          font-weight: 600;
          color: #2c3e50;
        }
      }
    }
  }
}
</style>
