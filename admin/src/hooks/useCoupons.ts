import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { couponApi } from "@/api/couponApi";
import type { CouponListParams, CouponPayload } from "@/types/coupon";
import { runBulk } from "@/utils/bulk";

export const couponKeys = {
  all: ["admin", "coupons"] as const,
  list: (params: CouponListParams) => [...couponKeys.all, "list", params] as const,
  detail: (id: string) => [...couponKeys.all, "detail", id] as const,
};

export const useCoupons = (params: CouponListParams) =>
  useQuery({
    queryKey: couponKeys.list(params),
    queryFn: () => couponApi.list(params),
    placeholderData: keepPreviousData, // đổi trang/sắp xếp: giữ dữ liệu cũ, không nháy trắng
  });

export const useCoupon = (id: string | undefined) =>
  useQuery({
    queryKey: couponKeys.detail(id ?? ""),
    queryFn: () => couponApi.get(id!),
    enabled: Boolean(id),
  });

/** Sau mọi thay đổi: làm mới danh sách + chi tiết (kể cả số liệu các tab) */
const useInvalidateCoupons = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: couponKeys.all });
};

export const useCreateCoupon = () => {
  const invalidate = useInvalidateCoupons();
  return useMutation({
    mutationFn: (payload: CouponPayload) => couponApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateCoupon = (id: string) => {
  const invalidate = useInvalidateCoupons();
  return useMutation({
    mutationFn: (payload: Partial<CouponPayload>) => couponApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetCouponStatus = () => {
  const invalidate = useInvalidateCoupons();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      couponApi.setStatus(id, isActive),
    onSuccess: invalidate,
  });
};

/** Server chưa có API hàng loạt -> gọi từng mã song song, gom kết quả thành công / thất bại */
export const useBulkCouponStatus = () => {
  const invalidate = useInvalidateCoupons();
  return useMutation({
    mutationFn: ({ ids, isActive }: { ids: string[]; isActive: boolean }) =>
      runBulk(ids, (id) => couponApi.setStatus(id, isActive)),
    onSettled: invalidate,
  });
};
