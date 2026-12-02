/**
 * Nội dung tab "Chính sách & điều khoản" ở trang chi tiết sản phẩm.
 * Đây là nội dung mẫu - sửa lại cho đúng chính sách thực tế của cửa hàng.
 */
export type PolicyId = "shipping" | "returns" | "warranty" | "payment" | "terms";

export interface PolicySection {
  id: PolicyId;
  title: string;
  items: string[];
}

export const POLICY_SECTIONS: PolicySection[] = [
  {
    id: "shipping",
    title: "Vận chuyển & giao hàng",
    items: [
      "Miễn phí giao hàng cho đơn từ 500.000₫ trong nội thành.",
      "Giao hàng toàn quốc trong 1–5 ngày làm việc, tùy khu vực.",
      "Bạn được kiểm tra ngoại quan sản phẩm khi nhận hàng.",
    ],
  },
  {
    id: "returns",
    title: "Đổi trả",
    items: [
      "Đổi trả trong 7 ngày nếu sản phẩm lỗi do nhà sản xuất.",
      "Sản phẩm cần còn nguyên hộp, đầy đủ phụ kiện và hóa đơn mua hàng.",
      "Hoàn tiền trong 3–5 ngày làm việc sau khi cửa hàng nhận lại sản phẩm.",
    ],
  },
  {
    id: "warranty",
    title: "Bảo hành",
    items: [
      "Bảo hành chính hãng theo quy định của nhà sản xuất (thường 12 tháng).",
      "Không bảo hành với hư hỏng do người dùng: rơi vỡ, vào nước, tự ý sửa chữa.",
      "Mang sản phẩm tới trung tâm bảo hành chính hãng hoặc cửa hàng để được hỗ trợ.",
    ],
  },
  {
    id: "payment",
    title: "Thanh toán",
    items: [
      "Thanh toán khi nhận hàng (COD).",
      "Thanh toán trực tuyến qua PayPal.",
      "Giá đã bao gồm thuế VAT.",
    ],
  },
  {
    id: "terms",
    title: "Điều khoản sử dụng & bảo mật",
    items: [
      "Hình ảnh chỉ mang tính minh họa, sản phẩm thực tế có thể khác đôi chút về màu sắc.",
      "Cửa hàng có thể từ chối hoặc hủy đơn khi sản phẩm hết hàng hoặc thông tin đặt hàng không hợp lệ.",
      "Thông tin cá nhân của bạn chỉ dùng cho việc xử lý đơn hàng và không chia sẻ cho bên thứ ba.",
    ],
  },
];
