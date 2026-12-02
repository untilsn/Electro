import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowClockwise,
  ArrowLeft,
  Check,
  Checks,
  ChatCircleDots,
  CircleNotch,
  LockSimple,
  LockSimpleOpen,
  PaperPlaneRight,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { ErrorState } from "@/components/common/EmptyState";
import UserAvatar from "@/components/common/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useConversation,
  useConversationMessages,
  useDiscardAdminMessage,
  useJoinConversation,
  useMarkConversationRead,
  useSendAdminMessage,
  useSetConversationStatus,
} from "@/hooks/useConversations";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { ChatMessage } from "@/types/chat";
import { flattenMessages } from "@/utils/chatCache";
import { formatDayLabel, formatMessageTime, isSameDayValue } from "@/utils/chatFormat";
import { getErrorMessage } from "@/utils/error";

const MESSAGE_MAX_LENGTH = 2000;
const STICK_THRESHOLD = 80;
const INPUT_MAX_HEIGHT_PX = 128;

/* ---------- Một tin nhắn ---------- */

function MessageBubble({
  message,
  showName,
  onRetry,
  onDiscard,
}: {
  message: ChatMessage;
  showName: boolean;
  onRetry: (message: ChatMessage) => void;
  onDiscard: (message: ChatMessage) => void;
}) {
  // Admin (bất kỳ ai) nằm bên phải, khách nằm bên trái
  const isStaff = message.senderRole === "admin";

  return (
    <div className={cn("flex flex-col gap-1", isStaff ? "items-end" : "items-start")}>
      {showName && (
        <span className="px-1 text-xs font-medium text-muted-foreground">
          {message.sender?.name ?? (isStaff ? "Admin" : "Khách hàng")}
          {isStaff && " · Electro Support"}
        </span>
      )}

      <p
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap sm:max-w-[70%]",
          isStaff ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted text-foreground",
          message.localStatus === "sending" && "opacity-70",
          message.localStatus === "failed" && "ring-2 ring-danger",
        )}
      >
        {message.content}
      </p>

      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] text-muted-foreground">
        <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>

        {isStaff && message.localStatus === "sending" && (
          <span className="flex items-center gap-1">
            <CircleNotch className="size-3 animate-spin" /> Đang gửi
          </span>
        )}

        {isStaff && message.localStatus === "failed" && (
          <span className="flex items-center gap-2 text-danger">
            <span className="flex items-center gap-1">
              <WarningCircle className="size-3.5" weight="fill" /> {message.localError ?? "Gửi lỗi"}
            </span>
            <button type="button" onClick={() => onRetry(message)} className="flex items-center gap-0.5 font-medium underline">
              <ArrowClockwise className="size-3" /> Gửi lại
            </button>
            <button type="button" onClick={() => onDiscard(message)} aria-label="Bỏ tin nhắn">
              <X className="size-3" />
            </button>
          </span>
        )}

        {isStaff && !message.localStatus &&
          (message.isRead ? (
            <span className="flex items-center gap-1 text-primary">
              <Checks className="size-3.5" /> Khách đã xem
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Check className="size-3.5" /> Đã gửi
            </span>
          ))}
      </div>
    </div>
  );
}

/* ---------- Ô nhập ---------- */

