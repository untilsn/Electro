import Anthropic from "@anthropic-ai/sdk";
import config from "../../config/env.config.js";
import AppError from "../../utils/error.util.js";

/**
 * Nhà cung cấp Claude (Anthropic). Mọi provider cùng một giao diện (xem gemini.provider.js):
 *   isConfigured()                        có key chưa
 *   createSession({ system, tools, history })
 *       .step({ signal, allowTools })     async generator: phát { type: "delta" | "status" } rồi
 *                                         { type: "end", toolCalls, usage, finishReason }
 *       .addToolResults([{ call, content, isError }])
 *   toError(error)                        đổi lỗi của SDK thành AppError (hoặc null nếu không phải lỗi của provider này)
 * Mỗi provider tự giữ lịch sử theo đúng định dạng riêng của API.
 */

let client = null;

const getClient = () => {
  client ??= new Anthropic({ apiKey: config.ANTHROPIC_API_KEY, maxRetries: 2, timeout: 60_000 });
  return client;
};

const createSession = ({ system, tools, history }) => {
  const messages = history.map(({ role, content }) => ({ role, content }));

  return {
    async *step({ signal, allowTools }) {
      const stream = getClient().messages.stream(
        {
          model: config.CHATBOT_MODEL,
          max_tokens: config.CHATBOT_MAX_TOKENS,
          system,
          tools,
          messages,
          // Vòng cuối: cấm gọi thêm công cụ để chắc chắn có câu trả lời cho khách
          ...(!allowTools && { tool_choice: { type: "none" } }),
        },
        { signal },
      );

      for await (const event of stream) {
        if (event.type === "content_block_start" && event.content_block.type === "tool_use") {
          yield { type: "status", tool: event.content_block.name };
        } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          yield { type: "delta", text: event.delta.text };
        }
      }

      const message = await stream.finalMessage();
      messages.push({ role: "assistant", content: message.content });

      yield {
        type: "end",
        toolCalls: message.content
          .filter((block) => block.type === "tool_use")
          .map((block) => ({ id: block.id, name: block.name, input: block.input })),
        usage: { input: message.usage?.input_tokens ?? 0, output: message.usage?.output_tokens ?? 0 },
        finishReason: message.stop_reason,
      };
    },

    addToolResults(results) {
      messages.push({
        role: "user",
        content: results.map(({ call, content, isError }) => ({
          type: "tool_result",
          tool_use_id: call.id,
          content,
          ...(isError && { is_error: true }),
        })),
      });
    },
  };
};

const toError = (error) => {
  if (!(error instanceof Anthropic.APIError)) return null;
  console.error(`[chatbot] Anthropic API lỗi ${error.status ?? ""}:`, error.message);

  if (error.status === 429) return new AppError(503, "Trợ lý AI đang quá tải, vui lòng thử lại sau ít phút.");
  if (error.status === 401 || error.status === 403) {
    return new AppError(503, "Trợ lý AI đang bảo trì. Bạn có thể nhắn nhân viên hỗ trợ nhé.");
  }
  if (error.status === 404) return new AppError(503, "Trợ lý AI chưa cấu hình đúng model. Vui lòng báo quản trị viên.");
  return new AppError(502, "Trợ lý AI tạm thời không phản hồi, vui lòng thử lại.");
};

export const anthropicProvider = {
  name: "anthropic",
  isConfigured: () => Boolean(config.ANTHROPIC_API_KEY),
  missingKeyHint: "ANTHROPIC_API_KEY",
  createSession,
  toError,
};
