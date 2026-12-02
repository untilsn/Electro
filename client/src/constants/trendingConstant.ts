import type { SortValue } from "@/utils/shopParams";

import { IMAGES } from "./images";

/**
 * Khối "Sản phẩm thịnh hành": chưa có dữ liệu bán chạy (đơn hàng) nên lấy theo sản phẩm mới nhất.
 * Khi có thống kê bán chạy chỉ cần đổi giá trị này.
 */
export const TRENDING_SORT: SortValue = "newest";

/** Số sản phẩm mỗi tab danh mục */
export const TRENDING_LIMIT = 8;

/** Thẻ "Chuyên gia khuyên dùng" bên trái: sản phẩm được đánh giá cao nhất */
export const TRENDING_PROMO = {
  title: "Chuyên Gia Khuyên Dùng",
  image: IMAGES.banners.trending,
  buttonText: "Mua ngay",
  fallbackButtonText: "Xem cửa hàng",
  fallbackUrl: "/shop",
};
