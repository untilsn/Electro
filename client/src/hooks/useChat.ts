import { useCallback, useEffect, useMemo } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { chatApi } from "@/api/chatApi";
import { CHAT_EVENTS, connectSocket, disconnectSocket, emitAuthed, getSocket } from "@/lib/socket";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  resetChat,
  selectChatConnected,
  selectSupportOnline,
  setChatConnected,
  setSupportOnline,
} from "@/redux/slices/chatSlice";
import { selectUser } from "@/redux/slices/userSlice";
import type {
  ChatConversation,
  ChatMessage,
  ConversationUpdatedPayload,
  MessageNewPayload,
  MessagesReadPayload,
  SendMessageResult,
  SupportPresencePayload,
} from "@/types/chat";
import {
  appendMessage,
  flattenMessages,
  markMessagesRead,
  patchMessage,
  removeMessage,
  resolveSentMessage,
  type MessagesData,
} from "@/utils/chatCache";

export const CHAT_KEYS = {
  conversation: ["chat", "conversation"] as const,
  messages: ["chat", "messages"] as const,
};

/** Chỉ tài khoản role `user` được chat (admin trả lời ở trang quản trị) */
export const useChatEnabled = () => useAppSelector(selectUser)?.role === "user";

/** Conversation của tôi (kèm số tin chưa đọc cho badge ở nút chat). null = chưa từng chat. */
export const useChatConversation = () => {
  const enabled = useChatEnabled();

  return useQuery({
    queryKey: CHAT_KEYS.conversation,
    queryFn: chatApi.getConversation,
    enabled,
  });
};

/** Số tin chưa đọc từ Electro Support: dùng chung cho badge ở nút chat nổi, thanh tab profile và menu tài khoản. 0 nếu không được chat. */
export const useChatUnreadCount = () => {
  const { data: conversation } = useChatConversation();
  return conversation?.unreadCount ?? 0;
};

/** Lịch sử tin nhắn, tải lùi từng trang. `enabled` = chỉ tải khi cần xem (mở hộp chat / trang chat). */
export const useChatMessages = (enabled: boolean) => {
  const chatEnabled = useChatEnabled();

  return useInfiniteQuery({
    queryKey: CHAT_KEYS.messages,
    queryFn: ({ pageParam }) => chatApi.getMessages({ before: pageParam }),
    initialPageParam: undefined as string | undefined,
    // Tin đầu tiên của trang là tin cũ nhất -> làm mốc để lấy trang cũ hơn
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.items[0]?.id : undefined),
    enabled: chatEnabled && enabled,
  });
};

/**
 * Gắn MỘT lần (ChatWidget ở MainLayout): mở kết nối Socket.IO khi khách đăng nhập và
 * đẩy mọi sự kiện realtime vào cache của React Query để giao diện tự cập nhật.
 */
export const useChatRealtime = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const enabled = useChatEnabled();
  const userId = useAppSelector(selectUser)?.id;

  useEffect(() => {
    if (!enabled) {
      dispatch(resetChat());
      disconnectSocket();
      return;
    }

    const socket = getSocket();
    let connectedBefore = false;

    const onConnect = () => {
      dispatch(setChatConnected(true));
      // Vào room conversation của mình (server cũng tự vào lúc kết nối; gọi lại cho chắc sau khi reconnect)
      void emitAuthed("conversation:join");

      // Kết nối lại sau khi mất mạng: có thể đã lỡ tin -> tải lại
      if (connectedBefore) {
        void queryClient.invalidateQueries({ queryKey: CHAT_KEYS.conversation });
        void queryClient.invalidateQueries({ queryKey: CHAT_KEYS.messages });
      }
      connectedBefore = true;
    };

    const onDisconnect = () => dispatch(setChatConnected(false));

    const onMessageNew = ({ message, conversation }: MessageNewPayload) => {
      queryClient.setQueryData(CHAT_KEYS.conversation, conversation);
      queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) => appendMessage(data, message));
    };

    const onConversationUpdated = ({ conversation }: ConversationUpdatedPayload) => {
      queryClient.setQueryData(CHAT_KEYS.conversation, conversation);
    };

    const onMessagesRead = ({ readerRole, readAt }: MessagesReadPayload) => {
      queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) =>
        markMessagesRead(data, readerRole, readAt),
      );
    };

    const onSupportPresence = ({ online }: SupportPresencePayload) => dispatch(setSupportOnline(online));

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on(CHAT_EVENTS.MESSAGE_NEW, onMessageNew);
    socket.on(CHAT_EVENTS.CONVERSATION_UPDATED, onConversationUpdated);
    socket.on(CHAT_EVENTS.MESSAGES_READ, onMessagesRead);
    socket.on(CHAT_EVENTS.SUPPORT_PRESENCE, onSupportPresence);

    connectSocket();
    // Đã kết nối sẵn (vd effect chạy lại) thì `connect` sẽ không bắn thêm lần nữa
    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off(CHAT_EVENTS.MESSAGE_NEW, onMessageNew);
      socket.off(CHAT_EVENTS.CONVERSATION_UPDATED, onConversationUpdated);
      socket.off(CHAT_EVENTS.MESSAGES_READ, onMessagesRead);
      socket.off(CHAT_EVENTS.SUPPORT_PRESENCE, onSupportPresence);
      disconnectSocket();
    };
  }, [enabled, userId, dispatch, queryClient]);
};

