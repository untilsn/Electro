import { useEffect } from "react";
import { useMatch } from "react-router-dom";

import { useChatRealtime } from "@/hooks/useChat";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeChat, selectChatOpen } from "@/redux/slices/chatSlice";
import { selectUser } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";

import ChatLauncher from "./ChatLauncher";
import ChatLoginPrompt from "./ChatLoginPrompt";
import ChatWindow from "./ChatWindow";

/**
 * Chat nổi với Electro Support – gắn một lần ở MainLayout.
 *  - Khách chưa đăng nhập: nút chat mời đăng nhập.
 *  - role `user`: chat realtime với Support.
 *  - role `admin`: không hiện (admin trả lời ở trang quản trị).
 *  - Đang ở trang /profile/chat: ẩn (đã có khung chat đầy đủ trong trang; kết nối realtime vẫn chạy ở hook bên dưới).
 */
export default function ChatWidget() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isOpen = useAppSelector(selectChatOpen);
  const onChatPage = useMatch(PATHS.profileChat) !== null;

  useChatRealtime(); // tự bỏ qua nếu không phải role `user`

  // Vào trang chat thì thu nhỏ hộp nổi, để rời trang không bất ngờ bật lại hai khung chat cùng lúc
  useEffect(() => {
    if (onChatPage) dispatch(closeChat());
  }, [onChatPage, dispatch]);

  if (user?.role === "admin" || onChatPage) return null;

  return (
    <>
      <ChatLauncher />
      {isOpen && (user ? <ChatWindow /> : <ChatLoginPrompt />)}
    </>
  );
}