function MessageInput({ onSend, disabled }: { onSend: (content: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    const element = ref.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, INPUT_MAX_HEIGHT_PX)}px`;
  };

  const submit = () => {
    const content = value.trim();
    if (!content || disabled) return;
    onSend(content);
    setValue("");
    requestAnimationFrame(resize);
    ref.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing: đang gõ dấu tiếng Việt – Enter lúc này là chốt chữ, không gửi
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  };

  return (
    <div className="flex items-end gap-2 border-t border-border/60 p-4">
      <Textarea
        ref={ref}
        rows={1}
        value={value}
        maxLength={MESSAGE_MAX_LENGTH}
        disabled={disabled}
        placeholder="Nhập tin nhắn trả lời... (Enter để gửi, Shift + Enter xuống dòng)"
        aria-label="Nội dung tin nhắn trả lời"
        onChange={(event) => {
          setValue(event.target.value);
          resize();
        }}
        onKeyDown={onKeyDown}
        className="max-h-32 min-h-11 resize-none py-2.5"
      />
      <Button size="icon" disabled={disabled || !value.trim()} onClick={submit} aria-label="Gửi tin nhắn">
        <PaperPlaneRight className="size-5" weight="fill" />
      </Button>
    </div>
  );
}

/* ---------- Khung chat ---------- */

export default function ChatPane({ conversationId }: { conversationId: string }) {
  useJoinConversation(conversationId);

  const conversationQuery = useConversation(conversationId);
  const messagesQuery = useConversationMessages(conversationId);
  const markRead = useMarkConversationRead();
  const setStatus = useSetConversationStatus();
  const send = useSendAdminMessage(conversationId);
  const discard = useDiscardAdminMessage(conversationId);

  const conversation = conversationQuery.data;
  const messages = useMemo(() => flattenMessages(messagesQuery.data), [messagesQuery.data]);
  const unread = conversation?.unreadCount ?? 0;

  // Đang mở = đã đọc. Chạy lại mỗi khi có tin mới của khách (unread tăng) hoặc quay lại tab.
  const { mutate: markAsRead } = markRead;
  useEffect(() => {
    if (unread > 0 && document.visibilityState === "visible") markAsRead(conversationId);
  }, [unread, conversationId, markAsRead]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && unread > 0) markAsRead(conversationId);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [unread, conversationId, markAsRead]);

  /* Tự cuộn xuống tin mới; giữ vị trí khi tải tin cũ hơn */
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const firstIdRef = useRef<string | undefined>(undefined);
  const lastIdRef = useRef<string | undefined>(undefined);
  const heightRef = useRef(0);

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const firstId = messages[0]?.id;
    const last = messages.at(-1);
    const isFirst = lastIdRef.current === undefined;
    const prepended = !isFirst && firstId !== firstIdRef.current && last?.id === lastIdRef.current;

    if (prepended) {
      element.scrollTop += element.scrollHeight - heightRef.current;
    } else if (last?.id !== lastIdRef.current) {
      if (isFirst || stickRef.current || last?.senderRole === "admin") element.scrollTop = element.scrollHeight;
    }

    firstIdRef.current = firstId;
    lastIdRef.current = last?.id;
    heightRef.current = element.scrollHeight;
  }, [messages]);

  const handleRetry = useCallback((message: ChatMessage) => void send(message.content, message.id), [send]);
  const handleDiscard = useCallback((message: ChatMessage) => discard(message.id), [discard]);

  const toggleStatus = () => {
    if (!conversation) return;
    const next = conversation.status === "open" ? "closed" : "open";
    setStatus.mutate(
      { id: conversation.id, status: next },
      {
        onSuccess: () => toast.success(next === "closed" ? "Đã đóng cuộc hội thoại" : "Đã mở lại cuộc hội thoại"),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  if (conversationQuery.isError) {
    return (
      <ErrorState
        title="Không tải được cuộc hội thoại"
        error={conversationQuery.error}
        onRetry={() => void conversationQuery.refetch()}
        extra={
          <Link to={PATHS.messages} className="inline-flex h-10 items-center px-4 text-sm font-medium text-primary hover:underline">
            Về danh sách
          </Link>
        }
      />
    );
  }

  const isClosed = conversation?.status === "closed";

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Đầu khung: thông tin khách + hành động */}
      <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
        <Link
          to={PATHS.messages}
          aria-label="Quay lại danh sách"
          className="flex size-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted lg:hidden"
        >
          <ArrowLeft className="size-5" />
        </Link>

        {conversation ? (
          <>
            <UserAvatar src={conversation.user.avatar} name={conversation.user.name} className="size-10" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{conversation.user.name}</p>
              <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn("size-2 shrink-0 rounded-full", conversation.user.isOnline ? "bg-success" : "bg-muted-foreground/50")}
                />
                {conversation.user.isOnline ? "Đang online" : "Offline"} · {conversation.user.email}
              </p>
            </div>
            {isClosed && <Badge variant="muted">Đã đóng</Badge>}
            {unread > 0 && (
              <Button variant="outline" size="sm" onClick={() => markAsRead(conversationId)} disabled={markRead.isPending}>
                <Checks /> Đánh dấu đã đọc
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={toggleStatus} disabled={setStatus.isPending}>
              {isClosed ? <LockSimpleOpen /> : <LockSimple />}
              {isClosed ? "Mở lại" : "Đóng"}
            </Button>
          </>
        ) : (
          <Skeleton className="h-10 flex-1" />
        )}
      </div>

      {/* Lịch sử */}
      <div
        ref={scrollRef}
        onScroll={() => {
          const element = scrollRef.current;
          if (element) {
            stickRef.current = element.scrollHeight - element.scrollTop - element.clientHeight < STICK_THRESHOLD;
          }
        }}
        role="log"
        aria-live="polite"
        aria-label="Lịch sử trò chuyện"
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {messagesQuery.isPending && (
          <div role="status" aria-label="Đang tải tin nhắn" className="flex justify-center py-10">
            <CircleNotch className="size-6 animate-spin text-primary" />
          </div>
        )}

        {messagesQuery.isError && (
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">Không thể tải tin nhắn.</p>
            <Button variant="outline" size="sm" onClick={() => void messagesQuery.refetch()}>
              Thử lại
            </Button>
          </div>
        )}

        {messagesQuery.hasNextPage && (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              disabled={messagesQuery.isFetchingNextPage}
              onClick={() => void messagesQuery.fetchNextPage()}
            >
              {messagesQuery.isFetchingNextPage && <CircleNotch className="animate-spin" />}
              Xem tin nhắn cũ hơn
            </Button>
          </div>
        )}

        {messagesQuery.isSuccess && messages.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <ChatCircleDots className="size-10" weight="duotone" />
            <p className="text-sm">Chưa có tin nhắn nào.</p>
          </div>
        )}

        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const newDay = !previous || !isSameDayValue(previous.createdAt, message.createdAt);
          // Hiện tên người gửi khi đổi người gửi (admin A -> admin B cũng hiện) hoặc sang ngày mới
          const showName = newDay || previous.sender?.id !== message.sender?.id || previous.senderRole !== message.senderRole;

          return (
            <div key={message.id} className="space-y-3">
              {newDay && (
                <div className="flex justify-center">
                  <span className="rounded-full bg-muted px-3 py-0.5 text-xs text-muted-foreground">
                    {formatDayLabel(message.createdAt)}
                  </span>
                </div>
              )}
              <MessageBubble message={message} showName={showName} onRetry={handleRetry} onDiscard={handleDiscard} />
            </div>
          );
        })}
      </div>

      {/* Nhập tin / đã đóng */}
      {isClosed ? (
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border/60 p-4 text-sm text-muted-foreground">
          Cuộc hội thoại đã đóng. Khách nhắn lại sẽ tự mở.
          <Button size="sm" onClick={toggleStatus} disabled={setStatus.isPending}>
            <LockSimpleOpen /> Mở lại để trả lời
          </Button>
        </div>
      ) : (
        <MessageInput onSend={(content) => void send(content)} disabled={!messagesQuery.isSuccess || !conversation} />
      )}
    </div>
  );
}
