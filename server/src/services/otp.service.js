import {
  OTP_MAX_ATTEMPTS,
  OTP_MAX_SENDS_PER_WINDOW,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_SEND_WINDOW_SECONDS,
  OTP_TTL_SECONDS,
} from "../config/otp.config.js";
import {
  renderPasswordResetEmail,
  renderVerifyEmail,
} from "../mail/emailTemplates.js";
import Otp from "../models/otp.model.js";
import AppError from "../utils/error.util.js";
import sendEmail from "../utils/mailer.util.js";
import { generateOtpCode, hashOtp, isSameHash } from "../utils/otp.util.js";

const COOLDOWN_MS = OTP_RESEND_COOLDOWN_SECONDS * 1000;
const WINDOW_MS = OTP_SEND_WINDOW_SECONDS * 1000;

/** Mỗi loại OTP dùng 1 tiêu đề + 1 template email riêng */
const OTP_EMAILS = {
  verify_email: {
    subject: "Electro - Mã OTP xác minh tài khoản",
    render: renderVerifyEmail,
  },
  reset_password: {
    subject: "Electro - Mã OTP đặt lại mật khẩu",
    render: renderPasswordResetEmail,
  },
};

/** Thông tin thời gian trả về cho client để hiển thị đồng hồ đếm ngược */
export const otpTimings = () => ({
  expiresIn: OTP_TTL_SECONDS,
  resendAfter: OTP_RESEND_COOLDOWN_SECONDS,
});

const toSeconds = (ms) => Math.max(1, Math.ceil(ms / 1000));

const formatWait = (seconds) =>
  seconds > 90 ? `${Math.ceil(seconds / 60)} phút` : `${seconds} giây`;

const rateLimitError = (existing, now) => {
  // Hết lượt gửi trong cửa sổ hiện tại
  if (existing.sendCount >= OTP_MAX_SENDS_PER_WINDOW) {
    const retryAfter = toSeconds(
      existing.windowStartedAt.getTime() + WINDOW_MS - now,
    );
    return new AppError(
      429,
      `Bạn đã yêu cầu mã quá nhiều lần. Vui lòng thử lại sau ${formatWait(retryAfter)}.`,
      { code: "OTP_RATE_LIMITED", retryAfter },
    );
  }

  // Còn trong thời gian chờ giữa 2 lần gửi
  const retryAfter = toSeconds(existing.lastSentAt.getTime() + COOLDOWN_MS - now);
  return new AppError(
    429,
    `Vui lòng đợi ${formatWait(retryAfter)} trước khi yêu cầu mã mới.`,
    { code: "OTP_COOLDOWN", retryAfter },
  );
};

/**
 * Tạo OTP mới và gửi email cho user.
 *  - Cooldown giữa 2 lần gửi + giới hạn số lần gửi trong 1 giờ (chống spam email).
 *  - Mỗi lần gửi mã cũ bị thay thế và bộ đếm nhập sai được reset.
 *  - Việc "giành quyền gửi" là 1 thao tác nguyên tử, nên bắn nhiều request song song cũng chỉ gửi được 1 email.
 *
 * @throws AppError 429 nếu gửi quá nhanh / quá nhiều, 500 nếu gửi email thất bại
 */
