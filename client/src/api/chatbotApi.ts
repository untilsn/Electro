import { CHATBOT_DEFAULT_ERROR } from "@/constants/chatbotConstant";
import { axiosClient, refreshSession } from "@/lib/axios";
import { store } from "@/redux/store";
import type { ChatbotRequestMessage, ChatbotStreamEvent } from "@/types/chatbot";

import { CHATBOT_ENDPOINTS } from "./endpoints";

/** Lỗi có thông điệp tiếng Việt đã sẵn sàng hiển thị cho khách */
export class ChatbotError extends Error {}

const getStatus = async () => {
  const { data } = await axiosClient.get<{ data: { enabled: boolean } }>(CHATBOT_ENDPOINTS.status);
  return data.data.enabled;
};

const buildUrl = (path: string) =>
  `${String(import.meta.env.VITE_BACKEND_URL).replace(/\/+$/, "")}${path}`;

const openStream = (messages: ChatbotRequestMessage[], signal: AbortSignal, token: string | null) =>
  fetch(buildUrl(CHATBOT_ENDPOINTS.stream), {
    method: "POST",
    credentials: "include",
    signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ messages }),
  });

const readErrorMessage = async (response: Response) => {
  try {
    const body = (await response.json()) as { message?: string; errors?: Record<string, string> };
    return body.errors ? Object.values(body.errors)[0] : (body.message ?? CHATBOT_DEFAULT_ERROR);
  } catch {
    return CHATBOT_DEFAULT_ERROR;
  }
};

/**
 * Gửi hội thoại và nhận câu trả lời dần dần (Server-Sent Events).
 * Dùng fetch thay vì axios vì axios trong trình duyệt không đọc được luồng dữ liệu đang về.
 * `onEvent` được gọi cho từng sự kiện; ném ChatbotError khi server báo lỗi; ném AbortError khi bị hủy.
 */
const streamChat = async ({
  messages,
  signal,
  onEvent,
}: {
  messages: ChatbotRequestMessage[];
  signal: AbortSignal;
  onEvent: (event: ChatbotStreamEvent) => void;
}) => {
  const token = store.getState().user.accessToken;
  let response = await openStream(messages, signal, token);

  // Access token hết hạn (server trả 401): làm mới rồi gửi lại đúng 1 lần. Refresh lỗi thì nhắn như khách.
  if (response.status === 401 && token) {
    const freshToken = await refreshSession().catch(() => null);
    response = await openStream(messages, signal, freshToken);
  }

  if (!response.ok || !response.body) throw new ChatbotError(await readErrorMessage(response));

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const line = block.split("\n").find((item) => item.startsWith("data:"));
      if (!line) continue;

      let event: ChatbotStreamEvent;
      try {
        event = JSON.parse(line.slice(5).trim()) as ChatbotStreamEvent;
      } catch {
        continue; // dòng hỏng thì bỏ qua
      }

      if (event.type === "error") throw new ChatbotError(event.message);
      onEvent(event);
    }
  }
};

export const chatbotApi = { getStatus, streamChat };
