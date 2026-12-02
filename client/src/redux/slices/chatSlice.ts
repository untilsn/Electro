import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface ChatState {
  /** Hộp thoại chat nổi đang mở (false = thu nhỏ về nút tròn) */
  isOpen: boolean;
  /** Đang kết nối tới máy chủ chat */
  connected: boolean;
  /** Có ít nhất một nhân viên hỗ trợ đang online */
  supportOnline: boolean;
}

const initialState: ChatState = {
  isOpen: false,
  connected: false,
  supportOnline: false,
};

/**
 * Chỉ giữ trạng thái giao diện + kết nối. Tin nhắn là dữ liệu từ server nên nằm
 * trong cache của React Query (xem hooks/useChat.ts), giống các dữ liệu server khác của dự án.
 */
const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    openChat: (state) => {
      state.isOpen = true;
    },
    closeChat: (state) => {
      state.isOpen = false;
    },
    toggleChat: (state) => {
      state.isOpen = !state.isOpen;
    },
    setChatConnected: (state, action: PayloadAction<boolean>) => {
      state.connected = action.payload;
    },
    setSupportOnline: (state, action: PayloadAction<boolean>) => {
      state.supportOnline = action.payload;
    },
    resetChat: () => initialState,
  },
});

export const { openChat, closeChat, toggleChat, setChatConnected, setSupportOnline, resetChat } =
  chatSlice.actions;

type WithChat = { chat: ChatState };
export const selectChatOpen = (state: WithChat) => state.chat.isOpen;
export const selectChatConnected = (state: WithChat) => state.chat.connected;
export const selectSupportOnline = (state: WithChat) => state.chat.supportOnline;

export default chatSlice.reducer;
