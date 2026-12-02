import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "user" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string | null;
}

export interface UserState {
  profile: UserProfile | null;
  /** Chỉ giữ trong bộ nhớ (không persist) – reload trang sẽ lấy lại bằng refresh token (cookie) */
  accessToken: string | null;
}

const initialState: UserState = {
  profile: null,
  accessToken: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ profile: UserProfile; accessToken: string }>,
    ) => {
      state.profile = action.payload.profile;
      state.accessToken = action.payload.accessToken;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    setProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
    },
    clearUser: () => initialState,
  },
});

export const { setCredentials, setAccessToken, setProfile, clearUser } = userSlice.actions;

type WithUser = { user: UserState };
export const selectUser = (state: WithUser) => state.user.profile;
export const selectIsAuthenticated = (state: WithUser) => state.user.profile !== null;
export const selectAccessToken = (state: WithUser) => state.user.accessToken;

export default userSlice.reducer;
