/** Kênh BroadcastChannel để trang callback (trong popup) báo kết quả về cửa sổ chính cùng origin */
export const GOOGLE_AUTH_CHANNEL = "electro-google-auth";

/** Tên cửa sổ popup: trang callback dựa vào đây để biết mình đang chạy trong popup */
export const GOOGLE_POPUP_NAME = "electro-google-oauth";

export const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  EMAIL_USES_PASSWORD:
    "Email này đã đăng ký bằng mật khẩu. Vui lòng đăng nhập bằng email và mật khẩu.",
  ACCOUNT_BANNED: "Tài khoản của bạn đã bị khóa.",
  GOOGLE_NO_EMAIL: "Tài khoản Google không có email hợp lệ.",
  GOOGLE_CANCELLED: "Bạn đã hủy đăng nhập bằng Google.",
  GOOGLE_STATE_INVALID: "Phiên đăng nhập Google đã hết hạn, vui lòng thử lại.",
  GOOGLE_NOT_CONFIGURED: "Đăng nhập bằng Google hiện chưa khả dụng.",
  GOOGLE_FAILED: "Đăng nhập bằng Google thất bại, vui lòng thử lại.",
};

export const getGoogleErrorMessage = (code?: string) =>
  (code && GOOGLE_ERROR_MESSAGES[code]) || GOOGLE_ERROR_MESSAGES.GOOGLE_FAILED;
