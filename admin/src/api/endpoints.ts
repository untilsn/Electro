/**
 * Tập trung đường dẫn API để dễ đổi khi backend thay đổi.
 * Mọi đường dẫn tính từ VITE_BACKEND_URL (đã gồm "/api", vd http://localhost:5000/api/).
 */

/** Auth riêng của admin (cookie `admin_refresh_token`, tách biệt với client) */
export const AUTH_ENDPOINTS = {
  login: "/admin/auth/login",
  logout: "/admin/auth/logout",
  refresh: "/admin/auth/refresh-token",
} as const;

/** Các router admin ở server (đều yêu cầu role admin) */
export const ADMIN_ENDPOINTS = {
  products: "/admin/products",
  orders: "/admin/orders",
  categories: "/admin/categories",
  brands: "/admin/brands",
  blogs: "/admin/blogs",
  coupons: "/admin/coupons",
  users: "/admin/users",
  conversations: "/admin/conversations",
  dashboardStats: "/admin/dashboard/stats",
} as const;
