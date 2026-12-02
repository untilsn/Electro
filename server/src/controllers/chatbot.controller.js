import {
  assertChatbotEnabled,
  isChatbotEnabled,
  runChatbot,
  toChatbotError,
} from "../services/chatbot.service.js";

/** Client gọi để biết có nên hiện nút chatbot không */
export const chatbotStatusController = (req, res) => {
  return res.status(200).json({ success: true, data: { enabled: isChatbotEnabled() } });
};

/**
 * POST /api/chatbot/chat – trả lời MỘT LẦN dạng JSON (không streaming).
 * Tiện để thử bằng Postman / curl; giao diện web dùng /stream.
 */
export const chatbotChatController = async (req, res, next) => {
  try {
    assertChatbotEnabled();

    let reply = "";
    const products = new Map();

    for await (const event of runChatbot({ messages: req.body.messages, user: req.user })) {
      if (event.type === "delta") reply += event.text;
      if (event.type === "products") event.items.forEach((item) => products.set(item.slug, item));
    }

    return res.status(200).json({
      success: true,
      data: { reply, products: [...products.values()] },
    });
  } catch (error) {
    next(toChatbotError(error));
  }
};

/**
 * POST /api/chatbot/stream – trả lời dạng Server-Sent Events: mỗi sự kiện là một dòng
 * `data: {json}` cách nhau một dòng trống. Các type: delta | status | products | done | error.
 */
export const chatbotStreamController = async (req, res, next) => {
  try {
    assertChatbotEnabled(); // lỗi cấu hình -> trả JSON lỗi bình thường, chưa mở luồng
  } catch (error) {
    return next(error);
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no", // Nginx: không gom đệm, gửi chữ ra ngay
  });

  // Người dùng đóng hộp chat / rời trang giữa chừng -> ngắt luôn lời gọi AI để khỏi tốn tiền
  const abort = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abort.abort();
  });

  const send = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);

  try {
    for await (const event of runChatbot({
      messages: req.body.messages,
      user: req.user,
      signal: abort.signal,
    })) {
      send(event);
    }
    send({ type: "done" });
  } catch (error) {
    if (!abort.signal.aborted) send({ type: "error", message: toChatbotError(error).message });
  } finally {
    res.end();
  }
};
