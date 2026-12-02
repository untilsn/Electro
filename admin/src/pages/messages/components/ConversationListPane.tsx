import { useState } from "react";
import { ChatCircleDots, CircleNotch } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { EmptyState, ErrorState } from "@/components/common/EmptyState";
import SearchInput from "@/components/common/SearchInput";
import UserAvatar from "@/components/common/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useConversations } from "@/hooks/useConversations";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { Conversation, ConversationStatusFilter } from "@/types/chat";
import { formatMessageTime, formatDayLabel, isSameDayValue } from "@/utils/chatFormat";

const PAGE_SIZE = 20;
const MAX_LIMIT = 100;

const FILTERS: { value: ConversationStatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "open", label: "Đang mở" },
  { value: "closed", label: "Đã đóng" },
];

/** Hôm nay: giờ; ngày khác: "Hôm qua" / dd/MM/yyyy */
const formatListTime = (value: string) =>
  isSameDayValue(value, new Date()) ? formatMessageTime(value) : formatDayLabel(value);

const previewOf = (conversation: Conversation) => {
  const last = conversation.lastMessage;
  if (!last) return "";
  const prefix = last.senderRole === "admin" ? `${last.senderName ?? "Support"}: ` : "";
  return `${prefix}${last.content}`;
};

function ConversationItem({ conversation, active }: { conversation: Conversation; active: boolean }) {
  const { user, unreadCount, lastMessage } = conversation;

  return (
    <Link
      to={PATHS.messageDetail(conversation.id)}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex items-center gap-3 px-4 py-3 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-inset",
        active ? "bg-accent" : "hover:bg-muted",
      )}
    >
      <span className="relative shrink-0">
        <UserAvatar src={user.avatar} name={user.name} className="size-11 text-base" />
        {user.isOnline && (
          <span
            title="Đang online"
            className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-success"
          />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={cn("truncate text-sm", unreadCount > 0 ? "font-semibold" : "font-medium")}>{user.name}</p>
          {lastMessage && (
            <time dateTime={lastMessage.createdAt} className="shrink-0 text-xs text-muted-foreground">
              {formatListTime(lastMessage.createdAt)}
            </time>
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p
            className={cn(
              "truncate text-sm",
              unreadCount > 0 ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {previewOf(conversation)}
          </p>
          <span className="flex shrink-0 items-center gap-1.5">
            {conversation.status === "closed" && <Badge variant="muted">Đã đóng</Badge>}
            {unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} tin chưa đọc`}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-xs font-semibold text-secondary-foreground"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Cột trái: tìm kiếm + lọc + danh sách conversation (cập nhật realtime) */
export default function ConversationListPane({ activeId }: { activeId?: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ConversationStatusFilter>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const { data, isPending, isError, error, refetch, isFetching } = useConversations({
    search,
    status,
    unreadOnly,
    limit,
  });

  const total = data?.pagination.total ?? 0;
  const items = data?.items ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 border-b border-border/60 p-4">
        <SearchInput
          value={search}
          onSearch={(keyword) => {
            setSearch(keyword);
            setLimit(PAGE_SIZE);
          }}
          placeholder="Tìm theo tên hoặc email..."
          aria-label="Tìm cuộc hội thoại theo tên hoặc email"
          className="min-w-0"
        />

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc cuộc hội thoại">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={status === value}
              onClick={() => {
                setStatus(value);
                setLimit(PAGE_SIZE);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                status === value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
              {data && value === "all" && ` (${data.summary.total})`}
              {data && value === "open" && ` (${data.summary.open})`}
              {data && value === "closed" && ` (${data.summary.closed})`}
            </button>
          ))}

          <button
            type="button"
            aria-pressed={unreadOnly}
            onClick={() => {
              setUnreadOnly((value) => !value);
              setLimit(PAGE_SIZE);
            }}
            className={cn(
              "ml-auto rounded-full px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
              unreadOnly ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            Chưa đọc{data ? ` (${data.summary.unread})` : ""}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isPending && (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
          </div>
        )}

        {isError && <ErrorState title="Không tải được danh sách" error={error} onRetry={() => void refetch()} />}

        {data && items.length === 0 && (
          <EmptyState
            icon={ChatCircleDots}
            title={search || unreadOnly || status !== "all" ? "Không có cuộc hội thoại phù hợp" : "Chưa có tin nhắn nào"}
            description={
              search || unreadOnly || status !== "all"
                ? "Thử đổi từ khóa hoặc bộ lọc."
                : "Tin nhắn từ khách hàng sẽ xuất hiện ở đây."
            }
          />
        )}

        {items.length > 0 && (
          <ul className="divide-y divide-border/60">
            {items.map((conversation) => (
              <li key={conversation.id}>
                <ConversationItem conversation={conversation} active={conversation.id === activeId} />
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && items.length < total && (
          <div className="flex justify-center p-4">
            {limit < MAX_LIMIT ? (
              <Button variant="outline" size="sm" disabled={isFetching} onClick={() => setLimit((v) => Math.min(v + PAGE_SIZE, MAX_LIMIT))}>
                {isFetching && <CircleNotch className="animate-spin" />}
                Tải thêm
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">Dùng ô tìm kiếm để thu hẹp danh sách.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
