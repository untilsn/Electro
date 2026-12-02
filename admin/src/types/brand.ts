import type { Pagination, SortOrder } from "@/types/common";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  isActive: boolean;
  /** Số sản phẩm đang thuộc thương hiệu (server tính) */
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BrandSummary {
  total: number;
  active: number;
  inactive: number;
}

export type BrandSortBy = "name" | "createdAt" | "updatedAt" | "isActive";

export interface BrandListParams {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  sortBy: BrandSortBy;
  sortOrder: SortOrder;
}

export interface BrandListResult {
  items: Brand[];
  pagination: Pagination;
  summary: BrandSummary;
}

/** Body của POST / PUT /admin/brands */
export interface BrandPayload {
  name: string;
  /** Bỏ trống thì server tự sinh từ tên (khi tạo) hoặc giữ nguyên (khi sửa) */
  slug?: string;
  description: string;
  /** `null` = xóa logo; bỏ qua = giữ nguyên */
  logo?: string | null;
  isActive?: boolean;
}
