import service from "@/utils/request";

export function register(data) {
  return service.post("/user/add", data);
}

export function startSession(data) {
  return service.post("/psychological-chat/session/start", data);
}
export function getSessionList(params) {
  return service.get("/psychological-chat/sessions", { params });
}
export function getSessionDetail(sessionId) {
  return service.get(`/psychological-chat/sessions/${sessionId}/messages`);
}
export function DeleteSession(sessionId) {
  return service.delete(`/psychological-chat/sessions/${sessionId}`);
}
export function getSessionEmotions(sessionId) {
  return service.get(`/psychological-chat/session/${sessionId}/emotion`);
}
export function addEmotionDiary(data) {
  return service.post("/emotion-diary", data);
}
export function getKnowledgeList(params) {
  return service.get("/knowledge/article/page", { params });
}
export function getArticleDetail(id) {
  return service.get(`/knowledge/article/${id}`);
}

/**
 * 流式对话 — 使用 fetch 原生支持 SSE
 * @param {string} sessionId 会话 ID
 * @param {string} userMessage 用户消息
 * @param {function} onChunk 收到 AI 文本片段回调
 * @param {function} onDone 流结束回调
 * @param {function} onError 错误回调
 */
export function sendStreamMessage(
  sessionId,
  userMessage,
  { onChunk, onDone, onError },
) {
  const token = localStorage.getItem("token");
  return fetch("/api/psychological-chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(token ? { token } : {}),
    },
    body: JSON.stringify({ sessionId, userMessage }),
  })
    .then(async (response) => {
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.msg || err.message || "对话请求失败");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        // SSE 格式：data: xxx\n\n
        const lines = buffer.split("\n\n");
        buffer = lines.pop(); // 保留不完整的最后一个片段

        for (const block of lines) {
          const dataLine = block.split("\n").find((l) => l.startsWith("data:"));
          if (dataLine) {
            const content = dataLine.slice(5).trim();
            if (content === "[DONE]") {
              onDone?.();
              return;
            }
            onChunk?.(content);
          }
        }
      }
      onDone?.();
    })
    .catch((err) => {
      onError?.(err);
    });
}
