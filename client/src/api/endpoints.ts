/**
 * Tập trung đường dẫn API để dễ đổi khi backend thay đổi.
 * Mọi đường dẫn tính từ VITE_BACKEND_URL (đã gồm "/api", vd http://localhost:5000/api/).
 */
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  verifyAccount: "/auth/verify-account",
  resendOtp: "/auth/resend-otp",
  forgotPassword: "/auth/forgot-password",
  verifyResetOtp: "/auth/verify-otp",
  resetPassword: "/auth/reset-password",
  google: "/auth/google",
  logout: "/auth/logout",
  refresh: "/auth/refresh-token",
} as const;

export const SHOP_ENDPOINTS = {
  categories: "/categories",
  products: "/products",
  productFilters: "/products/filters",
  product: (slug: string) => `/products/${encodeURIComponent(slug)}`,
  productReviews: (slug: string) => `/products/${encodeURIComponent(slug)}/reviews`,
  review: (id: string) => `/reviews/${encodeURIComponent(id)}`,
} as const;

export const WISHLIST_ENDPOINTS = {
  list: "/wishlist",
  merge: "/wishlist/merge",
  item: (productId: string) => `/wishlist/${encodeURIComponent(productId)}`,
} as const;

export const CART_ENDPOINTS = {
  base: "/cart",
  items: "/cart/items",
  bulk: "/cart/items/bulk",
  item: (variantId: string) => `/cart/items/${encodeURIComponent(variantId)}`,
  coupon: "/cart/coupon",
} as const;

export const ORDER_ENDPOINTS = {
  base: "/orders",
  detail: (id: string) => `/orders/${encodeURIComponent(id)}`,
  cancel: (id: string) => `/orders/${encodeURIComponent(id)}/cancel`,
  /** Lấy link sang trang thanh toán VNPay của đơn */
  vnpayUrl: (id: string) => `/orders/${encodeURIComponent(id)}/vnpay-url`,
} as const;

export const COUPON_ENDPOINTS = {
  base: "/coupons",
  mine: "/coupons/me",
  mineIds: "/coupons/me/ids",
  collect: (id: string) => `/coupons/${encodeURIComponent(id)}/collect`,
} as const;

export const BLOG_ENDPOINTS = {
  list: "/blogs",
  tags: "/blogs/tags",
  featured: "/blogs/featured",
  detail: (slug: string) => `/blogs/${encodeURIComponent(slug)}`,
} as const;

/** Chat với Electro Support. Gửi tin nhắn đi qua Socket.IO (lib/socket.ts), không có endpoint REST để gửi. */
export const CHAT_ENDPOINTS = {
  conversation: "/conversations/me",
  messages: "/conversations/me/messages",
  read: "/conversations/me/read",
} as const;

export const USER_ENDPOINTS = {
  me: "/users/me",
  avatar: "/users/me/avatar",
  password: "/users/me/password",
} as const;

/** API tỉnh/thành - phường/xã công khai của bên thứ ba (không đi qua backend) */
export const ADDRESS_API_URL = "https://provinces.open-api.vn/api/v2";

/** AI chatbot tư vấn sản phẩm */
export const CHATBOT_ENDPOINTS = {
  status: "/chatbot/status",
  /** Trả lời dạng Server-Sent Events (gõ chữ dần) */
  stream: "/chatbot/stream",
} as const;
