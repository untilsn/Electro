import { io, type Socket } from "socket.io-client";

import { refreshSession } from "@/lib/axios";
import { store } from "@/redux/store";
import type { SocketAck } from "@/types/chat";

/** Cùng host với API; nếu thiếu VITE_SOCKET_URL thì suy ra từ VITE_BACKEND_URL (bỏ đuôi /api) */
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || String(import.meta.env.VITE_BACKEND_URL ?? "").replace(/\/api\/?$/, "");

const ACK_TIMEOUT_MS = 10_000;
const CONNECT_WAIT_MS = 5_000;
const MAX_TOKEN_RETRIES = 2;

export const CHAT_EVENTS = {
  JOIN: "conversation:join",
  SEND: "message:send",
  AUTH_REFRESH: "auth:refresh",
  MESSAGE_NEW: "message:new",
  MESSAGES_READ: "messages:read",
  CONVERSATION_UPDATED: "conversation:updated",
  SUPPORT_PRESENCE: "support:presence",
} as const;

let socket: Socket | null = null;
let tokenRetries = 0;

/**
 * Một kết nối dùng chung cho cả app. Xác thực bằng chính access token JWT của REST API:
 * `auth` là hàm nên mỗi lần (kết nối lại) đều lấy token mới nhất trong Redux.
 */
export const getSocket = (): Socket => {
  if (socket) return socket;

  const instance = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
    auth: (callback) => callback({ token: store.getState().user.accessToken }),
  });

  instance.on("connect", () => {
    tokenRetries = 0;
  });

  // Server từ chối lúc bắt tay thì socket.io KHÔNG tự thử lại -> với token hết hạn, lấy token mới rồi nối lại
  instance.on("connect_error", (error) => {
    if (error.message !== "TOKEN_EXPIRED" || tokenRetries >= MAX_TOKEN_RETRIES) return;

    tokenRetries += 1;
    refreshSession()
      .then(() => instance.connect())
      .catch(() => {
        // Refresh token cũng hết hạn: axios interceptor / AuthBootstrap sẽ đưa người dùng về trang đăng nhập
      });
  });

  socket = instance;
  return instance;
};

export const connectSocket = () => {
  getSocket().connect();
};

export const disconnectSocket = () => {
  socket?.disconnect();
};

const waitUntilConnected = (instance: Socket): Promise<boolean> =>
  new Promise((resolve) => {
    if (instance.connected) {
      resolve(true);
      return;
    }

    function finish(ok: boolean) {
      window.clearTimeout(timer);
      instance.off("connect", onConnect);
      resolve(ok);
    }
    function onConnect() {
      finish(true);
    }

    const timer = window.setTimeout(() => finish(false), CONNECT_WAIT_MS);
    instance.on("connect", onConnect);
    instance.connect();
  });

/** Gửi sự kiện và chờ server trả lời (ack), có giới hạn thời gian */
export const emitWithAck = async <T extends object = object>(
  event: string,
  payload?: unknown,
): Promise<SocketAck<T>> => {
  const instance = getSocket();

  if (!(await waitUntilConnected(instance))) {
    return { ok: false, error: "Không kết nối được tới máy chủ chat.", code: "DISCONNECTED" };
  }

  return new Promise((resolve) => {
    instance.timeout(ACK_TIMEOUT_MS).emit(event, payload, (error: Error | null, response: SocketAck<T>) => {
      resolve(error ? { ok: false, error: "Máy chủ không phản hồi.", code: "TIMEOUT" } : response);
    });
  });
};

/**
 * Như emitWithAck nhưng tự xử lý access token hết hạn:
 * refresh token -> báo token mới cho server -> gửi lại đúng một lần.
 */
export const emitAuthed = async <T extends object = object>(
  event: string,
  payload?: unknown,
): Promise<SocketAck<T>> => {
  const ack = await emitWithAck<T>(event, payload);
  if (ack.ok || ack.code !== "TOKEN_EXPIRED") return ack;

  try {
    const token = await refreshSession();
    const reauth = await emitWithAck(CHAT_EVENTS.AUTH_REFRESH, { token });
    if (reauth.ok) return await emitWithAck<T>(event, payload);
  } catch {
    // Không refresh được: trả về lỗi ban đầu
  }
  return ack;
};
