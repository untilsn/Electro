import { useEffect, useRef } from "react";
import { CircleNotch } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  getGoogleErrorMessage,
  GOOGLE_AUTH_CHANNEL,
  GOOGLE_POPUP_NAME,
} from "@/constants/authConstant";
import { refreshSession } from "@/lib/axios";
import { PATHS } from "@/routers/paths";
import type { GoogleAuthMessage } from "@/types/auth";

/**
 * Trang server chuyển hướng tới sau khi xử lý xong Google OAuth: /auth/google/callback?status=...
 *
 * - Chạy trong popup (window.name do useGoogleLogin đặt): báo kết quả về cửa sổ chính rồi tự đóng.
 * - Mở thẳng (vd popup bị chặn rồi điều hướng cả trang): tự hoàn tất đăng nhập và về trang chủ.
 */
export default function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const handled = useRef(false); // StrictMode chạy effect 2 lần ở dev

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const message: GoogleAuthMessage = {
      status: params.get("status") === "success" ? "success" : "error",
      code: params.get("error") ?? undefined,
    };

    if (window.name === GOOGLE_POPUP_NAME) {
      const channel = new BroadcastChannel(GOOGLE_AUTH_CHANNEL);
      channel.postMessage(message);
      channel.close();
      window.close();
      return;
    }

    if (message.status === "success") {
      refreshSession()
        .then(() => {
          toast.success("Đăng nhập bằng Google thành công!");
          navigate(PATHS.home, { replace: true });
        })
        .catch(() => {
          toast.error(getGoogleErrorMessage());
          navigate(PATHS.login, { replace: true });
        });
    } else {
      toast.error(getGoogleErrorMessage(message.code));
      navigate(PATHS.login, { replace: true });
    }
  }, [params, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-sm text-gray-500">
      <CircleNotch className="size-6 animate-spin text-primary" aria-hidden="true" />
      Đang hoàn tất đăng nhập... Bạn có thể đóng cửa sổ này nếu nó không tự đóng.
    </div>
  );
}
