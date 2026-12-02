import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { authApi } from "@/api/authApi";
import { useAppDispatch } from "@/redux/hooks";
import { setCredentials } from "@/redux/slices/userSlice";
import { PATHS } from "@/routers/paths";
import type { OtpSentResponse } from "@/types/auth";
import { getErrorMessage } from "@/utils/error";
import { buildVerifyState } from "@/utils/otp";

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
