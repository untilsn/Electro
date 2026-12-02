import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";

import PageLoader from "@/components/common/PageLoader";
import RouteError, { RouteErrorInline } from "@/components/common/RouteError";
import AdminLayout from "@/layout/AdminLayout";
import type { RouteHandle } from "@/types/router";

import GuestRoute from "./GuestRoute";
import { PATHS } from "./paths";
import ProtectedRoute from "./ProtectedRoute";

/** Code-splitting theo trang: chỉ tải file khi người dùng truy cập */
const lazyPage = (
  importer: () => Promise<{ default: ComponentType }>,
): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({
    Component: (await importer()).default,
  }),
});

/** Lazy page kèm metadata cho AdminLayout */
const page = (
  importer: () => Promise<{ default: ComponentType }>,
  handle: RouteHandle,
): Pick<RouteObject, "lazy" | "handle"> => ({
  ...lazyPage(importer),
  handle,
});

export const router = createBrowserRouter([
  {
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoader,
    children: [
      // ==========================================
      // GUEST ROUTES
      // ==========================================
      {
        element: <GuestRoute />,
        children: [
          {
            path: PATHS.login,
            ...lazyPage(() => import("@/pages/auth/LoginPage")),
          },
        ],
      },

      // ==========================================
      // PROTECTED ADMIN ROUTES
      // ==========================================
      {
        element: <ProtectedRoute />,
        children: [
          {
            Component: AdminLayout,
            children: [
              // Lỗi của trang con chỉ thay phần nội dung (giữ sidebar + header), không làm trắng cả app
              {
                ErrorBoundary: RouteErrorInline,
                children: [
                  // Redirect root
                  {
                    index: true,
                    element: <Navigate to={PATHS.dashboard} replace />,
                  },

                  // ------------------------------------------
                  // DASHBOARD
                  // ------------------------------------------
                  {
                    path: "dashboard",
                    ...page(() => import("@/pages/dashboard/DashboardPage"), {
                      title: "Chào mừng trở lại",
                      subtitle: "Xem hoạt động mới nhất của cửa hàng hôm nay",
                      withUserName: true,
                    }),
                  },

                  // ------------------------------------------
                  // PRODUCTS
                  // ------------------------------------------
                  {
                    path: "products",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/products/ProductsPage"), {
                          title: "Sản phẩm",
                          subtitle: "Quản lý sản phẩm và biến thể",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/products/ProductCreatePage"), {
                          title: "Thêm sản phẩm",
                          subtitle: "Tạo sản phẩm mới cho cửa hàng",
                        }),
                      },
                      {
                        path: ":id",
                        ...lazyPage(() => import("@/pages/products/ProductDetailLayout")),
                        children: [
                          {
                            index: true,
                            ...page(() => import("@/pages/products/ProductOverviewPage"), {
                              title: "Chi tiết sản phẩm",
                              subtitle: "Thông tin, thông số và phân loại",
                            }),
                          },
                          {
                            path: "edit",
                            ...page(() => import("@/pages/products/ProductEditPage"), {
                              title: "Chỉnh sửa sản phẩm",
                              subtitle: "Cập nhật thông tin, hình ảnh và thông số",
                            }),
                          },
                          {
                            path: "status",
                            ...page(() => import("@/pages/products/ProductStatusPage"), {
                              title: "Trạng thái sản phẩm",
                              subtitle: "Hiển thị, nổi bật và xóa sản phẩm",
                            }),
                          },
                          {
                            path: "variants",
                            children: [
                              {
                                index: true,
                                ...page(() => import("@/pages/products/ProductVariantsPage"), {
                                  title: "Phân loại & giá",
                                  subtitle: "Giá, giảm giá và tồn kho từng phân loại",
                                }),
                              },
                              {
                                path: "create",
                                ...page(() => import("@/pages/products/VariantFormPage"), {
                                  title: "Thêm phân loại",
                                  subtitle: "Tạo phiên bản mới của sản phẩm",
                                }),
                              },
                              {
                                path: "discount",
                                ...page(() => import("@/pages/products/ProductDiscountPage"), {
                                  title: "Giảm giá hàng loạt",
                                  subtitle: "Áp dụng một mức giảm cho nhiều phân loại",
                                }),
                              },
                              {
                                path: ":variantId/edit",
                                ...page(() => import("@/pages/products/VariantFormPage"), {
                                  title: "Sửa phân loại",
                                  subtitle: "Cập nhật giá, tồn kho và lựa chọn",
                                }),
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },

                  // ------------------------------------------
                  // CATEGORIES
                  // ------------------------------------------
                  {
                    path: "categories",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/categories/CategoriesPage"), {
                          title: "Danh mục",
                          subtitle: "Phân loại sản phẩm và khai báo thuộc tính kỹ thuật",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/categories/CategoryCreatePage"), {
                          title: "Thêm danh mục",
                          subtitle: "Tạo nhóm sản phẩm mới cho cửa hàng",
                        }),
                      },
                      {
                        path: ":id",
                        ...page(() => import("@/pages/categories/CategoryDetailPage"), {
                          title: "Chi tiết danh mục",
                          subtitle: "Thông tin, thuộc tính và số sản phẩm",
                        }),
                      },
                      {
                        path: ":id/edit",
                        ...page(() => import("@/pages/categories/CategoryEditPage"), {
                          title: "Chỉnh sửa danh mục",
                          subtitle: "Cập nhật thông tin và thuộc tính kỹ thuật",
                        }),
                      },
                      {
                        path: ":id/status",
                        ...page(() => import("@/pages/categories/CategoryStatusPage"), {
                          title: "Trạng thái danh mục",
                          subtitle: "Hiển thị hoặc ẩn danh mục ở cửa hàng",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // BRANDS
                  // ------------------------------------------
                  {
                    path: "brands",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/brands/BrandsPage"), {
                          title: "Thương hiệu",
                          subtitle: "Quản lý thương hiệu sản phẩm",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/brands/BrandCreatePage"), {
                          title: "Thêm thương hiệu",
                          subtitle: "Tạo thương hiệu mới để gắn cho sản phẩm",
                        }),
                      },
                      {
                        path: ":id",
                        ...page(() => import("@/pages/brands/BrandDetailPage"), {
                          title: "Chi tiết thương hiệu",
                          subtitle: "Thông tin và số sản phẩm của thương hiệu",
                        }),
                      },
                      {
                        path: ":id/edit",
                        ...page(() => import("@/pages/brands/BrandEditPage"), {
                          title: "Chỉnh sửa thương hiệu",
                          subtitle: "Cập nhật tên, logo, đường dẫn và mô tả",
                        }),
                      },
                      {
                        path: ":id/status",
                        ...page(() => import("@/pages/brands/BrandStatusPage"), {
                          title: "Trạng thái thương hiệu",
                          subtitle: "Hiển thị hoặc ẩn thương hiệu ở cửa hàng",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // ORDERS
                  // ------------------------------------------
                  {
                    path: "orders",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/orders/OrdersPage"), {
                          title: "Đơn hàng",
                          subtitle: "Theo dõi và xử lý đơn hàng",
                        }),
                      },
                      {
                        path: ":id",
                        ...page(() => import("@/pages/orders/OrderDetailPage"), {
                          title: "Chi tiết đơn hàng",
                          subtitle: "Xem đơn hàng, cập nhật trạng thái giao hàng và thanh toán",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // CUSTOMERS – gộp vào trang Người dùng (lọc theo vai trò)
                  // ------------------------------------------
                  {
                    path: "customers",
                    element: <Navigate to={PATHS.users} replace />,
                  },

                  // ------------------------------------------
                  // USERS
                  // ------------------------------------------
                  {
                    path: "users",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/users/UsersPage"), {
                          title: "Người dùng",
                          subtitle: "Quản lý tài khoản khách hàng và quản trị viên",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/users/UserCreatePage"), {
                          title: "Thêm người dùng",
                          subtitle: "Tạo tài khoản mới, đăng nhập được ngay",
                        }),
                      },
                      {
                        path: ":id",
                        ...page(() => import("@/pages/users/UserDetailPage"), {
                          title: "Chi tiết người dùng",
                          subtitle: "Thông tin tài khoản, địa chỉ và hoạt động",
                        }),
                      },
                      {
                        path: ":id/edit",
                        ...page(() => import("@/pages/users/UserEditPage"), {
                          title: "Chỉnh sửa người dùng",
                          subtitle: "Cập nhật thông tin liên hệ hoặc đặt lại mật khẩu",
                        }),
                      },
                      {
                        path: ":id/status",
                        ...page(() => import("@/pages/users/UserStatusPage"), {
                          title: "Trạng thái & vai trò",
                          subtitle: "Khóa, mở khóa tài khoản và phân quyền quản trị",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // COUPONS
                  // ------------------------------------------
                  {
                    path: "coupons",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/coupons/CouponsPage"), {
                          title: "Mã giảm giá",
                          subtitle: "Tạo và theo dõi khuyến mãi",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/coupons/CouponFormPage"), {
                          title: "Thêm mã giảm giá",
                          subtitle: "Tạo mã khuyến mãi mới cho khách hàng",
                        }),
                      },
                      {
                        path: ":id/edit",
                        ...page(() => import("@/pages/coupons/CouponFormPage"), {
                          title: "Chỉnh sửa mã giảm giá",
                          subtitle: "Cập nhật mức giảm, điều kiện và thời hạn",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // BLOGS
                  // ------------------------------------------
                  {
                    path: "blogs",
                    children: [
                      {
                        index: true,
                        ...page(() => import("@/pages/blogs/BlogsPage"), {
                          title: "Bài viết",
                          subtitle: "Viết và xuất bản bài blog",
                        }),
                      },
                      {
                        path: "create",
                        ...page(() => import("@/pages/blogs/BlogFormPage"), {
                          title: "Viết bài mới",
                          subtitle: "Soạn nội dung, chọn ảnh đại diện và xuất bản",
                        }),
                      },
                      {
                        path: ":id/edit",
                        ...page(() => import("@/pages/blogs/BlogFormPage"), {
                          title: "Chỉnh sửa bài viết",
                          subtitle: "Cập nhật nội dung, ảnh và trạng thái xuất bản",
                        }),
                      },
                    ],
                  },

                  // ------------------------------------------
                  // MESSAGES (chat realtime với khách hàng)
                  // `:id?` – /messages (danh sách) và /messages/:id dùng chung một trang
                  // ------------------------------------------
                  {
                    path: "messages/:id?",
                    ...page(() => import("@/pages/messages/MessagesPage"), {
                      title: "Tin nhắn",
                      subtitle: "Trả lời khách hàng với tư cách Electro Support",
                    }),
                  },

                  // ------------------------------------------
                  // SETTINGS
                  // ------------------------------------------
                  {
                    path: "settings",
                    ...page(() => import("@/pages/settings/SettingsPage"), {
                      title: "Cài đặt",
                      subtitle: "Giao diện và tài khoản quản trị",
                    }),
                  },

                  // ------------------------------------------
                  // NOT FOUND
                  // ------------------------------------------
                  {
                    path: "*",
                    ...page(() => import("@/pages/not-found/NotFoundPage"), {
                      title: "Không tìm thấy trang",
                    }),
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