export const sendOtp = async ({ user, type }) => {
  const template = OTP_EMAILS[type];
  if (!template) throw new Error(`Loại OTP không hợp lệ: ${type}`);

  const now = Date.now();
  const nowDate = new Date(now);
  const userId = user._id;

  const code = generateOtpCode();
  const fields = {
    codeHash: hashOtp(userId, type, code),
    expiresAt: new Date(now + OTP_TTL_SECONDS * 1000),
    attempts: 0,
    lastSentAt: nowDate,
    purgeAt: new Date(now + WINDOW_MS),
  };

  // Qua cửa sổ 1 giờ thì reset bộ đếm số lần gửi
  await Otp.updateOne(
    { userId, type, windowStartedAt: { $lte: new Date(now - WINDOW_MS) } },
    { $set: { sendCount: 0, windowStartedAt: nowDate } },
  );

  // Chỉ cập nhật được khi đã hết cooldown và chưa vượt số lần gửi cho phép
  let otpDoc = await Otp.findOneAndUpdate(
    {
      userId,
      type,
      lastSentAt: { $lte: new Date(now - COOLDOWN_MS) },
      sendCount: { $lt: OTP_MAX_SENDS_PER_WINDOW },
    },
    { $set: fields, $inc: { sendCount: 1 } },
    { new: true },
  );

  if (!otpDoc) {
    const existing = await Otp.findOne({ userId, type });
    if (existing) throw rateLimitError(existing, now);

    // Lần gửi đầu tiên
    try {
      otpDoc = await Otp.create({
        userId,
        type,
        ...fields,
        sendCount: 1,
        windowStartedAt: nowDate,
      });
    } catch (error) {
      // Có request khác vừa tạo trước (đua song song) -> coi như đang trong cooldown
      if (error?.code === 11000) {
        throw new AppError(
          429,
          `Vui lòng đợi ${formatWait(OTP_RESEND_COOLDOWN_SECONDS)} trước khi yêu cầu mã mới.`,
          { code: "OTP_COOLDOWN", retryAfter: OTP_RESEND_COOLDOWN_SECONDS },
        );
      }
      throw error;
    }
  }

  try {
    await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.render({
        email: user.email,
        otp: code,
        expiresInMinutes: Math.round(OTP_TTL_SECONDS / 60),
      }),
    });
  } catch {
    // Email không đi được: hoàn lại lượt gửi và vô hiệu hóa mã vừa tạo để người dùng thử lại ngay
    await Otp.updateOne(
      { _id: otpDoc._id, lastSentAt: nowDate },
      {
        $set: { lastSentAt: new Date(0), expiresAt: new Date(0) },
        $inc: { sendCount: -1 },
      },
    );
    throw new AppError(
      500,
      "Không thể gửi email chứa mã OTP. Vui lòng thử lại sau.",
    );
  }

  return otpTimings();
};

/**
 * Kiểm tra OTP người dùng nhập. Đúng thì mã bị xóa (chỉ dùng được 1 lần).
 *
 * Mỗi lần kiểm tra TRƯỚC TIÊN tăng bộ đếm bằng 1 thao tác nguyên tử rồi mới so khớp,
 * nên dù kẻ tấn công bắn song song bao nhiêu request cũng chỉ thử được tối đa OTP_MAX_ATTEMPTS mã.
 *
 * @throws AppError 400 (sai / hết hạn), 429 (nhập sai quá nhiều lần)
 */
export const verifyOtpCode = async ({ userId, type, otp }) => {
  const now = new Date();

  const otpDoc = await Otp.findOneAndUpdate(
    {
      userId,
      type,
      expiresAt: { $gt: now },
      attempts: { $lt: OTP_MAX_ATTEMPTS },
    },
    { $inc: { attempts: 1 } },
    { new: true },
  );

  if (!otpDoc) {
    const existing = await Otp.findOne({ userId, type });

    if (existing && existing.expiresAt > now && existing.attempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError(
        429,
        "Bạn đã nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới.",
        { code: "OTP_LOCKED" },
      );
    }

    throw new AppError(
      400,
      "Mã OTP đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu mã mới.",
      { code: "OTP_EXPIRED" },
    );
  }

  if (!isSameHash(otpDoc.codeHash, hashOtp(userId, type, otp))) {
    const attemptsLeft = OTP_MAX_ATTEMPTS - otpDoc.attempts;

    if (attemptsLeft <= 0) {
      throw new AppError(
        429,
        "Bạn đã nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới.",
        { code: "OTP_LOCKED" },
      );
    }

    throw new AppError(
      400,
      `Mã OTP không đúng. Bạn còn ${attemptsLeft} lần thử.`,
      { code: "OTP_INVALID", attemptsLeft },
    );
  }

  await Otp.deleteOne({ _id: otpDoc._id });
};

/** Xóa toàn bộ OTP của user theo loại (dùng sau khi hoàn tất xác minh / đổi mật khẩu) */
export const clearOtps = (userId, type) => Otp.deleteMany({ userId, type });
