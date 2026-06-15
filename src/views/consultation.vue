<template>
  <div class="consultation-container">
    <div class="sidebar">
      <div class="ai-assistant-info">
        <div class="breathing-circle">
          <el-image :src="iconUrl" style="width: 25px; height: 25px" />
        </div>
        <div class="assistant-name">AI 助手</div>
        <div class="online-status">
          <div class="status-dot"></div>
          在线服务中
        </div>
      </div>
      <!-- 情绪花园 -->
      <div class="emotion-garden">
        <div class="garden-header">
          <div class="garden-title">情绪花园</div>
        </div>
        <div class="emotion-info">
          <div class="emotion-name">{{ currentEmotion.primaryEmotion }}</div>
          <div class="emotion-score">{{ currentEmotion.emotionScore }}</div>
        </div>
        <div class="warm-tips">
          <div class="emotion-status-text">
            <span class="status-label">今天感觉</span>
            <span class="status-emotion">{{
              currentEmotion.isNegative ? "需要关注" : "很不错"
            }}</span>
          </div>
          <div class="emotion-intensity">
            <span class="intensity-dots">
              <span
                v-for="dot in 3"
                :key="dot"
                class="dot"
                :class="{
                  active: getIntensityClass(currentEmotion.emotionScore) >= dot,
                }"
              ></span>
            </span>
            <span class="intensity-text">{{
              getRiskText(currentEmotion.riskLevel)
            }}</span>
          </div>
          <!-- 温暖建议>卡片-->
          <div class="warm-suggestion" v-if="currentEmotion.suggestion">
            <div class="suggestion-icon">💝</div>
            <div class="suggestion-content">
              <div class="suggestion-title">给你的小建议</div>
              <div class="suggestion-text">{{ currentEmotion.suggestion }}</div>
            </div>
          </div>
          <!-- 治愈行动-->
          <div
            class="healing-actions"
            v-if="currentEmotion.improvementSuggestions.length > 0"
          >
            <div class="actions-title">治愈小行动</div>
            <div class="actions-list">
              <div
                v-for="action in currentEmotion.improvementSuggestions"
                :key="action"
                class="action-item"
              >
                <div class="action-icon">✨</div>
                <div class="action-text">{{ action }}</div>
              </div>
            </div>
          </div>
          <!-- 风险提示 -->
          <div class="risk-notice">
            <div class="notice-icon">⚠️</div>
            <div class="notice-content">
              <div class="notice-title">温馨提示</div>
              <div class="notice-text">
                {{ currentEmotion.riskDescription }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 会话列表 -->
      <div class="session-history">
        <h4 class="session-title">会话列表</h4>
        <div class="session-list">
          <div v-if="sessionList.length === 0" class="no-sessions-text">
            暂无会话记录
          </div>
          <div
            v-for="session in sessionList"
            :key="session.id"
            class="session-item"
            @click="handleSessionClick(session)"
          >
            <div class="session-info">
              <div class="session-title">
                <span>{{ session.sessionTitle }}</span>
                <div class="session-meta">
                  <span class="session-time">{{ session.startedAt }}</span>
                </div>
                <div class="session-preview">
                  {{ session.lastMessageContent }}
                </div>
                <div class="session-stats">
                  <span>
                    <el-icon>
                      <ChatRound />
                      {{ session.messageCount || 0 }}
                    </el-icon>
                  </span>
                  <span>
                    <el-icon>
                      <Clock />
                    </el-icon>
                    {{ session.durationMinutes || 0 }}分钟
                  </span>
                </div>
              </div>
              <div class="session-actions">
                <el-button
                  text
                  type="danger"
                  size="mini"
                  @click.stop="handleDeleteSession(session.id)"
                >
                  <el-icon>
                    <DeleteFilled />
                  </el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="chat-main">
      <div class="chat-header">
        <div class="header-left">
          <div class="chat-avatar">
            <el-image :src="iconUrlLike" style="width: 30px; height: 30px" />
          </div>
          <div class="chat-info">
            <h2>心理健康助手</h2>
            <p>您的贴心AI心理健康AI助手</p>
          </div>
        </div>
        <el-button circle @click="createNewFrontendSession" title="新建会话">
          <el-icon>
            <Plus />
          </el-icon>
        </el-button>
      </div>
      <div class="chat-messages">
        <div class="message-item ai-message" v-if="messages.length === 0">
          <div class="message-avatar">
            <el-image :src="iconUrl" style="width: 18px; height: 18px" />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <p>
                您好！我是小暖，您的ai心理健康助手。很高兴陪伴你，为您提供温暖的心里支持。请告诉我，今天您感觉怎么样？有什么要分享的吗？
              </p>
            </div>
            <div class="message-time">刚刚</div>
          </div>
        </div>
        <!-- 消息列表 -->
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="msg.senderType === 1 ? 'ai-message' : 'user-message'"
          class="message-item"
        >
          <div class="message-avatar">
            <el-image
              v-if="msg.senderType === 1"
              :src="iconUrlUser"
              style="width: 18px; height: 18px"
            />
            <el-image
              v-if="msg.senderType === 2"
              :src="iconUrl"
              style="width: 18px; height: 18px"
            />
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div
                v-if="msg.senderType === 2 && isAiTyping && !msg.content"
                class="typing-indicator"
              >
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
              </div>
              <!-- ai调用失败错误信息 -->
              <div v-else-if="msg.isError" class="error-message">
                <p>{{ msg.content }}</p>
              </div>
              <!-- ai调用成功信息 -->
              <MarkdownRenderer
                v-else-if="msg.senderType === 2 && !msg.isError"
                :content="msg.content"
                :is-ai-message="true"
              />
              <p
                v-else-if="msg.content"
                v-html="formatMessageCountent(msg.content)"
              ></p>
            </div>
            <div class="message-time">
              {{
                msg.senderType === 2 && isAiTyping
                  ? "正在输入中"
                  : msg.createdAt
              }}
            </div>
          </div>
        </div>
      </div>
      <!-- 输入消息区域 -->
      <div class="chat-input">
        <div class="input-container">
          <el-input
            v-model="userMessage"
            placeholder="请输入你想分享的文案..."
            clearable
            type="textarea"
            :rows="3"
            :disabled="isAiTyping"
            @keydown.enter="sendMessage"
            class="message-input"
          ></el-input>
          <div class="input-footer">
            <span>Enter 发送</span>
            <span>{{ userMessage.length }}/500</span>
          </div>
        </div>
        <el-button
          :disable="!userMessage.trim() || userMessage.length > 500"
          class="send-btn"
          type="primary"
          @click="sendMessage"
        >
          <el-icon>
            <Promotion />
          </el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { DeleteFilled, Promotion } from "@element-plus/icons-vue";
import { ref, reactive, watch, onMounted } from "vue";
import {
  startSession,
  getSessionList,
  getSessionDetail,
  DeleteSession,
  getSessionEmotions,
} from "@/api/frontend";
import { ElMessage } from "element-plus";
import MarkdownRenderer from "@/components/MarkdownRenderer.vue";
import { fetchEventSource } from "@microsoft/fetch-event-source";

const iconUrl = new URL("@/assets/images/robot-fill.png", import.meta.url).href;
const iconUrlLike = new URL("@/assets/images/like.png", import.meta.url).href;
const iconUrlUser = new URL("@/assets/images/users.png", import.meta.url).href;

// 当前会话 & 列表
const currentSession = ref(null);
const sessionList = ref([]);
const messages = ref([]);
const userMessage = ref("");
const isAiTyping = ref(false);

//情绪花园
const currentEmotion = ref({
  primaryEmotion: "中性",
  emotionScore: 50,
  isNegative: false,
  riskLevel: 0,
  suggestion: "点击会话开始情绪分析",
  improvementSuggestions: [],
  riskDescription: "选择左侧会话，AI 将为你分析当前的情绪状态",
});

const loadSessionEmotion = (sessionId) => {
  if (!sessionId) return;
  // 情绪 API 需要 "session_" 前缀格式的 ID（与消息 API 不同）
  const id = String(sessionId).startsWith("session_")
    ? sessionId
    : `session_${sessionId}`;
  getSessionEmotions(id)
    .then((res) => {
      console.log("✅ 情绪分析:", res);
      if (res) {
        currentEmotion.value = {
          primaryEmotion: res.primaryEmotion || "中性",
          emotionScore: res.emotionScore ?? 50,
          isNegative: res.isNegative ?? false,
          riskLevel: res.riskLevel ?? 0,
          suggestion: res.suggestion || "情绪状态平稳",
          improvementSuggestions: res.improvementSuggestions || [],
          riskDescription: res.riskDescription || "",
        };
      }
    })
    .catch((err) => {
      console.error("❌ 获取情绪分析失败:", err);
    });
};

const getIntensityClass = (score) => {
  if (score >= 61) {
    return 3;
  }
  if (score >= 31) {
    return 2;
  }
  return 1;
};

const getRiskText = (riskLevel) => {
  switch (riskLevel) {
    case 0:
      return "正常";
    case 1:
      return "关注";
    case 2:
      return "预警";
    case 3:
      return "危机";
    default:
      return "正常";
  }
};

// ========== 会话列表 ==========
const getSessionPage = () => {
  getSessionList({ pageNum: 1, pageSize: 20 })
    .then((res) => {
      console.log("📋 会话列表:", res);
      sessionList.value = res.records || [];

      // 如果当前没有选中会话且有历史会话，自动选中第一条
      if (!currentSession.value && sessionList.value.length > 0) {
        handleSessionClick(sessionList.value[0]);
      }
    })
    .catch((err) => {
      console.error("获取会话列表失败:", err);
    });
};

// 点击会话列表项 → 加载消息
const handleSessionClick = (session) => {
  // 用列表返回的真实数据更新当前会话
  currentSession.value = {
    id: session.id,
    sessionId: String(session.id),
    status: "ACTIVE",
    sessionTitle: session.sessionTitle,
  };
  messages.value = [];
  // 加载消息
  getSessionDetail(session.id)
    .then((res) => {
      console.log("💬 消息列表:", res);
      messages.value = Array.isArray(res) ? res : res.records || [];
    })
    .catch((err) => {
      console.error("获取消息失败:", err);
      ElMessage.error("加载消息失败");
    });
  // 加载该会话的情绪分析
  loadSessionEmotion(session.id);
};

// 删除会话
const handleDeleteSession = (sessionId) => {
  DeleteSession(sessionId)
    .then(() => {
      ElMessage.success("删除成功");
      // 如果删的是当前会话，清空消息面板
      if (currentSession.value?.id === sessionId) {
        currentSession.value = null;
        messages.value = [];
      }
      getSessionPage();
    })
    .catch((err) => {
      console.error("删除失败:", err);
    });
};

// ========== 新建会话 ==========
const createNewFrontendSession = () => {
  currentSession.value = {
    sessionId: `temp_${Date.now()}`,
    status: "TEMP",
    sessionTitle: "新会话",
  };
  messages.value = [];
};

// ========== 发送消息 ==========
const sendMessage = () => {
  const text = userMessage.value.trim();
  if (!text) return;
  if (isAiTyping.value) {
    ElMessage.warning("请等待AI回复完成...");
    return;
  }
  if (!currentSession.value) {
    ElMessage.warning("请先选择或创建一个会话");
    return;
  }

  userMessage.value = "";

  // 添加用户消息气泡
  messages.value.push({
    id: Date.now(),
    senderType: 1,
    content: text,
    createdAt: new Date().toLocaleString(),
  });

  if (currentSession.value.status === "TEMP") {
    // 临时会话 → 创建会话（startSession 一个接口完成：创建+发消息+AI回复）
    startSession({
      initialMessage: text,
      sessionTitle: `心理健康AI助手-${new Date().toLocaleString()}`,
    })
      .then((session) => {
        console.log("✅ 会话已创建:", session);
        // startSession 返回的 sessionId 带 "session_" 前缀
        const sid = session.sessionId;      // "session_27681" — 给情绪API
        const nid = toNumericId(sid);       // "27681" — 给消息/列表API
        currentSession.value = {
          id: nid,
          sessionId: sid,
          status: session.status || "ACTIVE",
          sessionTitle:
            session.sessionTitle || currentSession.value.sessionTitle,
        };
        getSessionPage();
        isAiTyping.value = false;
        // 加载新会话的消息（用纯数字 ID）
        getSessionDetail(nid).then((res) => {
          messages.value = Array.isArray(res) ? res : res?.records || [];
        });
        // 加载情绪分析（用带前缀的 ID）
        loadSessionEmotion(sid);
      })
      .catch((err) => {
        console.error("创建会话失败:", err);
        isAiTyping.value = false;
        ElMessage.error("创建会话失败，请重试");
      });
  } else {
    // 已有会话 → 直接流式发送
    const sessionId = currentSession.value.sessionId || currentSession.value.id;
    startAIRsponse(sessionId, text);
  }
};

// 换行格式化
const formatMessageCountent = (content) => {
  return content.replace(/\n/g, "<br/>");
};

// 后端不同接口对 sessionId 格式要求不一致，统一处理
const toNumericId = (id) => String(id).replace(/^session_/, "");

//流式
const startAIRsponse = (sessionId, userMessage) => {
  //防止重复发送
  if (isAiTyping.value) {
    ElMessage.warning("请等待AI回复完成...");
    return;
  }
  // 流式 & 情绪接口需要 session_ 前缀，消息接口用纯数字
  const streamId = String(sessionId).startsWith("session_")
    ? sessionId
    : `session_${sessionId}`;
  isAiTyping.value = true;

  const aiMessage = {
    id: `ai_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    senderType: 2,
    content: "",
    createdAt: new Date().toISOString(),
  };
  messages.value.push(aiMessage);

  // 调用流式接口
  const ctrl = new AbortController();

  console.log("🌊 [流式] 发起请求 | sessionId:", streamId, "| message:", userMessage);

  // 错误处理
  const handleError = (err) => {
    console.error("❌ [流式] 错误:", err);
    const aiMsg = messages.value[messages.value.length - 1];
    if (aiMsg) {
      aiMsg.isError = true;
      aiMsg.content = aiMsg.content || "AI回复失败，请重试";
    }
    isAiTyping.value = false;
    const msg = typeof err === "string" ? err : err?.message || "对话异常";
    ElMessage.error(msg);
    ctrl.abort();
  };

  fetchEventSource("/api/psychological-chat/stream", {
    method: "POST",
    body: JSON.stringify({ sessionId: streamId, userMessage }),
    headers: {
      "Content-Type": "application/json",
      token: localStorage.getItem("token") || "",
      Accept: "text/event-stream",
    },
    signal: ctrl.signal,
    onopen(res) {
      console.log("🌊 [流式] onopen | status:", res.status, "| contentType:", res.headers.get("Content-Type"));
      if (res.status !== 200) {
        throw new Error("服务器返回错误状态: " + res.status);
      }
    },
    onmessage(event) {
      const raw = event.data?.trim();
      if (!raw) return;

      console.log("🌊 [流式] onmessage | event:", event.event, "| raw:", raw.substring(0, 80));

      const aiMsg = messages.value[messages.value.length - 1];

      if (event.event === "done" || raw === "[DONE]") {
        isAiTyping.value = false;
        loadSessionEmotion(sessionId);
        ctrl.abort();
        return;
      }

      try {
        const payload = JSON.parse(raw);
        // 兼容多种后端返回格式
        const content = payload.data?.content
                     || payload.content
                     || payload.choices?.[0]?.delta?.content
                     || payload.choices?.[0]?.message?.content
                     || "";
        if (content) {
          aiMsg.content += content;
        }
        const code = payload.code ?? payload.error_code;
        if (code !== undefined && String(code) !== "200") {
          handleError(payload.msg || payload.message || payload.error || "AI回复失败");
        }
      } catch {
        // 非 JSON 数据直接当作文本追加
        aiMsg.content += raw;
      }
    },
    onerror(err) {
      console.error("❌ [流式] onerror:", err);
      handleError(err);
      throw err; // 停止重试
    },
    onclose() {
      console.log("🌊 [流式] onclose");
      isAiTyping.value = false;
      loadSessionEmotion(sessionId);
    },
  });
};

onMounted(() => {
  getSessionPage();
});
</script>
<style lang="scss" scoped>
.consultation-container {
  margin: 0 auto;
  width: 1200px;
  display: flex;
  gap: 20px;
  padding: 20px;
  .sidebar {
    width: 320px;
    .ai-assistant-info {
      margin-bottom: 20px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.9) 0%,
        rgba(255, 252, 248, 0.95) 100%
      );
      border-radius: 16px;
      padding: 16px;
      box-shadow:
        0 8px 32px rgba(251, 146, 60, 0.06),
        0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(251, 146, 60, 0.08);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      .breathing-circle {
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 12px;
        animation: breathing 4s ease-in-out infinite;
        box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
        position: relative;
      }
      .assistant-name {
        font-size: 16px;
        font-weight: 700;
        background: linear-gradient(135deg, #fb923c, #f59e0b);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-align: center;
        background-clip: text;
        margin: 0 0 12px;
      }
      .online-status {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #059669;
        font-size: 12px;
        font-weight: 600;
        .status-dot {
          width: 8px;
          height: 8px;
          background: #059669;
          border-radius: 50%;
          margin-right: 8px;
          animation: pulse 2s infinite;
          box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
        }
      }
    }
    .session-history {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      margin-bottom: 20px;
      min-height: 250px;
      display: flex;
      flex-direction: column;
      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0 0 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .session-list {
        overflow-y: auto;
        max-height: 200px;
        scrollbar-width: thin;
        scrollbar-color: rgba(64, 150, 255, 0.3) transparent;
        .session-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          margin-bottom: 8px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;
          &:hover {
            background: #f8f9ff;
            border-color: #e6f0ff;
          }
          &.active {
            background: #e6f0ff;
            border-color: #4096ff;
          }
          .session-info {
            flex: 1;
            .session-title {
              font-weight: 500;
              font-size: 14px;
              color: var(--text-primary);
              margin-bottom: 4px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              .session-meta {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 6px;
                .session-time {
                  font-size: 12px;
                  color: var(--text-muted);
                }
              }
              .session-preview {
                width: 200px;
                font-size: 12px;
                color: var(--text-secondary);
                margin-bottom: 6px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
              .session-stats {
                display: flex;
                align-items: center;
                gap: 12px;
                span {
                  font-size: 12px;
                  color: var(--text-muted);
                  display: flex;
                  align-items: center;
                  gap: 4px;
                }
              }
            }
            .session-actions {
              position: absolute;
              top: 10px;
              right: 12px;
            }
          }
        }
        .no-sessions-text {
          text-align: center;
          font-size: 14px;
          color: var(--text-muted);
        }
      }
    }
    .emotion-garden {
      background: linear-gradient(
        135deg,
        #fef9e7 0%,
        #fcf4e6 50%,
        #f6f0e8 100%
      );
      border-radius: 20px;
      padding: 16px;
      margin-bottom: 20px;
      box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.2);
      position: relative;
      overflow: hidden;
      min-height: 300px;

      .garden-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        position: relative;
        z-index: 2;
        .garden-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 600;
          color: #8b4513;
        }
      }
      .emotion-info {
        margin: 0 auto;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        border: 2px solid rgba(255, 255, 255, 0.8);
        background: linear-gradient(
          135deg,
          #ff9a9e 0%,
          #fecfef 50%,
          #fecfef 100%
        );
        color: var(--bg-card);
        .emotion-name {
          font-size: 15px;
          font-weight: 600;
          line-height: 1;
          margin-bottom: 2px;
        }
        .emotion-score {
          font-size: 14px;
          font-weight: 700;
          opacity: 0.9;
        }
      }
      .warm-tips {
        text-align: center;
        margin-bottom: 16px;
        .emotion-status-text {
          margin-bottom: 12px;
          .status-label {
            font-size: 14px;
            color: #8b7355;
            margin-right: 8px;
          }
          .status-emotion {
            font-size: 16px;
            font-weight: 600;
            padding: 4px 12px;
            border-radius: 16px;
            display: inline-block;
          }
        }
        .emotion-intensity {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          .intensity-dots {
            display: flex;
            gap: 4px;
            .dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background: #e0e0e0;
              transition: all 0.3s ease;
              &.active {
                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                transform: scale(1.2);
                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
              }
            }
          }
          .intensity-text {
            font-size: 12px;
            color: #8b7355;
            font-weight: 500;
          }
        }
        .warm-suggestion {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.95),
            rgba(255, 255, 255, 0.8)
          );
          border-radius: 16px;
          padding: 12px;
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
          .suggestion-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .suggestion-content {
            text-align: left;
            flex: 1;
            .suggestion-title {
              font-size: 14px;
              font-weight: 600;
              color: #8b7355;
              margin-bottom: 6px;
            }
            .suggestion-text {
              font-size: 13px;
              color: #6b5b47;
              line-height: 1.5;
            }
          }
        }
        .healing-actions {
          margin-bottom: 16px;
          .actions-title {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 600;
            color: #8b7355;
            margin-bottom: 16px;
          }
          .actions-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
            .action-item {
              background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.9),
                rgba(255, 255, 255, 0.7)
              );
              border-radius: 12px;
              padding: 12px;
              display: flex;
              align-items: center;
              gap: 10px;
              border: 1px solid rgba(255, 255, 255, 0.5);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
              text-align: left;
              .action-icon {
                font-size: 14px;
                color: #ffd700;
                flex-shrink: 0;
              }
              .action-text {
                font-size: 12px;
                color: #6b5b47;
                line-height: 1.4;
                flex: 1;
              }
            }
          }
        }
        .risk-notice {
          background: linear-gradient(135deg, #fff9e6, #ffeaa7);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          border: 1px solid rgba(255, 234, 167, 0.6);
          box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);
          .notice-icon {
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .notice-content {
            flex: 1;
            .notice-title {
              font-size: 14px;
              font-weight: 600;
              color: #d4840f;
              margin-bottom: 6px;
            }
            .notice-text {
              font-size: 13px;
              color: #b8740c;
              line-height: 1.5;
            }
          }
        }
      }
    }
  }
  .chat-main {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 252, 250, 0.98) 100%
    );
    border-radius: 20px;
    box-shadow:
      0 12px 40px rgba(251, 146, 60, 0.08),
      0 4px 16px rgba(0, 0, 0, 0.04);
    border: 1px solid rgba(251, 146, 60, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    flex: 1;
    .chat-header {
      background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
      color: var(--bg-card);
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      flex-shrink: 0;
      .header-left {
        display: flex;
        align-items: center;
        .chat-avatar {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          position: relative;
          z-index: 1;
        }
        .chat-info {
          h2 {
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 4px;
          }
          p {
            font-size: 14px;
          }
        }
      }
    }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.02) 0%,
        rgba(255, 252, 248, 0.05) 100%
      );
      min-height: 0;
      max-height: calc(100vh - 200px);
      scrollbar-width: thin;
      scrollbar-color: rgba(251, 146, 60, 0.3) transparent;
      .message-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: var(--bg-card);
          flex-shrink: 0;
        }
        &.ai-message {
          .message-avatar {
            background: linear-gradient(135deg, #fb923c, #f59e0b);
            box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);
          }
        }
        &.user-message {
          .message-avatar {
            background: linear-gradient(135deg, var(--text-secondary), #4b5563);
            box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
          }
        }
        .message-content {
          max-width: 70%;
          .message-bubble {
            background: linear-gradient(
              135deg,
              rgba(255, 255, 255, 0.9) 0%,
              rgba(255, 252, 248, 0.95) 100%
            );
            border-radius: 16px;
            padding: 12px 16px;
            position: relative;
            animation: fadeInUp 0.4s ease-out;
            border: 1px solid rgba(251, 146, 60, 0.1);
            box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);
            .typing-indicator {
              display: flex;
              gap: 4px;
              padding: 8px 0;
              .typing-dot {
                width: 8px;
                height: 8px;
                background: #ccc;
                border-radius: 50%;
                animation: typing 1.5s ease-in-out infinite;
                &:nth-child(2) {
                  animation-delay: 0.2s;
                }
                &:nth-child(3) {
                  animation-delay: 0.4s;
                }
              }
            }
            /* 错误消息样式 */
            .error-message {
              background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
              border: 1px solid #f87171;
              border-radius: 12px;
              padding: 12px 16px;
              color: #991b1b;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 8px;
            }
          }
          .message-time {
            font-size: 12px;
            color: var(--text-muted);
            margin-top: 4px;
          }
        }
      }
    }
    .chat-input {
      border-top: 1px solid rgba(251, 146, 60, 0.1);
      padding: 20px 24px;
      display: flex;
      gap: 12px;
      align-items: flex-end;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.5) 0%,
        rgba(255, 252, 248, 0.7) 100%
      );
      backdrop-filter: blur(10px);
      flex-shrink: 0;
      .input-container {
        flex: 1;
      }
      .input-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #78716c;
        font-weight: 500;
      }
      .send-btn {
        height: 60px;
        width: 60px;
        border-radius: 16px;
        background: linear-gradient(
          135deg,
          #fb923c 0%,
          #f59e0b 100%
        ) !important;
        border: none !important;
        box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
        transition: all 0.3s ease;
      }
    }
  }
}
</style>
