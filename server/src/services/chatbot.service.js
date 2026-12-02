import config from "../config/env.config.js";
import AppError from "../utils/error.util.js";
import { buildSystemPrompt } from "./chatbot.prompt.js";
import { executeTool, getToolDefinitions } from "./chatbot.tools.js";
import { getProvider } from "./llm/index.js";

/** Chỉ giữ chừng này tin gần nhất gửi lên AI (tiết kiệm token / hạn mức, tránh nhồi lịch sử dài) */
const MAX_HISTORY_MESSAGES = 12;

const NO_ANSWER_REPLY = "Mình chưa trả lời được câu này. Bạn thử hỏi lại theo cách khác nhé.";

export const isChatbotEnabled = () => config.CHATBOT_ENABLED && getProvider().isConfigured();

export const assertChatbotEnabled = () => {
  if (!isChatbotEnabled()) {
    throw new AppError(503, "Trợ lý AI hiện chưa được bật. Bạn có thể nhắn nhân viên hỗ trợ nhé.");
  }
};

// In một dòng khi khởi động (giống cảnh báo Google OAuth) để biết chatbot đang bật hay tắt
if (isChatbotEnabled()) {
  console.info(`Chatbot AI đang BẬT – nhà cung cấp: ${config.CHATBOT_PROVIDER}, model: ${config.CHATBOT_MODEL}`);
} else {
  const reason = config.CHATBOT_ENABLED
    ? `thiếu ${getProvider().missingKeyHint} trong server/.env`
    : "CHATBOT_ENABLED=false";
  console.warn(`Chatbot AI đang TẮT - ${reason}`);
}

/** Cắt lịch sử, bỏ tin trợ lý đứng đầu (các API đều yêu cầu bắt đầu bằng tin của người dùng) */
const normalizeHistory = (messages) => {
  const recent = messages.slice(-MAX_HISTORY_MESSAGES).map(({ role, content }) => ({ role, content }));
  while (recent.length > 0 && recent[0].role !== "user") recent.shift();
  return recent;
};

/**
 * Chạy một lượt hội thoại và PHÁT dần các sự kiện (async generator):
 *   { type: "delta",    text }     một đoạn chữ của câu trả lời
 *   { type: "status",   tool }     AI đang gọi công cụ (để client hiện "Đang tìm sản phẩm...")
 *   { type: "products", items }    thẻ sản phẩm AI vừa tra được (client chỉ hiện món được nhắc tới)
 *
 * Vòng lặp: gọi AI -> nếu AI muốn dùng công cụ thì chạy công cụ, gửi kết quả lại -> lặp
 * cho tới khi AI trả lời xong hoặc hết số vòng cho phép. Phần nói chuyện với từng hãng AI
 * (Gemini / Claude) nằm ở services/llm/*.provider.js nên vòng lặp này dùng chung cho cả hai.
 *
 * @param messages  [{ role: "user" | "assistant", content: string }]
 * @param user      req.user hoặc undefined (khách)
 * @param signal    AbortSignal – ngắt khi người dùng đóng kết nối
 */
export async function* runChatbot({ messages, user, signal }) {
  assertChatbotEnabled();

  const provider = getProvider();
  const session = provider.createSession({
    system: buildSystemPrompt({ user }),
    tools: getToolDefinitions({ user }),
    history: normalizeHistory(messages),
  });

  const usage = { input: 0, output: 0 };
  let rounds = 0;
  let hasText = false;

  try {
    for (; rounds < config.CHATBOT_MAX_TOOL_ROUNDS; rounds += 1) {
      const isLastRound = rounds === config.CHATBOT_MAX_TOOL_ROUNDS - 1;
      let end = null;

      for await (const event of session.step({ signal, allowTools: !isLastRound })) {
        if (event.type === "end") end = event;
        else {
          if (event.type === "delta") hasText = true;
          yield event;
        }
      }

      usage.input += end?.usage.input ?? 0;
      usage.output += end?.usage.output ?? 0;

      if (!end || end.toolCalls.length === 0) break;

      // Chạy các công cụ AI yêu cầu (song song), rồi gửi kết quả lại cho AI
      const results = await Promise.all(
        end.toolCalls.map(async (call) => ({
          call,
          ...(await executeTool(call.name, call.input, { user })),
        })),
      );

      for (const { products } of results) {
        if (products.length > 0) yield { type: "products", items: products };
      }

      session.addToolResults(results);
    }

    // AI im lặng (bị bộ lọc an toàn chặn, hết token...) -> báo thay vì để bong bóng trống
    if (!hasText) yield { type: "delta", text: NO_ANSWER_REPLY };
  } finally {
    // Theo dõi mức dùng: số token mỗi lượt hỏi
    console.info(
      `[chatbot] ${provider.name}/${config.CHATBOT_MODEL} user=${user?._id ?? "guest"} rounds=${rounds + 1} in=${usage.input} out=${usage.output}`,
    );
  }
}

/** Đổi lỗi của SDK (Gemini / Claude) thành AppError thân thiện (không lộ chi tiết nội bộ cho khách) */
export const toChatbotError = (error) => {
  if (error instanceof AppError) return error;

  const providerError = getProvider().toError(error);
  if (providerError) return providerError;

  console.error("[chatbot] Lỗi không mong muốn:", error);
  return new AppError(500, "Có lỗi xảy ra, vui lòng thử lại.");
};
