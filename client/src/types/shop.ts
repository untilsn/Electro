export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Danh mục từ GET /api/categories (không kèm thuộc tính) */
export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string | null;
}

export interface FilterCategory {
  id: string;
  slug: string;
  name: string;
  /** Số sản phẩm đang bán trong danh mục (không phụ thuộc bộ lọc khác) */
  count: number;
}

export interface FilterBrand {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  count: number;
}

export interface FilterOption {
  value: string | boolean;
  /** Chỉ có ở boolean: "Có" / "Không" */
  label?: string;
  count: number;
}

export interface FilterRange {
  /** Giá trị đưa lên URL, vd "4000-5000", "-4000" (dưới), "5000-" (trên) */
  id: string;
  label: string;
  count: number;
}

/** Một thuộc tính lọc được của danh mục, kèm giá trị đang có sản phẩm */
export interface SpecFilter {
  key: string;
  name: string;
  type: "text" | "number" | "select" | "boolean";
  /** multiple: chọn nhiều | values: chọn nhiều (chữ tự do) | range: khoảng số | boolean: có/không */
  filterType: "multiple" | "values" | "range" | "boolean";
  unit?: string;
  options?: FilterOption[];
  /** number: giá trị nhỏ nhất / lớn nhất đang có */
  range?: { min: number; max: number };
  /** number: các khoảng lọc dạng ô tích (nếu danh mục có khai báo) */
  ranges?: FilterRange[];
}

/** GET /api/products/filters */
export interface ProductFilters {
  categories: FilterCategory[];
  brands: FilterBrand[];
  price: { min: number; max: number } | null;
  attributes: SpecFilter[];
}

/** Một sản phẩm trong GET /api/products */
export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  thumbnail: string | null;
  brand: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
  minPrice: number;
  maxPrice: number;
  /** Giá gốc của lựa chọn rẻ nhất (để gạch ngang khi đang giảm giá) */
  listPrice: number;
  bestDiscountPercent: number;
  totalStock: number;
  ratingAverage: number;
  ratingCount: number;
  isHot: boolean;
}

/** Một dòng trong danh sách yêu thích trên server: thông tin như ở danh sách sản phẩm + thời điểm thêm */
export interface WishlistApiItem extends ProductListItem {
  addedAt: string;
}

export interface ProductsResponse {
  data: ProductListItem[];
  pagination: Pagination;
}

// ---------------------------------------------------------------- Chi tiết sản phẩm

/** Một phiên bản mua hàng. Sản phẩm không phân loại có đúng 1 variant với attributes = {} */
export interface ProductVariantItem {
  id: string;
  sku: string;
  /** { "Màu sắc": "Bạc", "Dung lượng": "256GB" } */
  attributes: Record<string, string>;
  /** Giá gốc */
  price: number;
  discountPercent: number;
  /** Giá bán sau giảm */
  salePrice: number;
  stock: number;
  image?: string | null;
  isActive: boolean;
}

/** Một nhóm lựa chọn để dựng bộ chọn: { name: "Màu sắc", values: ["Bạc", "Cam"] } */
export interface VariantOption {
  name: string;
  values: string[];
}

/** Thông số đã gắn tên + đơn vị theo danh mục */
export interface SpecificationItem {
  key: string;
  name: string;
  value: string | number | boolean;
  unit?: string;
}

/** GET /api/products/:slug */
export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  thumbnail: string | null;
  brand: { id: string; name: string; slug: string; logo: string | null };
  category: { id: string; name: string; slug: string };
  specificationList: SpecificationItem[];
  variants: ProductVariantItem[];
  /** Rỗng = sản phẩm không có phân loại (chỉ có variant mặc định) */
  variantOptions: VariantOption[];
  minPrice: number;
  maxPrice: number;
  listPrice: number;
  bestDiscountPercent: number;
  totalStock: number;
  ratingAverage: number;
  ratingCount: number;
  isHot: boolean;
}

// ---------------------------------------------------------------- Đánh giá

export interface ReviewUser {
  id: string;
  name: string;
  avatar: string | null;
}

export interface ReviewItem {
  id: string;
  user: ReviewUser;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface RatingSummary {
  ratingAverage: number;
  ratingCount: number;
  /** Số đánh giá theo từng mức sao */
  breakdown: Record<"1" | "2" | "3" | "4" | "5", number>;
}

export interface ReviewsResponse {
  data: ReviewItem[];
  pagination: Pagination;
  summary: RatingSummary;
}

export interface ReviewInput {
  rating: number;
  comment: string;
}
