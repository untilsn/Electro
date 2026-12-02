import type { InfiniteData } from "@tanstack/react-query";

import type { ChatMessage, ChatSenderRole, MessagesPage } from "@/types/chat";

/** Cache lịch sử chat: trang đầu = mới nhất, các trang sau = cũ dần (mỗi trang tăng dần theo thời gian) */
export type MessagesData = InfiniteData<MessagesPage, string | undefined>;

/** Toàn bộ tin nhắn đã tải, theo thứ tự thời gian tăng dần */
export const flattenMessages = (data: InfiniteData<MessagesPage, unknown> | undefined): ChatMessage[] =>
  data ? [...data.pages].reverse().flatMap((page) => page.items) : [];

const mapMessages = (data: MessagesData, mapper: (message: ChatMessage) => ChatMessage | null): MessagesData => ({
  ...data,
  pages: data.pages.map((page) => ({
    ...page,
    items: page.items.flatMap((message) => {
      const next = mapper(message);
      return next ? [next] : [];
    }),
  })),
});

/** Thêm tin mới vào cuối; đã có (cùng id) thì bỏ qua – tin có thể đến cả từ ack lẫn sự kiện realtime */
export const appendMessage = (
  data: MessagesData | undefined,
  message: ChatMessage,
): MessagesData | undefined => {
  if (!data || data.pages.length === 0) return data;
  if (data.pages.some((page) => page.items.some((item) => item.id === message.id))) return data;

  const [newest, ...older] = data.pages;
  return { ...data, pages: [{ ...newest, items: [...newest.items, message] }, ...older] };
};

export const patchMessage = (
  data: MessagesData | undefined,
  id: string,
  patch: Partial<ChatMessage>,
): MessagesData | undefined =>
  data && mapMessages(data, (message) => (message.id === id ? { ...message, ...patch } : message));

export const removeMessage = (data: MessagesData | undefined, id: string): MessagesData | undefined =>
  data && mapMessages(data, (message) => (message.id === id ? null : message));

/** Tin tạm (đang gửi) đã có bản thật từ server: thay thế, hoặc bỏ tin tạm nếu bản thật đã có sẵn */
export const resolveSentMessage = (
  data: MessagesData | undefined,
  tempId: string,
  real: ChatMessage,
): MessagesData | undefined => {
  if (!data) return data;

  const alreadyThere = data.pages.some((page) => page.items.some((item) => item.id === real.id));
  return mapMessages(data, (message) => {
    if (message.id !== tempId) return message;
    return alreadyThere ? null : real;
  });
};

/** Phía `readerRole` vừa đọc -> các tin do phía kia gửi chuyển sang "đã xem" */
export const markMessagesRead = (
  data: MessagesData | undefined,
  readerRole: ChatSenderRole,
  readAt: string,
): MessagesData | undefined => {
  if (!data) return data;

  const senderRole: ChatSenderRole = readerRole === "admin" ? "user" : "admin";
  return mapMessages(data, (message) =>
    message.senderRole === senderRole && !message.isRead ? { ...message, isRead: true, readAt } : message,
  );
};
