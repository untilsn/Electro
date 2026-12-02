/** Một dòng trong giỏ hàng = một phân loại (variant) của sản phẩm */
export interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  category: string;
  image: string | null;
  /** { "Màu sắc": "Bạc", "Dung lượng": "256GB" }; rỗng với sản phẩm không phân loại */
  attributes: Record<string, string>;
  sku: string;
  /** Giá gốc (VND) */
  price: number;
  /** Giá bán sau giảm (VND) */
  salePrice: number;
  discountPercent: number;
  quantity: number;
  stock: number;
  /** Số lượng tối đa chọn được: min(tồn kho, giới hạn mỗi sản phẩm) */
  maxQuantity: number;
  /** Hết hàng: vẫn nằm trong giỏ nhưng không được tính tiền */
  outOfStock: boolean;
  /** salePrice × quantity (0 nếu hết hàng) */
  lineTotal: number;
}

export interface CartCoupon {
  code: string;
  description: string;
  /** Phần trăm giảm (1 - 100) */
  discountValue: number;
  /** Số tiền giảm tối đa (VND); null = không giới hạn */
  maxDiscount: number | null;
  /** Số tiền được giảm thực tế cho giỏ hiện tại */
  discount: number;
}

/** GET /api/cart (và kết quả của mọi thao tác trên giỏ) */
export interface Cart {
  items: CartItem[];
  /** Tổng số lượng các sản phẩm còn hàng (hiển thị ở badge giỏ hàng) */
  totalQuantity: number;
  subtotal: number;
  discount: number;
  total: number;
  coupon: CartCoupon | null;
  /** Thay đổi server tự thực hiện (gỡ sản phẩm ngừng bán, hạ số lượng theo kho, gỡ mã hết hiệu lực...) */
  notices: string[];
}

/** Chỉ định sản phẩm cần thêm: đúng phân loại, hoặc cả sản phẩm (server chỉ nhận khi sản phẩm có 1 phân loại) */
export type CartTarget = { variantId: string } | { productId: string };

export type AddCartItemInput = CartTarget & { quantity?: number };

export interface SkippedCartItem {
  name: string | null;
  message: string;
}

/** POST /api/cart/items/bulk */
export interface AddCartItemsResult {
  cart: Cart;
  added: number;
  skipped: SkippedCartItem[];
}
