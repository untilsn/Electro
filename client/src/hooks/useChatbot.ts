import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ChatbotError, chatbotApi } from "@/api/chatbotApi";
import {
  CHATBOT_DEFAULT_ERROR,
  CHATBOT_FALLBACK_REPLY,
  CHATBOT_MAX_HISTORY,
  CHATBOT_STORAGE_PREFIX,
  CHATBOT_TOOL_LABELS,
} from "@/constants/chatbotConstant";
import type { ChatbotMessage, ChatbotProduct, ChatbotStreamEvent } from "@/types/chatbot";

/** Server chưa cấu hình ANTHROPIC_API_KEY (hoặc tắt chatbot) -> ẩn nút chatbot */
export const useChatbotEnabled = () => {
  const { data } = useQuery({
    queryKey: ["chatbot", "status"],
    queryFn: chatbotApi.getStatus,
    staleTime: 5 * 60_000,
    retry: false,
  });
  return data === true;
};

interface StoredChat {
  messages: ChatbotMessage[];
  products: Record<string, ChatbotProduct>;
}

const EMPTY_CHAT: StoredChat = { messages: [], products: {} };

const loadChat = (storageKey: string): StoredChat => {
  try {
    const raw = sessionStorage.getItem(storageKey);
    return raw ? { ...EMPTY_CHAT, ...(JSON.parse(raw) as Partial<StoredChat>) } : EMPTY_CHAT;
  } catch {
    return EMPTY_CHAT;
  }
};

const saveChat = (storageKey: string, chat: StoredChat) => {
  try {
    if (chat.messages.length === 0) sessionStorage.removeItem(storageKey);
    else sessionStorage.setItem(storageKey, JSON.stringify(chat));
  } catch {
    // Hết dung lượng / bị chặn storage: bỏ qua, hội thoại vẫn chạy trong bộ nhớ
  }
};

const newId = () => crypto.randomUUID();

/**
 * Toàn bộ logic hội thoại với chatbot: gửi tin, nhận chữ dần dần, hủy, làm mới.
 * @param userId  id tài khoản (hoặc "guest") – mỗi tài khoản có hội thoại riêng, lưu trong tab hiện tại
 */
export const useChatbot = (userId: string) => {
  const storageKey = `${CHATBOT_STORAGE_PREFIX}:${userId}`;

  const [initial] = useState(() => loadChat(storageKey));
  const [messages, setMessages] = useState<ChatbotMessage[]>(initial.messages);
  const [products, setProducts] = useState<Record<string, ChatbotProduct>>(initial.products);
  const [isLoading, setIsLoading] = useState(false);
  /** Câu mô tả việc AI đang làm ("Đang tìm sản phẩm...") */
  const [statusText, setStatusText] = useState<string | null>(null);

  const messagesRef = useRef(messages);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Lưu hội thoại sau mỗi lượt (không lưu từng chữ đang về)
  useEffect(() => {
    if (!isLoading) saveChat(storageKey, { messages, products });
  }, [isLoading, messages, products, storageKey]);

  // Đóng trang / đổi tài khoản giữa chừng -> ngắt luôn lời gọi AI
  useEffect(() => () => abortRef.current?.abort(), []);

  const patchMessage = (id: string, update: (message: ChatbotMessage) => ChatbotMessage) =>
    setMessages((current) =>
      current.map((message) => (message.id === id ? update(message) : message)),
    );

  const handleEvent = (assistantId: string, event: ChatbotStreamEvent) => {
    if (event.type === "delta") {
      setStatusText(null);
      patchMessage(assistantId, (message) => ({
        ...message,
        content: message.content + event.text,
      }));
    } else if (event.type === "status") {
      setStatusText(CHATBOT_TOOL_LABELS[event.tool] ?? "Đang tra cứu...");
    } else if (event.type === "products") {
      setProducts((current) => ({
        ...current,
        ...Object.fromEntries(event.items.map((item) => [item.slug, item])),
      }));
    }
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || isLoading) return;

    const userMessage: ChatbotMessage = { id: newId(), role: "user", content };
    const assistantId = newId();

    // Lịch sử gửi lên server: bỏ tin báo lỗi và tin rỗng
    const history = [...messagesRef.current, userMessage]
      .filter((message) => !message.isError && message.content)
      .slice(-CHATBOT_MAX_HISTORY)
      .map(({ role, content: body }) => ({ role, content: body }));

    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setIsLoading(true);
    setStatusText(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await chatbotApi.streamChat({
        messages: history,
        signal: controller.signal,
        onEvent: (event) => handleEvent(assistantId, event),
      });
      // AI không nói gì (hiếm): báo thay vì để bong bóng rỗng
      patchMessage(assistantId, (message) =>
        message.content ? message : { ...message, content: CHATBOT_FALLBACK_REPLY },
      );
    } catch (error) {
      const aborted = controller.signal.aborted;
      const errorText = error instanceof ChatbotError ? error.message : CHATBOT_DEFAULT_ERROR;

      setMessages((current) =>
        current.flatMap((message) => {
          if (message.id !== assistantId) return [message];
          // Người dùng bấm dừng: giữ phần đã nhận; còn lại: biến thành tin báo lỗi
          if (aborted) return message.content ? [message] : [];
          return [
            {
              ...message,
              content: message.content ? `${message.content}\n\n${errorText}` : errorText,
              isError: true,
            },
          ];
        }),
      );
    } finally {
      setIsLoading(false);
      setStatusText(null);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();

  /** Bắt đầu cuộc trò chuyện mới */
  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setProducts({});
    setIsLoading(false);
    setStatusText(null);
  };

  return { messages, products, isLoading, statusText, send, stop, reset };
};
