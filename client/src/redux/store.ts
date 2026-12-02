import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  createMigrate,
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  type PersistedState,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";

import cartReducer from "./slices/cartSlice";
import chatReducer from "./slices/chatSlice";
import userReducer from "./slices/userSlice";
import wishlistReducer from "./slices/wishlistSlice";
import storage from "./storage";

const rootReducer = combineReducers({
  // user (kèm accessToken) chỉ nằm trong bộ nhớ, không ghi xuống localStorage:
  // reload trang sẽ lấy lại bằng refresh token (cookie) – xem AuthBootstrap
  user: userReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  // trạng thái UI của chat (mở/đóng, kết nối) - không lưu xuống localStorage
  chat: chatReducer,
});

const migrations = {
  // v1: wishlist đổi từ danh sách id sang danh sách sản phẩm (cần dữ liệu để vẽ bảng).
  // Dữ liệu cũ chỉ có id nên không dựng lại được -> bắt đầu từ danh sách rỗng.
  1: (state: PersistedState) => ({ ...state, wishlist: { items: [] } }) as PersistedState,
  // v2: giỏ hàng thật nằm ở server. Số đếm lưu cục bộ trước đây là số giả lập nên bỏ đi,
  // số thật sẽ được đồng bộ từ server khi đăng nhập (xem useCartSync).
  2: (state: PersistedState) => ({ ...state, cart: { quantity: 0 } }) as PersistedState,
};

const persistedReducer = persistReducer(
  {
    key: "irongyms:root",
    version: 2,
    storage,
    whitelist: ["cart", "wishlist"],
    migrate: createMigrate(migrations),
  },
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // redux-persist dispatch các action chứa function -> bỏ qua serializable check
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
