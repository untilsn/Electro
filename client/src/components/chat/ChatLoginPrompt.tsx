import { LockKey } from "@phosphor-icons/react";
import { Link, useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hooks";
import { closeChat } from "@/redux/slices/chatSlice";
import { PATHS } from "@/routers/paths";

import ChatHeader from "./ChatHeader";

/** Khách chưa đăng nhập bấm nút chat: mời đăng nhập (chat chỉ dành cho tài khoản đã đăng nhập) */
export default function ChatLoginPrompt() {
  const dispatch = useAppDispatch();
  const location = useLocation();

  return (
    <section
      role="dialog"
      aria-label="Đăng nhập để chat với Electro Support"
      className="fixed inset-x-3 bottom-3 z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-36 sm:w-96"
    >
      <ChatHeader onMinimize={() => dispatch(closeChat())} />

      <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
        <LockKey className="size-10 text-gray-400" weight="duotone" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-gray-800">Đăng nhập để bắt đầu trò chuyện</p>
          <p className="text-sm text-gray-600">
            Bạn cần đăng nhập để nhắn tin với bộ phận hỗ trợ của Electro.
          </p>
        </div>
        <Button asChild size="lg" onClick={() => dispatch(closeChat())}>
          <Link to={PATHS.login} state={{ from: location }}>
            Đăng nhập
          </Link>
        </Button>
      </div>
    </section>
  );
}
