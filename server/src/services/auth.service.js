import crypto from "node:crypto";
import User from "../models/user.model.js";
import AppError from "../utils/error.util.js";
import { grantWelcomeCoupons } from "./coupon.service.js";
import { comparePassword, hashPassword } from "../utils/hashPassword.util.js";
import {
  generateAccessToken,
  generateActionToken,
  generateRefreshToken,
  verifyActionToken,
  verifyRefreshToken,
} from "../utils/jwt.util.js";
import {
  clearOtps,
  otpTimings,
  sendOtp,
  verifyOtpCode,
} from "./otp.service.js";

/**
 * "Dấu vân tay" của mật khẩu hiện tại, nhúng vào reset_token.
 * Đổi mật khẩu xong dấu vân tay đổi -> token cũ không dùng lại được.
 * Dùng SHA-256 để không lộ bất kỳ phần nào của hash bcrypt trong JWT.
 */
const passwordFingerprint = (user) =>
  crypto.createHash("sha256").update(user.password).digest("hex").slice(0, 16);

/** Thông tin user trả về cho client (tuyệt đối không kèm password) */
const toUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
});

/*
Register service
Tạo tài khoản (chưa kích hoạt) rồi gửi OTP xác minh qua email.
*/
export const registerUser = async (name, email, password) => {
  const hashedPassword = await hashPassword(password);
  let user = await User.findOne({ email });

  if (user) {
    // Email đã đăng ký và đã kích hoạt (kể cả tài khoản Google)
    if (user.loginMethod === "google") {
      throw new AppError(
        409,
        "Email này đã đăng ký bằng Google. Vui lòng chọn Đăng nhập bằng Google.",
      );
    }
    if (user.isAccountVerify) {
      throw new AppError(409, "Email đã được sử dụng cho tài khoản khác.");
    }

    // Tài khoản cũ chưa xác minh -> cho đăng ký lại: ghi đè thông tin mới.
    // Gửi OTP trước (có thể bị chặn bởi giới hạn gửi), thành công mới lưu.
    user.name = name;
    user.password = hashedPassword;
    const timings = await sendOtp({ user, type: "verify_email" });
    await user.save();

    return { email: user.email, ...timings };
  }

  user = await User.create({
    name,
    email,
    password: hashedPassword,
    loginMethod: "email",
  });

  try {
    const timings = await sendOtp({ user, type: "verify_email" });
    return { email: user.email, ...timings };
  } catch (error) {
    // Không gửi được email thì không giữ tài khoản "mồ côi";
    // người dùng đăng ký lại bằng email này vẫn được (nhánh tài khoản chưa xác minh ở trên).
    await User.deleteOne({ _id: user._id });
    throw error;
  }
};

/*
Login service
*/
export const loginUser = async (email, password) => {
  const user = await User.findOne({ email });

  // Email này thuộc tài khoản Google (không có mật khẩu): chỉ đăng nhập bằng Google được
  if (user?.loginMethod === "google") {
    throw new AppError(
      400,
      "Email này đã đăng ký bằng Google. Vui lòng chọn Đăng nhập bằng Google.",
      { code: "USE_GOOGLE_LOGIN" },
    );
  }

  // Cùng một thông báo cho "không có user" và "sai mật khẩu" để không lộ email nào đã đăng ký
  const isPasswordMatch =
    user?.password && (await comparePassword(password, user.password));
  if (!isPasswordMatch) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng.");
  }

  if (user.isBanned) {
    throw new AppError(403, "Tài khoản của bạn đã bị khóa.");
  }

  if (!user.isAccountVerify) {
    // Mật khẩu đúng nhưng chưa xác minh -> gửi OTP mới (nếu chưa bị giới hạn)
    // và báo client chuyển sang màn nhập OTP.
    let extra = { code: "ACCOUNT_NOT_VERIFIED", email: user.email };
    try {
      extra = { ...extra, ...(await sendOtp({ user, type: "verify_email" })) };
    } catch (error) {
      if (!(error instanceof AppError) || error.statusCode !== 429) throw error;
      // Vừa gửi mã gần đây: dùng mã đang có, chỉ báo thời gian chờ để gửi lại
      extra = { ...extra, expiresIn: null, resendAfter: error.extra?.retryAfter ?? 0 };
    }

    throw new AppError(
      403,
      "Tài khoản chưa được xác minh. Vui lòng nhập mã OTP đã gửi tới email của bạn.",
      extra,
    );
  }

  return {
    access_token: generateAccessToken(user),
    refresh_token: generateRefreshToken(user),
    user: toUserResponse(user),
  };
};

