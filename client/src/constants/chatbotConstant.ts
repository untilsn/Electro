export const CHATBOT_NAME = "Trợ lý Electro";
export const CHATBOT_TAGLINE = "AI tư vấn sản phẩm";

/** Hội thoại lưu theo từng tab (sessionStorage), tách riêng theo tài khoản */
export const CHATBOT_STORAGE_PREFIX = "electro-chatbot";

export const CHATBOT_INPUT_MAX_LENGTH = 1000;
/** Chỉ gửi chừng này tin gần nhất lên server (server cũng tự cắt lại) */
export const CHATBOT_MAX_HISTORY = 20;

export const CHATBOT_GREETING =
  "Xin chào! Mình là trợ lý AI của Electro. Mình có thể giúp bạn chọn sản phẩm, so sánh, tìm mã giảm giá hoặc tra cứu đơn hàng.";

export const CHATBOT_SUGGESTIONS = [
  "Gợi ý điện thoại tầm 10 triệu",
  "Laptop nào hợp để học lập trình?",
  "Hiện có mã giảm giá nào không?",
  "Phí ship và chính sách đổi trả thế nào?",
];

export const CHATBOT_FALLBACK_REPLY =
  "Mình chưa có câu trả lời cho câu này, bạn hỏi lại giúp mình nhé.";
export const CHATBOT_DEFAULT_ERROR = "Không kết nối được trợ lý AI, vui lòng thử lại.";

/** Tên công cụ server báo -> câu hiển thị khi AI đang tra cứu */
export const CHATBOT_TOOL_LABELS: Record<string, string> = {
  search_products: "Đang tìm sản phẩm...",
  get_product_details: "Đang xem chi tiết sản phẩm...",
  compare_products: "Đang so sánh sản phẩm...",
  get_product_reviews: "Đang xem đánh giá...",
  get_catalog_overview: "Đang xem danh mục...",
  get_active_coupons: "Đang kiểm tra mã giảm giá...",
  lookup_my_orders: "Đang tra cứu đơn hàng...",
};
