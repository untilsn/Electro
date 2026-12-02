import { axiosClient } from "@/lib/axios";
import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  OtpSentResponse,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  VerifyAccountPayload,
  VerifyResetOtpResponse,
} from "@/types/auth";

import { AUTH_ENDPOINTS } from "./endpoints";

export const authApi = {
  login: (payload: LoginPayload) =>
    axiosClient.post<AuthResponse>(AUTH_ENDPOINTS.login, payload).then((res) => res.data),

  /** Tạo tài khoản và gửi OTP xác minh qua email */
  register: (payload: RegisterPayload) =>
    axiosClient.post<OtpSentResponse>(AUTH_ENDPOINTS.register, payload).then((res) => res.data),

  /** Nhập OTP 6 số để kích hoạt tài khoản */
  verifyAccount: (payload: VerifyAccountPayload) =>
    axiosClient
      .post<{ success: boolean; message: string }>(AUTH_ENDPOINTS.verifyAccount, payload)
      .then((res) => res.data),

  resendOtp: (payload: ResendOtpPayload) =>
    axiosClient.post<OtpSentResponse>(AUTH_ENDPOINTS.resendOtp, payload).then((res) => res.data),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    axiosClient
      .post<OtpSentResponse>(AUTH_ENDPOINTS.forgotPassword, payload)
      .then((res) => res.data),

  /** Bước 2 quên mật khẩu: đổi OTP lấy reset_token */
  verifyResetOtp: (payload: VerifyAccountPayload) =>
    axiosClient
      .post<VerifyResetOtpResponse>(AUTH_ENDPOINTS.verifyResetOtp, payload)
      .then((res) => res.data),

  /** Bước 3 quên mật khẩu: đặt mật khẩu mới bằng reset_token */
  resetPassword: (payload: ResetPasswordPayload) =>
    axiosClient
      .post<{ success: boolean; message: string }>(AUTH_ENDPOINTS.resetPassword, payload)
      .then((res) => res.data),

  logout: () => axiosClient.post(AUTH_ENDPOINTS.logout),
};
