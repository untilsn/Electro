/**
 * Cấu hình OTP – chỉnh các con số ở đây, không cần sửa logic.
 */
export const OTP_LENGTH = 6;

/** OTP hết hạn sau 5 phút */
export const OTP_TTL_SECONDS = 5 * 60;

/** Số lần nhập sai tối đa cho mỗi mã OTP; vượt quá là mã bị khóa, phải xin mã mới */
export const OTP_MAX_ATTEMPTS = 5;

/** Phải chờ tối thiểu bấy nhiêu giây giữa hai lần gửi OTP */
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

/** Trong mỗi cửa sổ thời gian dưới đây, mỗi tài khoản chỉ được gửi tối đa bấy nhiêu mã */
export const OTP_MAX_SENDS_PER_WINDOW = 5;
export const OTP_SEND_WINDOW_SECONDS = 60 * 60;
