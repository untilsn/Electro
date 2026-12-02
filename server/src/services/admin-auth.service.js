import bcrypt from "bcryptjs";
import config from "../config/env.config.js";
import User from "../models/user.model.js";
import AppError from "../utils/error.util.js";
import { comparePassword } from "../utils/hashPassword.util.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.util.js";

/** Refresh token của admin mang `scope: "admin"` để tách hẳn khỏi token của client */
const ADMIN_SCOPE = "admin";

/**
 * Hash giả để vẫn chạy bcrypt khi email không tồn tại:
 * thời gian phản hồi "sai email" và "sai mật khẩu" như nhau -> không dò được email admin.
 */
const DUMMY_HASH = bcrypt.hashSync("electro-admin-dummy", config.SALT_ROUNDS);

const toAdminResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
});

const issueTokens = (user) => ({
  access_token: generateAccessToken(user),
  refresh_token: generateRefreshToken(user, { scope: ADMIN_SCOPE }),
  user: toAdminResponse(user),
});

/**
 * Đăng nhập admin (chỉ email + mật khẩu).
 * Chỉ sau khi mật khẩu ĐÚNG mới báo lỗi quyền/khóa, nên không lộ tài khoản nào tồn tại.
 */
export const loginAdmin = async (email, password) => {
  const user = await User.findOne({ email });

  const isMatch = await comparePassword(password, user?.password || DUMMY_HASH);
  if (!user?.password || !isMatch) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng.");
  }

  if (user.role !== "admin") {
    throw new AppError(
      403,
      "Tài khoản này không có quyền truy cập trang quản trị.",
    );
  }
  if (user.isBanned) {
    throw new AppError(403, "Tài khoản đã bị khóa.");
  }
  if (!user.isAccountVerify) {
    throw new AppError(403, "Tài khoản chưa được kích hoạt.");
  }

  return issueTokens(user);
};

/** Cấp lại access token từ refresh token (xoay vòng refresh token mới) */
export const refreshAdminSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError(401, "Bạn chưa đăng nhập.");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, "Phiên đăng nhập đã hết hạn.");
  }

  if (decoded.scope !== ADMIN_SCOPE) {
    throw new AppError(401, "Phiên đăng nhập không hợp lệ.");
  }

  // Lấy role/trạng thái mới nhất từ DB: bị hạ quyền hoặc bị khóa là mất phiên ngay
  const user = await User.findById(decoded._id);
  if (!user || user.role !== "admin" || user.isBanned || !user.isAccountVerify) {
    throw new AppError(401, "Phiên đăng nhập không hợp lệ.");
  }

  return issueTokens(user);
};
