import config from "../config/env.config.js";

// Refresh token được lưu trong cookie httpOnly (JS phía client không đọc được).
// Tên cookie phải khớp với tên mà controller đọc: req.cookies.refresh_token
const REFRESH_COOKIE_NAME = "refresh_token";

const isProduction = config.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

export const setAuthCookie = (res, refreshToken) => {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// Cookie chứa mã `state` chống CSRF cho luồng OAuth (sống 10 phút, dùng 1 lần)
export const OAUTH_STATE_COOKIE = "oauth_state";

export const setOAuthStateCookie = (res, state) => {
  res.cookie(OAUTH_STATE_COOKIE, state, {
    ...cookieOptions,
    maxAge: 10 * 60 * 1000,
  });
};

export const clearOAuthStateCookie = (res) => {
  res.clearCookie(OAUTH_STATE_COOKIE, cookieOptions);
};

export const clearAuthCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions);
};

/*
Cookie refresh token RIÊNG của admin.
- Tên khác `refresh_token` của client: cookie không phân biệt cổng (localhost:3000 / :4000),
  nếu dùng chung thì đăng nhập/đăng xuất ở app này sẽ đè phiên của app kia.
- `path` chỉ là /api/admin/auth: trình duyệt không gửi cookie này tới các API khác.
*/
export const ADMIN_REFRESH_COOKIE = "admin_refresh_token";
const ADMIN_COOKIE_PATH = "/api/admin/auth";

const adminCookieOptions = { ...cookieOptions, path: ADMIN_COOKIE_PATH };

export const setAdminAuthCookie = (res, refreshToken) => {
  res.cookie(ADMIN_REFRESH_COOKIE, refreshToken, {
    ...adminCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// clearCookie phải trùng `path` lúc set thì trình duyệt mới xóa
export const clearAdminAuthCookie = (res) => {
  res.clearCookie(ADMIN_REFRESH_COOKIE, adminCookieOptions);
};