/** Báo đã đọc tin của Support (REST); server sẽ phát lại sự kiện cho các tab/admin liên quan */
export const useMarkChatRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: chatApi.markRead,
    onSuccess: (conversation) => {
      if (conversation) queryClient.setQueryData<ChatConversation | null>(CHAT_KEYS.conversation, conversation);
    },
  });
};

const makeTempId = () => `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Gửi tin qua Socket.IO. Tin hiện ngay (trạng thái "đang gửi") rồi được thay bằng bản thật
 * khi server xác nhận; lỗi thì giữ lại để bấm "Gửi lại".
 */
export const useSendChatMessage = () => {
  const queryClient = useQueryClient();

  return useCallback(
    async (content: string, retryTempId?: string) => {
      const tempId = retryTempId ?? makeTempId();
      const sentAt = new Date().toISOString();

      const temp: ChatMessage = {
        id: tempId,
        conversationId: "",
        senderRole: "user",
        content,
        isRead: false,
        readAt: null,
        createdAt: sentAt,
        localStatus: "sending",
      };

      queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) =>
        retryTempId
          ? patchMessage(data, tempId, { localStatus: "sending", localError: undefined, createdAt: sentAt })
          : appendMessage(data, temp),
      );

      const ack = await emitAuthed<SendMessageResult>(CHAT_EVENTS.SEND, { content });

      if (ack.ok) {
        queryClient.setQueryData(CHAT_KEYS.conversation, ack.conversation);
        queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) =>
          resolveSentMessage(data, tempId, ack.message),
        );
        return;
      }

      queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) =>
        patchMessage(data, tempId, { localStatus: "failed", localError: ack.error }),
      );
    },
    [queryClient],
  );
};

/** Bỏ một tin gửi lỗi khỏi khung chat */
export const useDiscardChatMessage = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (tempId: string) => {
      queryClient.setQueryData<MessagesData>(CHAT_KEYS.messages, (data) => removeMessage(data, tempId));
    },
    [queryClient],
  );
};

/**
 * Toàn bộ logic của MỘT khung chat đang hiển thị (hộp chat nổi và trang /profile/chat dùng chung):
 * danh sách tin, gửi / gửi lại / bỏ tin lỗi, trạng thái kết nối và tự báo "đã đọc".
 */
export const useChatSession = () => {
  const connected = useAppSelector(selectChatConnected);
  const supportOnline = useAppSelector(selectSupportOnline);

  const { data: conversation } = useChatConversation();
  const messagesQuery = useChatMessages(true);
  const { mutate: markAsRead } = useMarkChatRead();
  const send = useSendChatMessage();
  const discard = useDiscardChatMessage();

  const messages = useMemo(() => flattenMessages(messagesQuery.data), [messagesQuery.data]);

  // Khung chat đang hiển thị = đã đọc. Chỉ báo sau khi tin đã tải xong (người dùng thật sự nhìn thấy),
  // và báo lại mỗi khi có tin mới đến lúc đang mở.
  const unread = conversation?.unreadCount ?? 0;
  const loaded = messagesQuery.isSuccess;

  useEffect(() => {
    if (loaded && unread > 0 && document.visibilityState === "visible") markAsRead();
  }, [loaded, unread, markAsRead]);

  // Quay lại tab trình duyệt sau khi tin đến lúc tab đang ẩn
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && loaded && unread > 0) markAsRead();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [loaded, unread, markAsRead]);

  const onSend = useCallback((content: string) => void send(content), [send]);
  const onRetry = useCallback((message: ChatMessage) => void send(message.content, message.id), [send]);
  const onDiscard = useCallback((message: ChatMessage) => discard(message.id), [discard]);

  const status: "connecting" | "online" | "offline" = !connected
    ? "connecting"
    : supportOnline
      ? "online"
      : "offline";

  return {
    status,
    isClosed: conversation?.status === "closed",
    onSend,
    inputDisabled: !messagesQuery.isSuccess,
    /** Truyền thẳng vào <ChatMessageList {...listProps} /> */
    listProps: {
      messages,
      isLoading: messagesQuery.isPending,
      isError: messagesQuery.isError,
      onReload: () => void messagesQuery.refetch(),
      hasMore: Boolean(messagesQuery.hasNextPage),
      isLoadingMore: messagesQuery.isFetchingNextPage,
      onLoadMore: () => void messagesQuery.fetchNextPage(),
      onRetry,
      onDiscard,
    },
  };
};
