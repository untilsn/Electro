import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { authApi } from "@/api/authApi";
import { AUTH_ENDPOINTS } from "@/api/endpoints";
import {
  getGoogleErrorMessage,
  GOOGLE_AUTH_CHANNEL,
  GOOGLE_POPUP_NAME,
} from "@/constants/authConstant";
import { refreshSession } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";
import {
  clearUser,
  selectIsAuthenticated,
  selectUser,
  setCredentials,
} from "@/redux/slices/userSlice";
import { resetWishlist } from "@/redux/slices/wishlistSlice";
import { PATHS } from "@/routers/paths";
import type { GoogleAuthMessage, OtpSentResponse } from "@/types/auth";
import { getErrorMessage } from "@/utils/error";
import { buildVerifyState } from "@/utils/otp";

/* =========================================================
   Toàn bộ hook liên quan đến xác thực nằm trong file này:
   - useAuth          : trạng thái đăng nhập hiện tại + đăng xuất
   - useLogin ...     : các thao tác của khách (đăng nhập, đăng ký, quên mật khẩu, Google)
   ========================================================= */

/** Người dùng hiện tại + đăng xuất (dùng ở header, menu...) */
export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Server lỗi vẫn đăng xuất phía client
    }

    dispatch(clearUser());
    dispatch(clearCart());
    dispatch(resetWishlist());
    queryClient.clear();

    toast.success("Đã đăng xuất");
    navigate(PATHS.login, { replace: true });
  }, [dispatch, navigate]);

  return { user, isAuthenticated, logout };
};

/**
 * Đăng nhập xong chỉ cần lưu credentials: GuestRoute thấy đã đăng nhập sẽ tự chuyển
 * về trang trước đó (state.from) hoặc trang chủ.
 *
 * Tài khoản chưa xác minh: server trả 403 + code `ACCOUNT_NOT_VERIFIED` (và đã gửi OTP mới)
 * -> chuyển sang trang nhập OTP.
 */
export const useLogin = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ access_token, user }) => {
      dispatch(setCredentials({ profile: user, accessToken: access_token }));
      toast.success(`Chào mừng ${user.name} quay trở lại!`);
    },
    onError: (error) => {
      if (isAxiosError<Partial<OtpSentResponse> & { code?: string }>(error)) {
        const data = error.response?.data;
        if (error.response?.status === 403 && data?.code === "ACCOUNT_NOT_VERIFIED" && data.email) {
          toast(data.message ?? "Vui lòng xác minh email để tiếp tục");
          navigate(PATHS.verifyEmail, {
            state: buildVerifyState(data.email, {
              expiresIn: data.expiresIn ?? null,
              resendAfter: data.resendAfter ?? 0,
            }),
          });
          return;
        }
      }
      toast.error(getErrorMessage(error, "Đăng nhập thất bại"));
    },
  });
};

/** Đăng ký xong server đã gửi OTP -> chuyển sang trang nhập mã */
export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      toast.success("Đã gửi mã xác minh tới email của bạn");
      navigate(PATHS.verifyEmail, {
        replace: true,
        state: buildVerifyState(data.email, data),
      });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Đăng ký thất bại")),
  });
};

/** Gửi OTP quên mật khẩu xong -> chuyển sang trang nhập OTP / đặt mật khẩu mới */
export const useForgotPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (data) => {
      toast.success("Nếu email tồn tại, mã OTP đã được gửi tới hộp thư của bạn");
      navigate(PATHS.resetPassword, { state: buildVerifyState(data.email, data) });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể gửi mã, vui lòng thử lại")),
  });
};

const POPUP_WIDTH = 500;
const POPUP_HEIGHT = 640;

/** Mở popup ở giữa cửa sổ hiện tại; trả về null nếu trình duyệt chặn */
const openCenteredPopup = (url: string) => {
  const left = window.screenX + (window.outerWidth - POPUP_WIDTH) / 2;
  const top = window.screenY + (window.outerHeight - POPUP_HEIGHT) / 2;
  return window.open(
    url,
    GOOGLE_POPUP_NAME,
    `width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top},popup=yes`,
  );
};

/**
 * Đăng nhập / đăng ký bằng Google trong popup (dùng chung cho cả hai trang vì Google tự tạo
 * tài khoản nếu chưa có).
 *
 * Luồng: popup -> Google -> server (set cookie refresh token) -> trang /auth/google/callback của client
 * -> báo về đây qua BroadcastChannel -> gọi refreshSession() lấy access token + user -> về trang chủ.
 */
export const useGoogleLogin = () => {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  // Rời trang khi popup đang mở: dọn listener
  useEffect(() => () => stopRef.current?.(), []);

  const startGoogleLogin = useCallback(() => {
    if (stopRef.current) return; // popup đang mở

    const baseUrl = String(import.meta.env.VITE_BACKEND_URL).replace(/\/+$/, "");
    const popup = openCenteredPopup(`${baseUrl}${AUTH_ENDPOINTS.google}`);
    if (!popup) {
      toast.error("Trình duyệt đang chặn cửa sổ bật lên. Hãy cho phép popup rồi thử lại.");
      return;
    }

    const channel = new BroadcastChannel(GOOGLE_AUTH_CHANNEL);
    let poll = 0;
    let graceTimer = 0;

    const stop = () => {
      window.clearInterval(poll);
      window.clearTimeout(graceTimer);
      channel.close();
      stopRef.current = null;
      setIsPending(false);
    };

    channel.onmessage = async (event: MessageEvent<GoogleAuthMessage>) => {
      stop();

      if (event.data.status !== "success") {
        toast.error(getGoogleErrorMessage(event.data.code));
        return;
      }

      try {
        await refreshSession(); // cookie đã được set ở popup -> lấy access token + user vào Redux
        toast.success("Đăng nhập bằng Google thành công!");
        navigate(PATHS.home, { replace: true });
      } catch {
        toast.error(getGoogleErrorMessage());
      }
    };

    // Người dùng tự đóng popup giữa chừng -> mở lại nút. Chờ thêm 1s phòng khi tin nhắn cuối chưa tới.
    poll = window.setInterval(() => {
      if (!popup.closed) return;
      window.clearInterval(poll);
      graceTimer = window.setTimeout(stop, 1000);
    }, 500);

    stopRef.current = stop;
    setIsPending(true);
  }, [navigate]);

  return { startGoogleLogin, isPending };
};
