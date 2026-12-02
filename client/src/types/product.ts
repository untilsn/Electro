export interface Product {
  id: string | number;
  name: string;
  slug: string;
  category: string;
  /** Slug danh mục (dùng để lọc theo tab ở trang chủ) */
  categorySlug?: string;
  /** Đường dẫn ảnh; để trống sẽ hiển thị khung ảnh mặc định */
  image?: string | null;
  /** Giá gốc (VND) */
  price: number;
  /** Giá khuyến mãi (VND) – có giá trị thì sản phẩm được tính là "đang giảm giá" */
  salePrice?: number | null;
  /** Điểm trung bình 0 – 5 */
  rating: number;
  reviewCount: number;
  featured?: boolean;
  /** Nhãn nhỏ góc ảnh, ví dụ "Hot", "Mới" */
  label?: string;
  /** Sản phẩm có nhiều mức giá (nhiều phân loại): hiển thị "Từ {giá}" */
  priceFrom?: boolean;
  /** Hết hàng: hiện nhãn "Hết hàng" */
  outOfStock?: boolean;
}
