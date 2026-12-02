import { useCallback, useEffect } from "react";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";

import { chatApi } from "@/api/chatApi";
import { CHAT_EVENTS, connectSocket, disconnectSocket, emitAuthed, getSocket } from "@/lib/socket";
import { useAppSelector } from "@/redux/hooks";
import { selectUser } from "@/redux/slices/userSlice";
import type {
  ChatMessage,
  Conversation,
  ConversationListParams,
  ConversationListResult,
  ConversationStatus,
  ConversationUpdatedPayload,
  MessageNewPayload,
  MessagesReadPayload,
  SendMessageResult,
  UserPresencePayload,
} from "@/types/chat";
import {
  appendMessage,
  markMessagesRead,
  patchMessage,
  removeMessage,
  resolveSentMessage,
  type MessagesData,
} from "@/utils/chatCache";

export const chatKeys = {
  all: ["admin", "conversations"] as const,
  list: (params: ConversationListParams) => [...chatKeys.all, "list", params] as const,
  lists: () => [...chatKeys.all, "list"] as const,
  detail: (id: string) => [...chatKeys.all, "detail", id] as const,
  messages: (id: string) => [...chatKeys.all, "messages", id] as const,
  unread: () => [...chatKeys.all, "unread"] as const,
};

export const useConversations = (params: ConversationListParams) =>
  useQuery({
    queryKey: chatKeys.list(params),
    queryFn: () => chatApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useConversation = (id: string | undefined) =>
  useQuery({
    queryKey: chatKeys.detail(id ?? ""),
    queryFn: () => chatApi.get(id!),
    enabled: Boolean(id),
  });

/** Số conversation có tin chưa đọc (badge menu "Tin nhắn") */
export const useUnreadSummary = () =>
  useQuery({ queryKey: chatKeys.unread(), queryFn: chatApi.unreadSummary, staleTime: 30_000 });

export const useConversationMessages = (id: string | undefined) =>
  useInfiniteQuery({
    queryKey: chatKeys.messages(id ?? ""),
    queryFn: ({ pageParam }) => chatApi.getMessages(id!, { before: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.items[0]?.id : undefined),
    enabled: Boolean(id),
  });

/** Admin đọc conversation: một admin đọc là cả nhóm coi như đã đọc */
export const useMarkConversationRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => chatApi.markRead(id),
    onSuccess: (conversation) => {
      queryClient.setQueryData(chatKeys.detail(conversation.id), conversation);
      void queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
    },
  });
};

export const useSetConversationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ConversationStatus }) => chatApi.setStatus(id, status),
    onSuccess: (conversation) => {
      queryClient.setQueryData(chatKeys.detail(conversation.id), conversation);
      void queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
  });
};

/* =========================================================
   Realtime
   ========================================================= */

/** Conversation đang mở ở trang Tin nhắn – để vào lại room sau khi kết nối lại */
let activeConversationId: string | null = null;

/** Vào room của conversation đang xem (để nhận tin realtime), rời khi đổi/đóng */
export const useJoinConversation = (id: string | undefined) => {
  useEffect(() => {
    if (!id) return;

    activeConversationId = id;
    void emitAuthed(CHAT_EVENTS.JOIN, { conversationId: id });

    return () => {
      if (activeConversationId === id) activeConversationId = null;
      void emitAuthed(CHAT_EVENTS.LEAVE, { conversationId: id });
    };
  }, [id]);
};

const refreshLists = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
};

/**
 * Gắn MỘT lần ở AdminLayout: mọi admin nhận tin mới / thay đổi conversation ở bất kỳ trang nào.
 * Sự kiện đẩy vào cache React Query nên danh sách, khung chat và badge menu tự cập nhật.
 */
