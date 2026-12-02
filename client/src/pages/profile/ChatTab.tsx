import { Navigate } from "react-router-dom";

import ChatPanel from "@/components/chat/ChatPanel";
import { SUPPORT_NAME } from "@/constants/chatConstant";
import { useAppSelector } from "@/redux/hooks";
import { selectUser } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";

/**
 * Tab "Tin nhắn" (/profile/chat, /profile/message chuyển hướng về đây): chat với Electro Support.
 * Cùng cấp với /profile/account, /profile/orders, /profile/coupons.
 */
export default function ChatTab() {
  const user = useAppSelector(selectUser);

  // Chưa có user thì để ProtectedRoute lo; admin trả lời ở trang quản trị nên không có trang này
  if (!user) return null;
  if (user.role !== "user") return <Navigate to={PATHS.profileAccount} replace />;

  return (
    <section aria-labelledby="chat-title" className="space-y-4">
      <div className="space-y-1">
        <h2 id="chat-title" className="text-xl font-bold text-gray-800">
          Trò chuyện với {SUPPORT_NAME}
        </h2>
        <p className="text-sm text-gray-600">
          Hỏi về đơn hàng, sản phẩm hay mã giảm giá. Lịch sử trò chuyện được lưu lại tại đây.
        </p>
      </div>

      <ChatPanel />
    </section>
  );
}
