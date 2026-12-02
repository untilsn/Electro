import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { cartApi } from "@/api/cartApi";
import {
  CART_QUERY_KEY,
  useAddManyToCart,
  useApplyCart,
  useCartQuery,
} from "@/hooks/useCart";
import type { AddCartItemInput, CartItem } from "@/types/cart";
import { getErrorMessage } from "@/utils/error";
import { showUndoToast } from "@/utils/undoToast";

/** Dữ liệu + các thao tác của trang /cart */
export const useCartPage = () => {
  const query = useCartQuery({ fresh: true });
  const queryClient = useQueryClient();
  const applyCart = useApplyCart();
  const { mutate: addMany } = useAddManyToCart();

  /** Thao tác lỗi (hết hàng, kho vừa đổi...): báo lý do rồi tải lại giỏ để hiển thị đúng thực tế */
  const failAndRefresh = (fallback: string) => (error: unknown) => {
    toast.error(getErrorMessage(error, fallback));
    void queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
  };

  const quantityMutation = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      cartApi.updateQuantity(variantId, quantity),
    onSuccess: applyCart,
    onError: failAndRefresh("Không thể cập nhật số lượng"),
  });

  const removeMutation = useMutation({
    mutationFn: cartApi.removeItem,
    onSuccess: applyCart,
    onError: failAndRefresh("Không thể xóa sản phẩm"),
  });

  const clearMutation = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: applyCart,
    onError: failAndRefresh("Không thể xóa giỏ hàng"),
  });

  const couponMutation = useMutation({
    mutationFn: cartApi.applyCoupon,
    onSuccess: (cart) => {
      applyCart(cart);
      if (cart.coupon) toast.success(`Đã áp dụng mã ${cart.coupon.code}`);
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể áp dụng mã giảm giá")),
  });

  const removeCouponMutation = useMutation({
    mutationFn: cartApi.removeCoupon,
    onSuccess: (cart) => {
      applyCart(cart);
      toast.success("Đã gỡ mã giảm giá");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể gỡ mã giảm giá")),
  });

  const { mutate: mutateQuantity } = quantityMutation;
  const { mutate: mutateRemove } = removeMutation;
  const { mutate: mutateClear } = clearMutation;

  /** Hoàn tác xóa = thêm lại. Mục không còn mua được (hết hàng...) bị server bỏ qua và được báo rõ */
  const restore = useCallback(
    (entries: AddCartItemInput[]) =>
      addMany(entries, {
        onSuccess: ({ skipped }) => {
          if (skipped.length > 0) {
            toast(`${skipped.length} sản phẩm không thể khôi phục vì đã hết hàng hoặc ngừng bán`);
          }
        },
      }),
    [addMany],
  );

  const changeQuantity = useCallback(
    (item: CartItem, quantity: number) => mutateQuantity({ variantId: item.variantId, quantity }),
    [mutateQuantity],
  );

  const remove = useCallback(
    (item: CartItem) =>
      mutateRemove(item.variantId, {
        onSuccess: () =>
          showUndoToast(`Đã xóa "${item.name}" khỏi giỏ hàng`, () =>
            restore([{ variantId: item.variantId, quantity: item.quantity }]),
          ),
      }),
    [mutateRemove, restore],
  );

  const items = query.data?.items;
  const clear = useCallback(() => {
    const snapshot = (items ?? []).map(({ variantId, quantity }) => ({ variantId, quantity }));

    mutateClear(undefined, {
      onSuccess: () => showUndoToast("Đã xóa toàn bộ giỏ hàng", () => restore(snapshot)),
    });
  }, [items, mutateClear, restore]);

  return {
    cart: query.data,
    isPending: query.isPending,
    isError: query.isError,
    refetch: query.refetch,

    /** Đang có thao tác thay đổi giỏ: khóa các nút để không gửi chồng yêu cầu */
    isBusy: quantityMutation.isPending || removeMutation.isPending || clearMutation.isPending,
    changeQuantity,
    remove,
    clear,

    isCouponPending: couponMutation.isPending || removeCouponMutation.isPending,
    applyCoupon: couponMutation.mutate,
    removeCoupon: removeCouponMutation.mutate,
  };
};
