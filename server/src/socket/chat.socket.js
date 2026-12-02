import Conversation from "../models/conversation.model.js";
import User from "../models/user.model.js";
import { createMessage } from "../services/conversation.service.js";
import {
  CHAT_EVENTS,
  CHAT_ROOMS,
  getOwnerId,
  toConversationDTO,
  toMessageDTO,
} from "../utils/chat.util.js";
import AppError from "../utils/error.util.js";
import { verifyAccessToken } from "../utils/jwt.util.js";
import {
  joinConversationSocketSchema,
  sendMessageSocketSchema,
} from "../validators/conversation.validator.js";
import {
  emitMessageCreated,
  emitSupportPresence,
  emitUserPresence,
} from "./chat.emitter.js";
import { isSupportOnline, isUserOnline, trackConnect, trackDisconnect } from "./presence.js";

// Chống spam: tối đa 20 tin / 10 giây trên mỗi kết nối
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 10_000;

const isRateLimited = (socket) => {
  const now = Date.now();
  const recent = (socket.data.sendTimes ?? []).filter((time) => now - time < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    socket.data.sendTimes = recent;
    return true;
  }
  recent.push(now);
  socket.data.sendTimes = recent;
  return false;
};

const validatePayload = (schema, payload) => {
  const { error, value } = schema.validate(payload ?? {});
  if (error) throw new AppError(400, error.details[0].message, { code: "INVALID_PAYLOAD" });
  return value;
};

/**
 * Mỗi sự kiện quan trọng đều kiểm tra lại phiên: token chưa hết hạn và tài khoản
 * vẫn tồn tại / không bị khóa / không bị đổi role (kết nối socket sống lâu hơn access token).
 */
const ensureSession = async (socket) => {
  if (Date.now() > socket.data.tokenExpiresAt) {
    throw new AppError(401, "Phiên đăng nhập đã hết hạn.", { code: "TOKEN_EXPIRED" });
  }

  const current = socket.data.user;
  const user = await User.findById(current.id).select("name role avatar isBanned").lean();

  if (!user || user.isBanned || user.role !== current.role) {
    socket.disconnect(true);
    throw new AppError(403, "Tài khoản không còn quyền dùng chat.", { code: "FORBIDDEN" });
  }

  socket.data.user = { ...current, name: user.name, avatar: user.avatar ?? null };
  return socket.data.user;
};

/** Bọc handler: bắt lỗi và luôn trả lời qua ack theo dạng { ok, ... } */
const withAck = (handler) => async (payload, callback) => {
  const reply = typeof callback === "function" ? callback : () => {};

  try {
    reply({ ok: true, ...(await handler(payload)) });
  } catch (error) {
    if (error instanceof AppError) {
      return reply({ ok: false, error: error.message, code: error.extra?.code ?? "ERROR" });
    }
    console.error("[socket] handler error:", error);
    reply({ ok: false, error: "Không thể xử lý yêu cầu.", code: "SERVER_ERROR" });
  }
};

