import { axiosClient } from "@/lib/axios";
import type { Coupon, UserCoupon } from "@/types/coupon";

import { COUPON_ENDPOINTS } from "./endpoints";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const couponApi = {
  /** Mã đang phát công khai (khách cũng xem được) */
  getPublic: () =>
    axiosClient.get<ApiResponse<Coupon[]>>(COUPON_ENDPOINTS.base).then((res) => res.data.data),

  /** Ví mã của người đang đăng nhập */
  getMine: () =>
    axiosClient.get<ApiResponse<UserCoupon[]>>(COUPON_ENDPOINTS.mine).then((res) => res.data.data),

  /** ID các mã đã sở hữu: để trang công khai hiện "Đã nhận" */
  getMyIds: () =>
    axiosClient.get<ApiResponse<string[]>>(COUPON_ENDPOINTS.mineIds).then((res) => res.data.data),

  collect: (couponId: string) =>
    axiosClient
      .post<ApiResponse<UserCoupon>>(COUPON_ENDPOINTS.collect(couponId))
      .then((res) => res.data.data),
};
