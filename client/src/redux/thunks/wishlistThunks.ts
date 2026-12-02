import toast from "react-hot-toast";

import { wishlistApi, type WishlistEntry } from "@/api/wishlistApi";
import type { Product } from "@/types/product";
import type { WishlistApiItem } from "@/types/shop";
import { getErrorMessage } from "@/utils/error";
import { toCardProduct } from "@/utils/shop";

import type { AppDispatch, RootState } from "../store";
import {
  addToWishlist,
  clearWishlist,
  removeFromWishlist,
  restoreWishlist,
  setWishlist,
  type WishlistItem,
} from "../slices/wishlistSlice";

/**
 * Mọi thao tác wishlist đi qua đây: cập nhật giao diện NGAY (optimistic), nếu đã đăng nhập thì
 * gọi server, lỗi thì hoàn lại trạng thái cũ + báo lỗi. Khách chỉ lưu trên trình duyệt.
 */
type Thunk<T = void> = (dispatch: AppDispatch, getState: () => RootState) => Promise<T>;

const OBJECT_ID = /^[0-9a-f]{24}$/i;

/** Chỉ sản phẩm thật từ server (id ObjectId) mới đồng bộ được; dữ liệu mẫu ở trang chủ thì không */
const isServerId = (id: Product["id"]): id is string =>
  typeof id === "string" && OBJECT_ID.test(id);

const isLoggedIn = (state: RootState) => state.user.profile !== null;

const toEntries = (items: WishlistItem[]): WishlistEntry[] =>
  items
    .filter((item) => isServerId(item.id))
    .map((item) => ({ productId: String(item.id), addedAt: new Date(item.addedAt).toISOString() }));

const fromApiItem = (item: WishlistApiItem): WishlistItem => ({
  ...toCardProduct(item),
  addedAt: Date.parse(item.addedAt),
});

/**
 * Sau đăng nhập / mở lại trang / vào trang Yêu thích: lấy danh sách từ server.
 * Danh sách của khách (chưa từng đồng bộ) được gộp lên tài khoản trước.
 * Trả về số sản phẩm của khách đã gộp. Lỗi mạng thì giữ nguyên danh sách hiện có.
 */
export const syncWishlist = (): Thunk<number> => async (dispatch, getState) => {
  const state = getState();
  const userId = state.user.profile?.id;
  if (!userId) return 0;

  const { items, owner } = state.wishlist;
  // owner khác null: danh sách đã thuộc về một tài khoản -> không gộp lại (tránh "hồi sinh" mục đã xóa ở thiết bị khác)
  const guestEntries = owner === null ? toEntries(items) : [];

  try {
    const list =
      guestEntries.length > 0
        ? await wishlistApi.merge(guestEntries)
        : await wishlistApi.getAll();

    dispatch(setWishlist({ owner: userId, items: list.map(fromApiItem) }));
    return guestEntries.length;
  } catch {
    return 0;
  }
};

export const addWishlistItem =
  (product: Product): Thunk =>
  async (dispatch, getState) => {
    dispatch(addToWishlist(product));
    if (!isLoggedIn(getState()) || !isServerId(product.id)) return;

    try {
      await wishlistApi.add({ productId: product.id });
    } catch (error) {
      dispatch(removeFromWishlist(product.id));
      toast.error(getErrorMessage(error, "Không thể thêm vào yêu thích"));
    }
  };

export const removeWishlistItem =
  (item: WishlistItem): Thunk =>
  async (dispatch, getState) => {
    dispatch(removeFromWishlist(item.id));
    if (!isLoggedIn(getState()) || !isServerId(item.id)) return;

    try {
      await wishlistApi.remove(item.id);
    } catch (error) {
      dispatch(restoreWishlist([item]));
      toast.error(getErrorMessage(error, "Không thể xóa khỏi yêu thích"));
    }
  };

/** Hoàn tác xóa: đưa các mục về đúng vị trí cũ (kể cả trên server) */
export const restoreWishlistItems =
  (items: WishlistItem[]): Thunk =>
  async (dispatch, getState) => {
    dispatch(restoreWishlist(items));
    const entries = toEntries(items);
    if (!isLoggedIn(getState()) || entries.length === 0) return;

    try {
      await wishlistApi.merge(entries);
    } catch (error) {
      items.forEach((item) => dispatch(removeFromWishlist(item.id)));
      toast.error(getErrorMessage(error, "Không thể hoàn tác"));
    }
  };

/** Xóa toàn bộ; trả về danh sách cũ để dùng cho "Hoàn tác" */
export const clearWishlistItems = (): Thunk<WishlistItem[]> => async (dispatch, getState) => {
  const snapshot = getState().wishlist.items;
  dispatch(clearWishlist());

  if (isLoggedIn(getState()) && snapshot.some((item) => isServerId(item.id))) {
    try {
      await wishlistApi.clear();
    } catch (error) {
      dispatch(restoreWishlist(snapshot));
      toast.error(getErrorMessage(error, "Không thể xóa danh sách yêu thích"));
    }
  }

  return snapshot;
};
