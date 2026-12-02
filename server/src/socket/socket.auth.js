import User from "../models/user.model.js";
import { verifyAccessToken } from "../utils/jwt.util.js";

/** Lỗi bắt tay: client đọc `error.message` (là mã lỗi) để quyết định refresh token hay dừng */
const authError = (code, message) => {
  const error = new Error(code);
  error.data = { code, message };
  return error;
};

/** Gắn thông tin người dùng đã xác thực vào socket (chỉ lấy từ JWT + DB, không tin dữ liệu client gửi) */
export const buildSocketUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar ?? null,
});

/**
 * Middleware Socket.IO: xác thực bằng chính access token JWT của REST API
 * (client gửi trong `auth.token` khi kết nối), rồi lấy role/trạng thái mới nhất từ DB.
 */
export const socketAuth = async (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token || typeof token !== "string") {
    return next(authError("UNAUTHORIZED", "Bạn chưa đăng nhập."));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return next(
      error.name === "TokenExpiredError"
        ? authError("TOKEN_EXPIRED", "Phiên đăng nhập đã hết hạn.")
        : authError("UNAUTHORIZED", "Token không hợp lệ."),
    );
  }

  try {
    const user = await User.findById(decoded._id).select("name email role avatar isBanned").lean();

    if (!user) return next(authError("UNAUTHORIZED", "Tài khoản không tồn tại."));
    if (user.isBanned) return next(authError("FORBIDDEN", "Tài khoản đã bị khóa."));
    if (user.role !== "user" && user.role !== "admin") {
      return next(authError("FORBIDDEN", "Tài khoản không được dùng chat."));
    }

    socket.data.user = buildSocketUser(user);
    socket.data.tokenExpiresAt = decoded.exp * 1000;
    next();
  } catch (error) {
    console.error("[socket] auth error:", error);
    next(authError("SERVER_ERROR", "Không thể xác thực kết nối."));
  }
};
