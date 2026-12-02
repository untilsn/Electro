/** Thẻ sản phẩm rút gọn do server gửi kèm câu trả lời của chatbot */
export interface ChatbotProduct {
  slug: string;
  name: string;
  brand: string | null;
  category: string | null;
  minPrice: number;
  maxPrice: number;
  listPrice: number | null;
  bestDiscountPercent: number;
  inStock: boolean;
  ratingAverage: number;
  ratingCount: number;
  image: string | null;
}

export type ChatbotRole = "user" | "assistant";

export interface ChatbotMessage {
  id: string;
  role: ChatbotRole;
  content: string;
  /** Tin báo lỗi của hệ thống (không gửi lại lên server khi hỏi tiếp) */
  isError?: boolean;
}

/** Các sự kiện server phát qua SSE (xem server/src/controllers/chatbot.controller.js) */
export type ChatbotStreamEvent =
  | { type: "delta"; text: string }
  | { type: "status"; tool: string }
  | { type: "products"; items: ChatbotProduct[] }
  | { type: "done" }
  | { type: "error"; message: string };

/** Tin gửi lên server */
export interface ChatbotRequestMessage {
  role: ChatbotRole;
  content: string;
}
