import { combineReducers, configureStore } from "@reduxjs/toolkit";

import userReducer from "./slices/userSlice";

const rootReducer = combineReducers({
  // user (kèm accessToken) chỉ nằm trong bộ nhớ, không ghi xuống localStorage:
  // reload trang sẽ lấy lại bằng refresh token (cookie) – xem AuthBootstrap.
  // Theme sáng/tối không nằm ở đây mà do ThemeProvider tự lưu (localStorage).
  user: userReducer,
});

export const store = configureStore({ reducer: rootReducer });

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
