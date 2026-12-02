import { loginAdmin, refreshAdminSession } from "../services/admin-auth.service.js";
import {
  ADMIN_REFRESH_COOKIE,
  clearAdminAuthCookie,
  setAdminAuthCookie,
} from "../utils/cookie.util.js";

// POST /api/admin/auth/login
export const adminLoginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { access_token, refresh_token, user } = await loginAdmin(
      email,
      password,
    );

    setAdminAuthCookie(res, refresh_token);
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

// POST /api/admin/auth/refresh-token
export const adminRefreshController = async (req, res, next) => {
  try {
    const { access_token, refresh_token, user } = await refreshAdminSession(
      req.cookies?.[ADMIN_REFRESH_COOKIE],
    );

    setAdminAuthCookie(res, refresh_token);
    return res.status(200).json({
      success: true,
      access_token,
      user,
      message: "Làm mới phiên đăng nhập thành công!",
    });
  } catch (error) {
    // Refresh token hỏng/hết hạn -> xóa luôn cookie để lần sau không gửi lại vô ích
    clearAdminAuthCookie(res);
    next(error);
  }
};

// POST /api/admin/auth/logout
export const adminLogoutController = (req, res) => {
  clearAdminAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: "Đăng xuất thành công!",
  });
};
