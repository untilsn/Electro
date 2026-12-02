import type { UserProfile } from "@/redux/slices/userSlice";

export interface LoginPayload {
  email: string;
  password: string;
}

/** Khớp với validator của server: `name` (không phải fullName) */
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyAccountPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface VerifyResetOtpResponse {
  success: boolean;
  message: string;
  /** Token ngắn hạn (10 phút) dùng để đặt mật khẩu mới */
  reset_token: string;
}

export interface ResetPasswordPayload {
  reset_token: string;
  new_password: string;
}

/** Response của POST /auth/login và POST /auth/refresh-token */
export interface AuthResponse {
  success: boolean;
  message: string;
  access_token: string;
  user: UserProfile;
}

/** Response của register / resend-otp / forgot-password: thời lượng (giây) để hiện đồng hồ đếm ngược */
export interface OtpSentResponse {
  success: boolean;
  message: string;
  email: string;
  /** OTP còn hiệu lực bao lâu (giây); null nếu không biết (đang dùng mã gửi trước đó) */
  expiresIn: number | null;
  /** Bao lâu nữa được bấm "Gửi lại" (giây) */
  resendAfter: number;
}

/** State truyền qua router sang trang nhập OTP (giữ nguyên khi reload nhờ history state) */
export interface VerifyEmailState {
  email: string;
  /** Mốc thời gian (ms) OTP hết hạn; null nếu không biết */
  expiresAt: number | null;
  /** Mốc thời gian (ms) được phép gửi lại */
  resendAt: number;
}

/** Tin nhắn popup Google báo về cửa sổ chính (qua BroadcastChannel) */
export interface GoogleAuthMessage {
  status: "success" | "error";
  /** Mã lỗi server trả về trong URL (vd EMAIL_USES_PASSWORD) */
  code?: string;
}
