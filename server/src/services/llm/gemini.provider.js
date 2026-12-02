import { ApiError, FunctionCallingConfigMode, GoogleGenAI } from "@google/genai";
import config from "../../config/env.config.js";
import AppError from "../../utils/error.util.js";

/** Nhà cung cấp Gemini (Google AI Studio). Cùng giao diện với anthropic.provider.js. */

let ai = null;

const getAi = () => {
  ai ??= new GoogleGenAI({ apiKey: config.GEMINI_API_KEY, httpOptions: { timeout: 60_000 } });
  return ai;
};

/** Khai báo công cụ (JSON Schema chung) -> định dạng của Gemini. Công cụ không có tham số thì bỏ `parameters`. */
const toFunctionDeclaration = ({ name, description, input_schema: schema }) => ({
  name,
  description,
  ...(Object.keys(schema?.properties ?? {}).length > 0 && { parametersJsonSchema: schema }),
});

/** Kết quả công cụ (chuỗi JSON) -> object, vì Gemini bắt `functionResponse.response` phải là object */
const toResponseObject = (content, isError) => {
  let value = content;
  try {
    value = JSON.parse(content);
  } catch {
    // giữ nguyên chuỗi
  }
  return isError ? { error: value?.error ?? value } : { output: value };
};

const createSession = ({ system, tools, history }) => {
  const functionDeclarations = tools.map(toFunctionDeclaration);
  const contents = history.map(({ role, content }) => ({
    role: role === "assistant" ? "model" : "user",
    parts: [{ text: content }],
  }));

  return {
    async *step({ signal, allowTools }) {
      const stream = await getAi().models.generateContentStream({
        model: config.CHATBOT_MODEL,
        contents,
        config: {
          systemInstruction: system,
          tools: [{ functionDeclarations }],
          toolConfig: {
            // Vòng cuối: cấm gọi thêm công cụ để chắc chắn có câu trả lời cho khách
            functionCallingConfig: {
              mode: allowTools ? FunctionCallingConfigMode.AUTO : FunctionCallingConfigMode.NONE,
            },
          },
          maxOutputTokens: config.CHATBOT_MAX_TOKENS,
          abortSignal: signal,
          ...(config.CHATBOT_THINKING_LEVEL && {
            thinkingConfig: { thinkingLevel: config.CHATBOT_THINKING_LEVEL },
          }),
        },
      });

      // Giữ NGUYÊN các "part" model trả về (kể cả thoughtSignature): Gemini 3.x bắt buộc gửi lại
      // đúng như nhận khi trả kết quả công cụ, thiếu là lỗi 400.
      const modelParts = [];
      const toolCalls = [];
      let usage = { input: 0, output: 0 };
      let finishReason = null;

      for await (const chunk of stream) {
        const candidate = chunk.candidates?.[0];

        for (const part of candidate?.content?.parts ?? []) {
          modelParts.push(part);

          if (part.functionCall) {
            toolCalls.push({
              id: part.functionCall.id ?? `call_${toolCalls.length}`,
              name: part.functionCall.name,
              input: part.functionCall.args ?? {},
              hasId: Boolean(part.functionCall.id),
            });
            yield { type: "status", tool: part.functionCall.name };
          } else if (part.text && !part.thought) {
            yield { type: "delta", text: part.text };
          }
        }

        if (candidate?.finishReason) finishReason = candidate.finishReason;
        if (chunk.usageMetadata) {
          usage = {
            input: chunk.usageMetadata.promptTokenCount ?? 0,
            output:
              (chunk.usageMetadata.candidatesTokenCount ?? 0) + (chunk.usageMetadata.thoughtsTokenCount ?? 0),
          };
        }
      }

      if (modelParts.length > 0) contents.push({ role: "model", parts: modelParts });

      yield { type: "end", toolCalls, usage, finishReason };
    },

    addToolResults(results) {
      contents.push({
        role: "user",
        parts: results.map(({ call, content, isError }) => ({
          functionResponse: {
            ...(call.hasId && { id: call.id }),
            name: call.name,
            response: toResponseObject(content, isError),
          },
        })),
      });
    },
  };
};

const toError = (error) => {
  if (!(error instanceof ApiError)) return null;
  console.error(`[chatbot] Gemini API lỗi ${error.status ?? ""}:`, String(error.message).slice(0, 500));

  const invalidKey = /API key not valid|API_KEY_INVALID|API key expired/i.test(error.message);

  // 429 = hết hạn mức (gói miễn phí giới hạn theo phút và theo ngày)
  if (error.status === 429) {
    return new AppError(503, "Trợ lý AI đang quá tải hoặc đã hết lượt trong lúc này, vui lòng thử lại sau ít phút.");
  }
  if (invalidKey || error.status === 401 || error.status === 403) {
    return new AppError(503, "Trợ lý AI đang bảo trì. Bạn có thể nhắn nhân viên hỗ trợ nhé.");
  }
  if (error.status === 404) return new AppError(503, "Trợ lý AI chưa cấu hình đúng model. Vui lòng báo quản trị viên.");
  return new AppError(502, "Trợ lý AI tạm thời không phản hồi, vui lòng thử lại.");
};

export const geminiProvider = {
  name: "gemini",
  isConfigured: () => Boolean(config.GEMINI_API_KEY),
  missingKeyHint: "GEMINI_API_KEY",
  createSession,
  toError,
};
