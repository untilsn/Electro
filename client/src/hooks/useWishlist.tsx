import { useCallback } from "react";
import toast from "react-hot-toast";

import { useAddManyToCart, useRequireLogin } from "@/hooks/useCart";
import { useProductActions } from "@/hooks/useProductActions";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  clearWishlist,
  removeFromWishlist,
  restoreWishlist,
  type WishlistItem,
} from "@/redux/slices/wishlistSlice";
import { isProductId } from "@/utils/shop";
import { showUndoToast } from "@/utils/undoToast";

/** Sản phẩm nhiều phân loại phải vào trang chi tiết để chọn nên không thêm nhanh được */
export const canQuickAdd = (item: Pick<WishlistItem, "outOfStock" | "priceFrom">) =>
  !item.outOfStock && !item.priceFrom;

/** Danh sách yêu thích + các thao tác của trang /wishlist */
export const useWishlist = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.wishlist.items);
  const { addToCart } = useProductActions();
  const { mutate: addMany } = useAddManyToCart();
  const requireLogin = useRequireLogin();

  const remove = useCallback(
    (item: WishlistItem) => {
      dispatch(removeFromWishlist(item.id));
      showUndoToast(`Đã xóa "${item.name}" khỏi yêu thích`, () =>
        dispatch(restoreWishlist([item])),
      );
    },
    [dispatch],
  );

  const clear = useCallback(() => {
    const snapshot = items;
    dispatch(clearWishlist());
    showUndoToast("Đã xóa toàn bộ danh sách yêu thích", () =>
      dispatch(restoreWishlist(snapshot)),
    );
  }, [dispatch, items]);

  /**
   * Thêm mọi sản phẩm còn hàng (không cần chọn phân loại) vào giỏ trong một lần gọi API.
   * Mục bị bỏ qua (hết hàng, sản phẩm mẫu, cần chọn phân loại, đã đạt số lượng tối đa) được báo rõ.
   */
  const addAllToCart = useCallback(() => {
    const addable = items.filter((item) => canQuickAdd(item) && isProductId(item.id));
    const clientSkipped = items.length - addable.length;

    if (addable.length === 0) {
      toast.error("Không có sản phẩm nào có thể thêm nhanh. Hãy mở từng sản phẩm để chọn phân loại.");
      return;
    }
    if (!requireLogin()) return;

    addMany(
      addable.map((item) => ({ productId: String(item.id) })),
      {
        onSuccess: ({ added, skipped }) => {
          const skippedCount = clientSkipped + skipped.length;

          if (added === 0) {
            toast.error(skipped[0]?.message ?? "Không thể thêm sản phẩm nào vào giỏ hàng");
            return;
          }
          toast.success(
            skippedCount > 0
              ? `Đã thêm ${added} sản phẩm vào giỏ hàng (bỏ qua ${skippedCount} sản phẩm hết hàng, sản phẩm mẫu, cần chọn phân loại hoặc đã đạt số lượng tối đa)`
              : `Đã thêm ${added} sản phẩm vào giỏ hàng`,
          );
        },
      },
    );
  }, [items, addMany, requireLogin]);

  return { items, remove, clear, addToCart, addAllToCart };
};
