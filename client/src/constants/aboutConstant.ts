import { IMAGES } from "@/constants/images";

export interface AboutFeatureData {
  /** Số thứ tự lớn mờ phía sau nhãn, ví dụ "01" */
  number: string;
  label: string;
  /** Class màu cho nhãn */
  labelClassName: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
}

export const ABOUT_FEATURES: AboutFeatureData[] = [
  {
    number: "01",
    label: "Công nghệ",
    labelClassName: "text-primary-hover",
    title: "Công Nghệ Mới Đang Thay Đổi Cách Chúng Ta Sống",
    subtitle: "Cập Nhật Thiết Bị Thông Minh Từng Ngày",
    description:
      "Mỗi năm, điện thoại, đồng hồ thông minh hay tai nghe không dây lại thông minh và gọn nhẹ hơn. Nhưng giữa hàng trăm lựa chọn, đâu mới là thiết bị thật sự hợp với bạn? Đội ngũ Electro theo dõi sát xu hướng công nghệ để tuyển chọn những sản phẩm đáng tiền, giúp bạn tiếp cận cái mới mà không phải mất công tìm hiểu.",
    image: IMAGES.about.primary,
    imageAlt: "Bộ dụng cụ và thiết bị công nghệ đặt trên mặt bàn tối màu",
  },
  {
    number: "02",
    label: "Sản phẩm",
    labelClassName: "text-danger-hover",
    title: "Sản Phẩm Chính Hãng, Chọn Lọc Kỹ Lưỡng",
    subtitle: "Từ Điện Thoại Đến Phụ Kiện, Đủ Cho Mọi Nhu Cầu",
    description:
      "Mọi sản phẩm tại Electro đều được kiểm tra nguồn gốc và chất lượng trước khi lên kệ, kèm thông tin minh bạch về cấu hình, giá bán và chính sách bảo hành. Dù bạn cần một chiếc smartphone mới, đồng hồ thông minh hay phụ kiện nhỏ gọn cho công việc hằng ngày, chúng tôi luôn có lựa chọn đáng tin cậy.",
    image: IMAGES.about.secondary,
    imageAlt: "Điện thoại đặt trên cuốn sổ tay cạnh cành lúa khô",
  },
];

export const WHO_WE_ARE = {
  title: "Chúng Tôi Là Ai",
  subtitle:
    "Electro là cửa hàng thương mại điện tử chuyên về công nghệ, mang sản phẩm chính hãng đến tận tay bạn.",
  description:
    "Bắt đầu từ mong muốn làm cho việc mua sắm đồ công nghệ trở nên đơn giản, Electro xây dựng một nền tảng trực tuyến nơi bạn có thể xem, so sánh và đặt hàng chỉ trong vài phút, với thanh toán an toàn, giao hàng nhanh và hỗ trợ tận tình sau bán hàng.",
  primaryImage: IMAGES.about.story.primary,
  secondaryImage: IMAGES.about.story.secondary,
};

export interface TestimonialData {
  id: number;
  name: string;
  role: string;
  quote: string;
}

/** Dữ liệu mẫu – thay bằng đánh giá thật của khách hàng khi có */
export const TESTIMONIALS: TestimonialData[] = [
  {
    id: 1,
    name: "Nguyễn Minh Anh",
    role: "Khách hàng",
    quote:
      "Đặt điện thoại buổi tối, sáng hôm sau đã nhận được hàng. Sản phẩm chính hãng, đóng gói cẩn thận, thông tin trên website đúng với thực tế. Mua sắm online mà yên tâm như vậy thì mình sẽ quay lại.",
  },
  {
    id: 2,
    name: "Trần Quốc Bảo",
    role: "Khách hàng",
    quote:
      "Mình thích nhất là phần so sánh cấu hình và đánh giá rõ ràng, chọn đồng hồ thông minh không còn bị rối. Khi cần hỗ trợ bảo hành, đội ngũ phản hồi nhanh và nhiệt tình.",
  },
  {
    id: 3,
    name: "Lê Thu Hà",
    role: "Khách hàng",
    quote:
      "Giá minh bạch, nhiều ưu đãi theo ngày và thanh toán rất tiện. Mình đã mua tai nghe và phụ kiện cho cả gia đình ở đây, ai cũng hài lòng.",
  },
];