/*
Google login service
- Email chưa có -> tạo tài khoản Google (đã xác minh sẵn).
- Email đã đăng ký bằng mật khẩu -> TỪ CHỐI (không tự gộp tài khoản).
- Email đã đăng ký bằng Google -> đăng nhập.
*/
export const loginWithGoogle = async (profile) => {
  const googleEmail = profile.emails?.[0];
  const email = googleEmail?.value?.trim().toLowerCase();

  if (!email || googleEmail.verified === false) {
    throw new AppError(400, "Tài khoản Google không có email hợp lệ.", {
      code: "GOOGLE_NO_EMAIL",
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    const created = await User.create({
      name: profile.displayName?.trim() || email.split("@")[0],
      email,
      avatar: profile.photos?.[0]?.value ?? null,
      loginMethod: "google",
      googleId: profile.id,
      isAccountVerify: true,
    });

    await grantWelcomeCoupons(created._id); // tài khoản Google vừa tạo = thành viên mới
    return created;
  }

  if (user.loginMethod !== "google" || (user.googleId && user.googleId !== profile.id)) {
    throw new AppError(409, "Email đã được đăng ký bằng mật khẩu.", {
      code: "EMAIL_USES_PASSWORD",
    });
  }

  if (user.isBanned) {
    throw new AppError(403, "Tài khoản đã bị khóa.", { code: "ACCOUNT_BANNED" });
  }

  user.googleId = profile.id;
  user.isAccountVerify = true;
  user.avatar ??= profile.photos?.[0]?.value ?? null;
  await user.save();

  return user;
};

/*
Verify account service
*/
export const verifyAccount = async (email, otp) => {
  const user = await User.findOne({ email });

  // Không lộ việc email có tồn tại hay không: trả đúng thông báo như khi OTP sai/hết hạn
  if (!user) {
    throw new AppError(
      400,
      "Mã OTP đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu mã mới.",
      { code: "OTP_EXPIRED" },
    );
  }

  if (user.isAccountVerify) {
    throw new AppError(400, "Tài khoản đã được xác minh. Hãy đăng nhập.");
  }

  await verifyOtpCode({ userId: user._id, type: "verify_email", otp });

  user.isAccountVerify = true;
  await user.save();
  await clearOtps(user._id, "verify_email");

  // Tặng mã chào mừng khi tài khoản đã xác minh (chưa xác minh thì có thể bị đăng ký đè, chưa tặng)
  await grantWelcomeCoupons(user._id);

  return { success: true };
};

/*
Resend verification OTP service
*/
export const resendVerifyOtp = async (email) => {
  const user = await User.findOne({ email });

  // Email lạ: trả kết quả "thành công" giả để không lộ email nào đã đăng ký
  if (!user || user.loginMethod !== "email") {
    return { email, ...otpTimings() };
  }

  if (user.isAccountVerify) {
    throw new AppError(400, "Tài khoản đã được xác minh. Hãy đăng nhập.");
  }

  const timings = await sendOtp({ user, type: "verify_email" });
  return { email: user.email, ...timings };
};

/*
Refresh token service
*/
export const refreshToken = async (refresh_token) => {
  if (!refresh_token) {
    throw new AppError(401, "Refresh token không tồn tại.");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refresh_token);
  } catch {
    throw new AppError(401, "Refresh token không hợp lệ hoặc đã hết hạn.");
  }

  // Payload của token được ký bằng `_id` (xem generateRefreshToken)
  const user = await User.findById(decoded._id);
  if (!user || user.isBanned || !user.isAccountVerify) {
    throw new AppError(401, "Tài khoản không tồn tại hoặc đã bị khóa.");
  }

  return {
    access_token: generateAccessToken(user),
    new_refresh_token: generateRefreshToken(user),
    user: toUserResponse(user),
  };
};

/*
Logout service
*/
export const logoutUser = async () => {
  // Có thể thêm logic blacklist refresh token nếu cần
  // Ở đây chỉ cần return success vì cookie sẽ bị xóa ở controller
  return { success: true };
};

/*
Forgot password service
*/
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  // Luôn trả "thành công" dù email có tồn tại hay không (chống dò email)
  if (user && user.isAccountVerify && user.loginMethod === "email" && !user.isBanned) {
    const timings = await sendOtp({ user, type: "reset_password" });
    return { email: user.email, ...timings };
  }

  return { email, ...otpTimings() };
};

/*
Verify OTP reset password service
*/
export const verifyOtpResetPassword = async (email, otp) => {
  const user = await User.findOne({ email });

  if (!user || !user.isAccountVerify || user.loginMethod !== "email") {
    throw new AppError(
      400,
      "Mã OTP đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu mã mới.",
      { code: "OTP_EXPIRED" },
    );
  }

  await verifyOtpCode({ userId: user._id, type: "reset_password", otp });

  // reset_token sống 10 phút và gắn với mật khẩu hiện tại:
  // đổi mật khẩu xong token này tự mất hiệu lực (không dùng lại được).
  const reset_token = generateActionToken(user, "reset_password", {
    pwd: passwordFingerprint(user),
  });

  return { reset_token };
};

/*
Reset password service
*/
export const resetPassword = async (reset_token, new_password) => {
  let decoded;
  try {
    decoded = verifyActionToken(reset_token);
  } catch {
    throw new AppError(401, "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
  }

  const user =
    decoded.type === "reset_password" ? await User.findById(decoded._id) : null;

  if (!user || passwordFingerprint(user) !== decoded.pwd) {
    throw new AppError(401, "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
  }

  user.password = await hashPassword(new_password);
  await user.save();
  await clearOtps(user._id, "reset_password");

  return { success: true };
};
