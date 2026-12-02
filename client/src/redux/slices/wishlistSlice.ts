import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { Product } from "@/types/product";

/** Bản chụp sản phẩm lúc thêm vào yêu thích (đủ để vẽ bảng mà không cần gọi API) + thời điểm thêm */
export type WishlistItem = Product & { addedAt: number };

interface WishlistState {
  /** Theo thứ tự thêm: cũ -> mới */
  items: WishlistItem[];
  /**
   * Id người dùng mà danh sách này đã được đồng bộ với server.
   * null = danh sách của khách (chỉ có trên trình duyệt) -> sẽ được gộp lên tài khoản khi đăng nhập.
   */
  owner: string | null;
}

const initialState: WishlistState = { items: [], owner: null };

/** Gắn `addedAt` ở bước prepare để reducer giữ thuần (không gọi Date.now() bên trong) */
const withTimestamp = (product: Product) => ({
  payload: { ...product, addedAt: Date.now() } satisfies WishlistItem,
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addToWishlist: {
      reducer: (state, action: PayloadAction<WishlistItem>) => {
        if (!state.items.some((item) => item.id === action.payload.id)) {
          state.items.push(action.payload);
        }
      },
      prepare: withTimestamp,
    },
    removeFromWishlist: (state, action: PayloadAction<Product["id"]>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    /** Nút trái tim ở thẻ sản phẩm: có rồi thì bỏ, chưa có thì thêm */
    toggleWishlist: {
      reducer: (state, action: PayloadAction<WishlistItem>) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index === -1) state.items.push(action.payload);
        else state.items.splice(index, 1);
      },
      prepare: withTimestamp,
    },
    /** Hoàn tác xóa: đưa các mục về lại đúng vị trí cũ nhờ `addedAt` */
    restoreWishlist: (state, action: PayloadAction<WishlistItem[]>) => {
      const existing = new Set(state.items.map((item) => item.id));
      const missing = action.payload.filter((item) => !existing.has(item.id));
      state.items = [...state.items, ...missing].sort((a, b) => a.addedAt - b.addedAt);
    },
    /** Thay toàn bộ bằng dữ liệu từ server (sau khi đồng bộ) */
    setWishlist: (state, action: PayloadAction<{ items: WishlistItem[]; owner: string }>) => {
      state.items = action.payload.items;
      state.owner = action.payload.owner;
    },
    /** Xóa hết mục, giữ nguyên chủ sở hữu (người dùng vẫn đang đăng nhập) */
    clearWishlist: (state) => {
      state.items = [];
    },
    /** Đăng xuất: quay về danh sách khách trống */
    resetWishlist: () => initialState,
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  restoreWishlist,
  setWishlist,
  clearWishlist,
  resetWishlist,
} = wishlistSlice.actions;
export default wishlistSlice.reducer;