export const useAdminChatRealtime = () => {
  const queryClient = useQueryClient();
  const adminId = useAppSelector(selectUser)?.id;

  useEffect(() => {
    if (!adminId) return;

    const socket = getSocket();
    let connectedBefore = false;

    const onConnect = () => {
      if (activeConversationId) void emitAuthed(CHAT_EVENTS.JOIN, { conversationId: activeConversationId });

      // Nối lại sau khi mất mạng: có thể đã lỡ tin -> tải lại
      if (connectedBefore) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.all });
      }
      connectedBefore = true;
    };

    // Admin đang mở conversation này: tin vào thẳng khung chat
    const onMessageNew = ({ message, conversation }: MessageNewPayload) => {
      queryClient.setQueryData<MessagesData>(chatKeys.messages(conversation.id), (data) =>
        appendMessage(data, message),
      );
      queryClient.setQueryData(chatKeys.detail(conversation.id), conversation);
      refreshLists(queryClient);
    };

    // Admin không mở conversation này: cập nhật danh sách + báo có tin mới
    const onConversationUpdated = ({ conversation, reason }: ConversationUpdatedPayload) => {
      queryClient.setQueryData(chatKeys.detail(conversation.id), conversation);
      refreshLists(queryClient);

      if ((reason === "message" || reason === "reopened") && conversation.lastMessage?.senderRole === "user") {
        toast(`${conversation.user.name}: ${conversation.lastMessage.content}`, {
          id: `chat-${conversation.id}`,
          icon: "💬",
        });
      }
    };

    const onMessagesRead = ({ conversationId, readerRole, readAt }: MessagesReadPayload) => {
      queryClient.setQueryData<MessagesData>(chatKeys.messages(conversationId), (data) =>
        markMessagesRead(data, readerRole, readAt),
      );
    };

    const onUserPresence = ({ userId, online }: UserPresencePayload) => {
      queryClient.setQueriesData<ConversationListResult>({ queryKey: chatKeys.lists() }, (data) =>
        data && {
          ...data,
          items: data.items.map((item) =>
            item.user.id === userId ? { ...item, user: { ...item.user, isOnline: online } } : item,
          ),
        },
      );
      queryClient.setQueriesData<Conversation>(
        { queryKey: [...chatKeys.all, "detail"] },
        (data) => (data && data.user.id === userId ? { ...data, user: { ...data.user, isOnline: online } } : data),
      );
    };

    socket.on("connect", onConnect);
    socket.on(CHAT_EVENTS.MESSAGE_NEW, onMessageNew);
    socket.on(CHAT_EVENTS.CONVERSATION_UPDATED, onConversationUpdated);
    socket.on(CHAT_EVENTS.MESSAGES_READ, onMessagesRead);
    socket.on(CHAT_EVENTS.USER_PRESENCE, onUserPresence);

    connectSocket();
    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off(CHAT_EVENTS.MESSAGE_NEW, onMessageNew);
      socket.off(CHAT_EVENTS.CONVERSATION_UPDATED, onConversationUpdated);
      socket.off(CHAT_EVENTS.MESSAGES_READ, onMessagesRead);
      socket.off(CHAT_EVENTS.USER_PRESENCE, onUserPresence);
      disconnectSocket();
    };
  }, [adminId, queryClient]);
};

/* =========================================================
   Gửi tin
   ========================================================= */

const makeTempId = () => `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Gửi tin trả lời qua Socket.IO: hiện ngay "đang gửi", thay bằng bản thật khi server xác nhận, lỗi thì cho gửi lại */
export const useSendAdminMessage = (conversationId: string | undefined) => {
  const queryClient = useQueryClient();
  const me = useAppSelector(selectUser);

  return useCallback(
    async (content: string, retryTempId?: string) => {
      if (!conversationId || !me) return;

      const key = chatKeys.messages(conversationId);
      const tempId = retryTempId ?? makeTempId();
      const sentAt = new Date().toISOString();

      const temp: ChatMessage = {
        id: tempId,
        conversationId,
        senderRole: "admin",
        content,
        isRead: false,
        readAt: null,
        createdAt: sentAt,
        sender: { id: me.id, name: me.name, avatar: me.avatar ?? null },
        localStatus: "sending",
      };

      queryClient.setQueryData<MessagesData>(key, (data) =>
        retryTempId
          ? patchMessage(data, tempId, { localStatus: "sending", localError: undefined, createdAt: sentAt })
          : appendMessage(data, temp),
      );

      const ack = await emitAuthed<SendMessageResult>(CHAT_EVENTS.SEND, { conversationId, content });

      if (ack.ok) {
        queryClient.setQueryData(chatKeys.detail(conversationId), ack.conversation);
        queryClient.setQueryData<MessagesData>(key, (data) => resolveSentMessage(data, tempId, ack.message));
        refreshLists(queryClient);
        return;
      }

      queryClient.setQueryData<MessagesData>(key, (data) =>
        patchMessage(data, tempId, { localStatus: "failed", localError: ack.error }),
      );
      // Conversation vừa bị đóng ở nơi khác: đồng bộ lại để khung nhập chuyển sang "Mở lại"
      if (ack.code === "CONVERSATION_CLOSED") {
        void queryClient.invalidateQueries({ queryKey: chatKeys.detail(conversationId) });
      }
    },
    [conversationId, me, queryClient],
  );
};

export const useDiscardAdminMessage = (conversationId: string | undefined) => {
  const queryClient = useQueryClient();

  return useCallback(
    (tempId: string) => {
      if (!conversationId) return;
      queryClient.setQueryData<MessagesData>(chatKeys.messages(conversationId), (data) =>
        removeMessage(data, tempId),
      );
    },
    [conversationId, queryClient],
  );
};