/** Đăng ký toàn bộ sự kiện chat cho một socket đã xác thực */
export const registerChatHandlers = (io) => (socket) => {
  const { user } = socket.data;
  const isAdmin = user.role === "admin";

  /* ---------- Đăng ký handler TRƯỚC mọi thao tác bất đồng bộ (không bỏ lỡ sự kiện đến sớm) ---------- */

  // Mở một conversation: khách -> của chính mình; admin -> conversation bất kỳ
  socket.on(
    CHAT_EVENTS.JOIN,
    withAck(async (payload) => {
      const current = await ensureSession(socket);

      if (current.role === "user") {
        const conversation = await Conversation.findOne({ user: current.id }).select("_id").lean();
        if (!conversation) return { conversationId: null };

        socket.join(CHAT_ROOMS.conversation(String(conversation._id)));
        return { conversationId: String(conversation._id) };
      }

      const { conversationId } = validatePayload(joinConversationSocketSchema, payload);
      if (!conversationId) throw new AppError(400, "Thiếu cuộc hội thoại.", { code: "INVALID_PAYLOAD" });

      const exists = await Conversation.exists({ _id: conversationId });
      if (!exists) throw new AppError(404, "Không tìm thấy cuộc hội thoại.", { code: "NOT_FOUND" });

      socket.join(CHAT_ROOMS.conversation(conversationId));
      return { conversationId };
    }),
  );

  // Admin rời conversation (đóng khung chat / chuyển sang conversation khác)
  socket.on(
    CHAT_EVENTS.LEAVE,
    withAck(async (payload) => {
      if (!isAdmin) return {};
      const { conversationId } = validatePayload(joinConversationSocketSchema, payload);
      if (conversationId) socket.leave(CHAT_ROOMS.conversation(conversationId));
      return {};
    }),
  );

  // Gửi tin nhắn. Người gửi, vai trò, conversation đều do server quyết định.
  socket.on(
    CHAT_EVENTS.SEND,
    withAck(async (payload) => {
      const sender = await ensureSession(socket);

      if (isRateLimited(socket)) {
        throw new AppError(429, "Bạn gửi tin quá nhanh, vui lòng chậm lại.", { code: "RATE_LIMITED" });
      }

      const { content, conversationId } = validatePayload(sendMessageSocketSchema, payload);

      const result = await createMessage({
        sender: { id: sender.id, role: sender.role, name: sender.name, avatar: sender.avatar },
        // Khách luôn gửi vào conversation của chính mình, bỏ qua conversationId từ client
        conversationId: sender.role === "admin" ? conversationId : undefined,
        content,
      });

      const roomId = String(result.conversation._id);

      // Đảm bảo người gửi nhận được sự kiện realtime của conversation này
      socket.join(CHAT_ROOMS.conversation(roomId));
      if (sender.role === "user") {
        // Mọi tab của khách cùng tham gia room (conversation có thể vừa được tạo)
        io.in(CHAT_ROOMS.user(sender.id)).socketsJoin(CHAT_ROOMS.conversation(roomId));
      }

      emitMessageCreated(result);

      const forAdmin = sender.role === "admin";
      return {
        message: toMessageDTO(result.message, { forAdmin }),
        conversation: toConversationDTO(result.conversation, {
          forAdmin,
          isOnline: isUserOnline(getOwnerId(result.conversation)),
        }),
      };
    }),
  );

  // Client lấy được access token mới (refresh) thì báo lên để kết nối này tiếp tục hợp lệ
  socket.on(
    CHAT_EVENTS.AUTH_REFRESH,
    withAck(async (payload) => {
      let decoded;
      try {
        decoded = verifyAccessToken(String(payload?.token ?? ""));
      } catch {
        throw new AppError(401, "Token không hợp lệ.", { code: "UNAUTHORIZED" });
      }

      // Token phải thuộc đúng tài khoản của kết nối này
      if (String(decoded._id) !== socket.data.user.id) {
        socket.disconnect(true);
        throw new AppError(401, "Token không khớp với kết nối.", { code: "UNAUTHORIZED" });
      }

      socket.data.tokenExpiresAt = decoded.exp * 1000;
      await ensureSession(socket);
      return {};
    }),
  );

  socket.on("disconnect", () => {
    const { last } = trackDisconnect(user.role, user.id, socket.id);
    if (!last) return;

    if (isAdmin) {
      if (!isSupportOnline()) emitSupportPresence(false);
    } else {
      emitUserPresence(user.id, false);
    }
  });

  /* ---------- Phòng mặc định theo vai trò ---------- */

  socket.join(CHAT_ROOMS.user(user.id));
  const { first } = trackConnect(user.role, user.id, socket.id);

  if (isAdmin) {
    socket.join(CHAT_ROOMS.admins);
    if (first && isSupportOnline()) emitSupportPresence(true);
    return;
  }

  socket.join(CHAT_ROOMS.users);
  // Khách mới kết nối biết ngay Support đang online hay không
  socket.emit(CHAT_EVENTS.SUPPORT_PRESENCE, { online: isSupportOnline() });
  if (first) emitUserPresence(user.id, true);

  // Kết nối lại (reload trang, mất mạng...): vào lại room conversation của mình
  Conversation.findOne({ user: user.id })
    .select("_id")
    .lean()
    .then((conversation) => {
      if (conversation) socket.join(CHAT_ROOMS.conversation(String(conversation._id)));
    })
    .catch((error) => console.error("[socket] join own conversation failed:", error));
};
