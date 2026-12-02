import type { OtpSentResponse, VerifyEmailState } from "@/types/auth";

export const OTP_LENGTH = 6;

/**
 * Đổi thời lượng (giây) server trả về thành mốc thời gian tuyệt đối.
 * Chỉ gọi trong event handler / callback (không gọi lúc render) vì dùng Date.now().
 */
export const buildVerifyState = (
  email: string,
  { expiresIn, resendAfter }: Pick<OtpSentResponse, "expiresIn" | "resendAfter">,
): VerifyEmailState => {
  const now = Date.now();
  return {
    email,
    expiresAt: expiresIn ? now + expiresIn * 1000 : null,
    resendAt: now + resendAfter * 1000,
  };
};
