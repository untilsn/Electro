import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { couponApi } from "@/api/couponApi";
import { useRequireLogin } from "@/hooks/useCart";
import { useAppSelector } from "@/redux/hooks";
import { selectIsAuthenticated } from "@/redux/slices/userSlice";
import type { Coupon } from "@/types/coupon";
import { getErrorMessage } from "@/utils/error";

export const COUPON_KEYS = {
  all: ["coupons"] as const,
  public: ["coupons", "public"] as const,
  mine: ["coupons", "mine"] as const,
  mineIds: ["coupons", "mine-ids"] as const,
};

/** Mã đang phát công khai (khách cũng xem được); tải lại mỗi lần mở trang để số lượt còn lại đúng */
export const usePublicCoupons = () =>
  useQuery({ queryKey: COUPON_KEYS.public, queryFn: couponApi.getPublic, staleTime: 0 });

/** Ví mã của người đang đăng nhập (khách thì không gọi API) */
export const useMyCoupons = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return useQuery({
    queryKey: COUPON_KEYS.mine,
    queryFn: couponApi.getMine,
    enabled: isAuthenticated,
    staleTime: 0,
  });
};

/** Tập ID các mã đã nhận, để trang công khai đánh dấu "Đã nhận" */
export const useMyCouponIds = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return useQuery({
    queryKey: COUPON_KEYS.mineIds,
    queryFn: couponApi.getMyIds,
    enabled: isAuthenticated,
    staleTime: 0,
    select: (ids) => new Set(ids),
  });
};

/** Nhận mã: khách được đưa tới đăng nhập trước; xong thì làm mới danh sách để nút đổi thành "Đã nhận" */
export const useCollectCoupon = () => {
  const queryClient = useQueryClient();
  const requireLogin = useRequireLogin("Vui lòng đăng nhập để nhận mã giảm giá");

  const refresh = () => queryClient.invalidateQueries({ queryKey: COUPON_KEYS.all });

  const mutation = useMutation({
    mutationFn: (coupon: Coupon) => couponApi.collect(coupon.id),
    onSuccess: (_item, coupon) => {
      toast.success(`Đã nhận mã ${coupon.code}`);
      return refresh();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Không thể nhận mã giảm giá"));
      // Lỗi thường do dữ liệu đã cũ (đã nhận rồi, vừa hết lượt...): tải lại để hiển thị đúng thực tế
      return refresh();
    },
  });

  const { mutate } = mutation;
  const collect = useCallback(
    (coupon: Coupon) => {
      if (requireLogin()) mutate(coupon);
    },
    [requireLogin, mutate],
  );

  return {
    collect,
    /** Mã đang được gửi yêu cầu nhận (để khóa đúng nút đó) */
    pendingId: mutation.isPending ? mutation.variables?.id : undefined,
  };
};
