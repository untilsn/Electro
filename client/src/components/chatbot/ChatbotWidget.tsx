import { useState } from "react";
import { Sparkle, X } from "@phosphor-icons/react";

import { CHATBOT_NAME } from "@/constants/chatbotConstant";
import { useChatbotEnabled } from "@/hooks/useChatbot";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeChat, selectChatOpen } from "@/redux/slices/chatSlice";
import { selectUser } from "@/redux/slices/userSlice";

import ChatbotWindow from "./ChatbotWindow";

/**
 * Chatbot AI tư vấn sản phẩm – gắn một lần ở MainLayout.
 *  - Nút tròn tối màu, nằm ngay trên nút chat với nhân viên (ChatLauncher) để không chồng nhau.
 *  - Chỉ hiện khi server bật chatbot (có ANTHROPIC_API_KEY).
 *  - Khách chưa đăng nhập vẫn dùng được; đăng nhập thì tra được đơn hàng của mình.
 *  - Mở chatbot thì thu nhỏ hộp chat nhân viên (và ngược lại: hộp nhân viên mở thì chatbot tạm ẩn)
 *    vì hai hộp nằm cùng một góc màn hình.
 */
export default function ChatbotWidget() {
  const dispatch = useAppDispatch();
  const enabled = useChatbotEnabled();
  const user = useAppSelector(selectUser);
  const supportChatOpen = useAppSelector(selectChatOpen);

  const [wantsOpen, setWantsOpen] = useState(false);
  // Chỉ dựng hộp chat sau lần mở đầu tiên (đỡ tốn tài nguyên), rồi giữ lại để không mất hội thoại
  const [hasOpened, setHasOpened] = useState(false);

  if (!enabled) return null;

  const isOpen = wantsOpen && !supportChatOpen;

  const toggle = () => {
    if (isOpen) {
      setWantsOpen(false);
      return;
    }
    dispatch(closeChat());
    setWantsOpen(true);
    setHasOpened(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={isOpen ? `Thu nhỏ ${CHATBOT_NAME}` : `Mở ${CHATBOT_NAME}`}
        aria-expanded={isOpen}
        className={cn(
          "fixed right-3.5 bottom-33 z-40 flex size-12 items-center justify-center rounded-full bg-gray-800 text-primary shadow-md transition-all duration-300 outline-none hover:-translate-y-0.5 hover:bg-gray-700 focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:right-5.5 sm:bottom-35",
          // Trên điện thoại hộp chat phủ gần hết màn hình: ẩn nút để khỏi đè lên
          isOpen && "max-sm:hidden",
        )}
      >
        {isOpen ? (
          <X className="size-6" weight="bold" aria-hidden="true" />
        ) : (
          <Sparkle className="size-6" weight="fill" aria-hidden="true" />
        )}
      </button>

      {hasOpened && (
        // key: đổi tài khoản (đăng nhập/đăng xuất) thì dựng lại -> mỗi tài khoản một hội thoại riêng
        <ChatbotWindow
          key={user?.id ?? "guest"}
          userId={user?.id ?? "guest"}
          visible={isOpen}
          onMinimize={() => setWantsOpen(false)}
        />
      )}
    </>
  );
}
