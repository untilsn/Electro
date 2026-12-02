import api from "@/lib/axios";
import type { WishlistApiItem } from "@/types/shop";

import { WISHLIST_ENDPOINTS } from "./endpoints";

/** `addedAt` (ISO) chỉ gửi khi cần giữ đúng vị trí cũ: hoàn tác xóa, gộp danh sách của khách */
export interface WishlistEntry {
  productId: string;
  addedAt?: string;
}

export const wishlistApi = {
  getAll: async () => {
    const { data } = await api.get<{ data: WishlistApiItem[] }>(WISHLIST_ENDPOINTS.list);
    return data.data;
  },

  add: async (entry: WishlistEntry) => {
    const { data } = await api.post<{ data: WishlistApiItem }>(WISHLIST_ENDPOINTS.list, entry);
    return data.data;
  },

  /** Gộp nhiều mục một lần, trả về danh sách đầy đủ sau khi gộp */
  merge: async (items: WishlistEntry[]) => {
    const { data } = await api.post<{ data: WishlistApiItem[] }>(WISHLIST_ENDPOINTS.merge, {
      items,
    });
    return data.data;
  },

  remove: async (productId: string) => {
    await api.delete(WISHLIST_ENDPOINTS.item(productId));
  },

  clear: async () => {
    await api.delete(WISHLIST_ENDPOINTS.list);
  },
};
