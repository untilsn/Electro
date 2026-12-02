import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface CartState {
  /** Tổng số lượng sản phẩm trong giỏ (hiển thị badge ở header) */
  quantity: number;
}

const initialState: CartState = { quantity: 0 };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCartQuantity: (state, action: PayloadAction<number>) => {
      state.quantity = Math.max(0, action.payload);
    },
    clearCart: () => initialState,
  },
});

export const { setCartQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
