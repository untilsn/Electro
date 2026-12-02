import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";

import PageLoader from "@/components/common/PageLoader";
import RouteError from "@/components/common/RouteError";
import MainLayout from "@/layout/MainLayout";

import GuestRoute from "./GuestRoute";
import { PATHS } from "./paths";
import ProtectedRoute from "./ProtectedRoute";

/** Code-splitting theo trang: chỉ tải file của trang khi người dùng truy cập */
const lazyPage = (
  importer: () => Promise<{ default: ComponentType }>,
): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({ Component: (await importer()).default }),
});

export const router = createBrowserRouter([
  {
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoader,
    children: [
      // Trang hứng kết quả Google OAuth (chạy trong popup): không cần header/footer, không bọc GuestRoute
      { path: "auth/google/callback", ...lazyPage(() => import("@/pages/auth/GoogleCallbackPage")) },
      {
        Component: MainLayout,
        children: [
          // ----- Public -----
          { index: true, ...lazyPage(() => import("@/pages/home/HomePage")) },
          { path: "shop", ...lazyPage(() => import("@/pages/products/ProductsPage")) },
          {
            path: "shop/:slug",
            ...lazyPage(() => import("@/pages/product-detail/ProductDetailPage")),
          },
          { path: "wishlist", ...lazyPage(() => import("@/pages/wishlist/WishlistPage")) },
          { path: "coupons", ...lazyPage(() => import("@/pages/coupons/CouponsPage")) },
          { path: "about", ...lazyPage(() => import("@/pages/about/AboutPage")) },
          { path: "blog", ...lazyPage(() => import("@/pages/blog/BlogPage")) },
          { path: "blog/:slug", ...lazyPage(() => import("@/pages/blog/BlogDetailPage")) },

          // ----- Khách: đăng nhập / đăng ký / quên mật khẩu (vẫn có header + footer) -----
          {
            element: <GuestRoute />,
            children: [
              {
                path: "auth",
                ...lazyPage(() => import("@/pages/auth/AuthLayout")),
                children: [
                  { index: true, element: <Navigate to={PATHS.login} replace /> },
                  { path: "login", ...lazyPage(() => import("@/pages/auth/LoginPage")) },
                  { path: "register", ...lazyPage(() => import("@/pages/auth/RegisterPage")) },
                  {
                    path: "verify-email",
                    ...lazyPage(() => import("@/pages/auth/VerifyEmailPage")),
                  },
                  {
                    path: "forgot-password",
                    ...lazyPage(() => import("@/pages/auth/ForgotPasswordPage")),
                  },
                  {
                    path: "reset-password",
                    ...lazyPage(() => import("@/pages/auth/ResetPasswordPage")),
                  },
                ],
              },
            ],
          },

          // ----- Cần đăng nhập -----
          {
            element: <ProtectedRoute />,
            children: [
              { path: "cart", ...lazyPage(() => import("@/pages/cart/CartPage")) },
              { path: "checkout", ...lazyPage(() => import("@/pages/checkout/CheckoutPage")) },
              {
                path: "checkout/success/:id",
                ...lazyPage(() => import("@/pages/checkout/CheckoutSuccessPage")),
              },
              // Trang tài khoản: ProfilePage giữ header + tab, mỗi tab có URL riêng (render vào <Outlet />)
              {
                path: "profile",
                ...lazyPage(() => import("@/pages/profile/ProfilePage")),
                children: [
                  { index: true, element: <Navigate to={PATHS.profileAccount} replace /> },
                  { path: "account", ...lazyPage(() => import("@/pages/profile/AccountTab")) },
                  { path: "orders", ...lazyPage(() => import("@/pages/profile/OrdersTab")) },
                  {
                    path: "orders/:id",
                    ...lazyPage(() => import("@/pages/profile/OrderDetailTab")),
                  },
                  { path: "coupons", ...lazyPage(() => import("@/pages/profile/CouponsTab")) },
                  { path: "chat", ...lazyPage(() => import("@/pages/profile/ChatTab")) },
                  // /profile/message là đường dẫn phụ của trang chat
                  { path: "message", element: <Navigate to={PATHS.profileChat} replace /> },
                ],
              },
            ],
          },

          { path: "*", ...lazyPage(() => import("@/pages/not-found/NotFoundPage")) },
        ],
      },
    ],
  },
]);
