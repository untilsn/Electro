import { useCallback } from "react";
import toast from "react-hot-toast";

import { useAddToCart } from "@/hooks/useCart";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import { PATHS } from "@/routers/paths";
import type { Product } from "@/types/product";
import { isProductId } from "@/utils/shop";

/**
 * Hành động chung cho thẻ sản phẩm: yêu thích (lưu cục bộ trong Redux) và thêm nhanh vào giỏ hàng (API).
 */
export const useProductActions = () => {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const { addToCart: addToCartRequest } = useAddToCart();

  const isFavorite = useCallback(
    (id: Product["id"]) => wishlistItems.some((item) => item.id === id),
    [wishlistItems],
  );

  const toggleFavorite = useCallback(
    (product: Product) => {
      const willAdd = !wishlistItems.some((item) => item.id === product.id);
      dispatch(toggleWishlist(product));
      toast.success(willAdd ? "Đã thêm vào yêu thích" : "Đã xóa khỏi yêu thích");
    },
    [dispatch, wishlistItems],
  );

  /**
   * Thêm nhanh 1 cái. Thẻ không biết phân loại nào nên gửi theo sản phẩm: server chỉ nhận khi sản phẩm
   * có đúng 1 phân loại, ngược lại báo VARIANT_REQUIRED và người mua được chuyển tới trang chi tiết để chọn.
   */
  const addToCart = useCallback(
    (product: Product) => {
      if (!isProductId(product.id)) {
        toast.error("Đây là sản phẩm mẫu nên chưa thể thêm vào giỏ hàng");
        return;
      }

      addToCartRequest({
        target: { productId: String(product.id) },
        name: product.name,
        detailUrl: `${PATHS.shop}/${product.slug}`,
      });
    },
    [addToCartRequest],
  );

  return { isFavorite, toggleFavorite, addToCart };
};
