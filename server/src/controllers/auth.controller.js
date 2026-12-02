import {
  loginUser,
  registerUser,
  verifyAccount,
  resendVerifyOtp,
  refreshToken,
  logoutUser,
  forgotPassword,
  verifyOtpResetPassword,
  resetPassword,
} from "../services/auth.service.js";
import crypto from "node:crypto";
import config from "../config/env.config.js";
import passport, { isGoogleConfigured } from "../config/passport.config.js";
import {
  clearAuthCookie,
  clearOAuthStateCookie,
  OAUTH_STATE_COOKIE,
  setAuthCookie,
  setOAuthStateCookie,
} from "../utils/cookie.util.js";
import { generateRefreshToken } from "../utils/jwt.util.js";

// Register controller
export const registerUserController = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await registerUser(name, email, password);

    // result: { email, expiresIn, resendAfter } -> client dùng để hiện đồng hồ đếm ngược
    return res.status(201).json({
      success: true,
      ...result,
      message:
        "Mã OTP xác minh đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.",
    });
  } catch (error) {
    next(error);
  }
};

// Login controller
export const loginUserController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { access_token, refresh_token, user } = await loginUser(
      email,
      password,
    );
    setAuthCookie(res, refresh_token);
    return res.status(200).json({
      success: true,
      access_token,
      user,
      message: "Đăng nhập thành công!",
    });
  } catch (error) {
    next(error);
  }
};

// Verify account controller
export const verifyAccountController = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    await verifyAccount(email, otp);
    return res.status(200).json({
      success: true,
      message: "Xác minh tài khoản thành công!",
    });
  } catch (error) {
    next(error);
  }
};

// Resend verification OTP controller
export const resendVerifyOtpController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await resendVerifyOtp(email);

    return res.status(200).json({
      success: true,
      ...result,
      message: "Nếu email hợp lệ, mã OTP mới đã được gửi đến hộp thư của bạn.",
    });
  } catch (error) {
    next(error);
  }
};

// Refresh token controller
export const refreshTokenController = async (req, res, next) => {
  try {
    const { refresh_token } = req.cookies;
    const { access_token, new_refresh_token, user } =
      await refreshToken(refresh_token);

    if (new_refresh_token) {
      setAuthCookie(res, new_refresh_token);
    }

    return res.status(200).json({
      success: true,
      access_token,
      user,
      message: "Làm mới token thành công!",
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password controller
export const forgotPasswordController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await forgotPassword(email);

    return res.status(200).json({
      success: true,
      ...result,
      message: "Nếu email tồn tại, mã OTP đặt lại mật khẩu đã được gửi đến hộp thư của bạn.",
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP reset password controller
export const verifyOtpResetPasswordController = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const result = await verifyOtpResetPassword(email, otp);

    return res.status(200).json({
      success: true,
      reset_token: result.reset_token,
      message: "Xác minh OTP thành công. Vui lòng đặt lại mật khẩu.",
    });
  } catch (error) {
    next(error);
  }
};

// Reset password controller
export const resetPasswordController = async (req, res, next) => {
  try {
    const { reset_token, new_password } = req.body;
    await resetPassword(reset_token, new_password);

    return res.status(200).json({
      success: true,
      message: "Đặt lại mật khẩu thành công!",
    });
  } catch (error) {
    next(error);
  }
};

/*
Google OAuth (chạy trong popup)
  1. GET /auth/google           -> chuyển sang trang đăng nhập Google
  2. GET /auth/google/callback  -> Google gọi lại; server tạo phiên (cookie refresh token)
                                   rồi chuyển popup về trang /auth/google/callback của client.
     Trang đó báo kết quả cho cửa sổ chính rồi tự đóng. Token không đi qua URL.
  Mọi lỗi chỉ trả về `error=<mã>`, client tự map ra câu thông báo.
*/
const redirectToClient = (res, query) =>
  res.redirect(
    `${config.CLIENT_URL}/auth/google/callback?${new URLSearchParams(query)}`,
  );

export const googleAuthController = (req, res, next) => {
  if (!isGoogleConfigured) {
    return redirectToClient(res, { status: "error", error: "GOOGLE_NOT_CONFIGURED" });
  }

  // `state` ngẫu nhiên, lưu cả trong cookie để callback đối chiếu (chống CSRF / login CSRF)
  const state = crypto.randomBytes(24).toString("hex");
  setOAuthStateCookie(res, state);

  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    prompt: "select_account",
    state,
  })(req, res, next);
};

export const googleCallbackController = (req, res, next) => {
  const expectedState = req.cookies?.[OAUTH_STATE_COOKIE];
  clearOAuthStateCookie(res);

  const fail = (error) => redirectToClient(res, { status: "error", error });

  if (!isGoogleConfigured) return fail("GOOGLE_NOT_CONFIGURED");
  if (!expectedState || req.query.state !== expectedState) {
    return fail("GOOGLE_STATE_INVALID");
  }
  // Người dùng bấm "Hủy" ở trang đồng ý của Google
  if (req.query.error) {
    return fail(req.query.error === "access_denied" ? "GOOGLE_CANCELLED" : "GOOGLE_FAILED");
  }

  passport.authenticate("google", { session: false }, (err, user, info) => {
    if (err) {
      console.error("Google OAuth error:", err);
      return fail("GOOGLE_FAILED");
    }
    if (!user) return fail(info?.code || "GOOGLE_FAILED");

    setAuthCookie(res, generateRefreshToken(user));
    redirectToClient(res, { status: "success" });
  })(req, res, next);
};

// Logout controller
export const logoutUserController = async (req, res, next) => {
  try {
    const { refresh_token } = req.cookies;
    await logoutUser(refresh_token);
    clearAuthCookie(res);

    return res.status(200).json({
      success: true,
      message: "Đăng xuất thành công!",
    });
  } catch (error) {
    next(error);
  }
};
