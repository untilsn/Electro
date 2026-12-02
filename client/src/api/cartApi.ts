import { axiosClient } from "@/lib/axios";
import type { AddCartItemInput, AddCartItemsResult, Cart, SkippedCartItem } from "@/types/cart";

import { CART_ENDPOINTS } from "./endpoints";

/** Mọi API giỏ hàng đều trả giỏ đã cập nhật ở `data` */
interface CartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}

interface AddCartItemsResponse extends CartResponse {
  added: number;
  skipped: SkippedCartItem[];
}

export const cartApi = {
  getCart: () => axiosClient.get<CartResponse>(CART_ENDPOINTS.base).then((res) => res.data.data),

  addItem: (input: AddCartItemInput) =>
    axiosClient.post<CartResponse>(CART_ENDPOINTS.items, input).then((res) => res.data.data),

  /** Thêm nhiều mục một lần; mục không thêm được sẽ nằm trong `skipped` */
  addItems: (items: AddCartItemInput[]): Promise<AddCartItemsResult> =>
    axiosClient
      .post<AddCartItemsResponse>(CART_ENDPOINTS.bulk, { items })
      .then(({ data }) => ({ cart: data.data, added: data.added, skipped: data.skipped })),

  updateQuantity: (variantId: string, quantity: number) =>
    axiosClient
      .patch<CartResponse>(CART_ENDPOINTS.item(variantId), { quantity })
      .then((res) => res.data.data),

  removeItem: (variantId: string) =>
    axiosClient.delete<CartResponse>(CART_ENDPOINTS.item(variantId)).then((res) => res.data.data),

  clear: () => axiosClient.delete<CartResponse>(CART_ENDPOINTS.base).then((res) => res.data.data),

  applyCoupon: (code: string) =>
    axiosClient.put<CartResponse>(CART_ENDPOINTS.coupon, { code }).then((res) => res.data.data),

  removeCoupon: () =>
    axiosClient.delete<CartResponse>(CART_ENDPOINTS.coupon).then((res) => res.data.data),
};
