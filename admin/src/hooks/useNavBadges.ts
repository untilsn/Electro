import { useUnreadSummary } from "@/hooks/useConversations";
import { usePendingOrderCount } from "@/hooks/useOrders";

/** Số đếm trên menu sidebar: đơn chờ xác nhận + số cuộc trò chuyện có tin chưa đọc */
export const useNavBadges = (): Record<"orders" | "messages", number> => {
  const { data: pendingOrders } = usePendingOrderCount();
  const { data: unread } = useUnreadSummary();

  return { orders: pendingOrders ?? 0, messages: unread?.conversations ?? 0 };
};
