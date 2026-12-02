/** Toàn bộ đường dẫn của trang quản trị */
export const PATHS = {
  // Auth
  login: "/login",

  // General
  root: "/",
  dashboard: "/dashboard",

  // Products
  products: "/products",
  productCreate: "/products/create",
  productDetail: (id: string) => `/products/${id}`,
  productEdit: (id: string) => `/products/${id}/edit`,
  productStatus: (id: string) => `/products/${id}/status`,

  // Product variants
  productVariants: (id: string) => `/products/${id}/variants`,
  productVariantCreate: (id: string) => `/products/${id}/variants/create`,
  productVariantEdit: (id: string, variantId: string) =>
    `/products/${id}/variants/${variantId}/edit`,
  productDiscount: (id: string) => `/products/${id}/variants/discount`,

  // Categories
  categories: "/categories",
  categoryCreate: "/categories/create",
  categoryDetail: (id: string) => `/categories/${id}`,
  categoryEdit: (id: string) => `/categories/${id}/edit`,
  categoryStatus: (id: string) => `/categories/${id}/status`,

  // Brands
  brands: "/brands",
  brandCreate: "/brands/create",
  brandDetail: (id: string) => `/brands/${id}`,
  brandEdit: (id: string) => `/brands/${id}/edit`,
  brandStatus: (id: string) => `/brands/${id}/status`,

  // Orders
  orders: "/orders",
  orderDetail: (id: string) => `/orders/${id}`,

  // Users
  users: "/users",
  userCreate: "/users/create",
  userDetail: (id: string) => `/users/${id}`,
  userEdit: (id: string) => `/users/${id}/edit`,
  userStatus: (id: string) => `/users/${id}/status`,

  // Coupons
  coupons: "/coupons",
  couponCreate: "/coupons/create",
  couponEdit: (id: string) => `/coupons/${id}/edit`,

  // Blogs
  blogs: "/blogs",
  blogCreate: "/blogs/create",
  blogEdit: (id: string) => `/blogs/${id}/edit`,

  // Messages (chat với khách hàng)
  messages: "/messages",
  messageDetail: (id: string) => `/messages/${id}`,

  // Settings
  settings: "/settings",
} as const;
