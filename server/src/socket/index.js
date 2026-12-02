import { Server } from "socket.io";
import { allowedOrigins } from "../config/cors.config.js";
import { registerChatHandlers } from "./chat.socket.js";
import { socketAuth } from "./socket.auth.js";
import { setIO } from "./socket.instance.js";

/**
 * Gắn Socket.IO vào chính HTTP server của Express (cùng cổng, cùng danh sách origin CORS).
 * Xác thực bằng JWT hiện có – xem socket.auth.js.
 */
export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST"],
    },
    // Tin nhắn tối đa 2.000 ký tự: không cần nhận gói lớn
    maxHttpBufferSize: 1e5,
    pingInterval: 25_000,
    pingTimeout: 20_000,
  });

  io.use(socketAuth);
  io.on("connection", registerChatHandlers(io));

  setIO(io);
  return io;
};
