import User from "../models/user.model.js";
import AppError from "../utils/error.util.js";
import { verifyAccessToken } from "../utils/jwt.util.js";

/**
 * Đọc access token từ header `Authorization: Bearer <token>`,
 * rồi gắn `req.user` (lấy role/trạng thái mới nhất từ DB, không tin hoàn toàn vào token).
 */
export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Bạn chưa đăng nhập."));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(header.slice(7));
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Phiên đăng nhập đã hết hạn."
        : "Token không hợp lệ.";
    return next(new AppError(401, message));
  }

  const user = await User.findById(decoded._id).select(
    "name email role isBanned",
  );

  if (!user) return next(new AppError(401, "Tài khoản không tồn tại."));
  if (user.isBanned) return next(new AppError(403, "Tài khoản đã bị khóa."));

  req.user = user;
  next();
};

/**
 * Như `authenticate` nhưng KHÔNG bắt buộc đăng nhập (khách vẫn dùng được):
 *  - không có token / token sai  -> coi là khách, bỏ qua
 *  - token chỉ hết hạn           -> 401 để client tự refresh rồi gửi lại (không âm thầm biến thành khách)
 */
export const optionalAuthenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next();

  try {
    const decoded = verifyAccessToken(header.slice(7));
    const user = await User.findById(decoded._id).select("name email role isBanned");
    if (user && !user.isBanned) req.user = user;
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError(401, "Phiên đăng nhập đã hết hạn."));
    }
  }

  next();
};

/** Giới hạn theo role. Dùng sau `authenticate`: authorize("admin") */
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(403, "Bạn không có quyền thực hiện thao tác này."),
      );
    }
    next();
  };
