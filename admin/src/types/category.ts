import type { Pagination, SortOrder } from "@/types/common";

export const ATTRIBUTE_TYPES = ["text", "number", "select", "boolean"] as const;
export type AttributeType = (typeof ATTRIBUTE_TYPES)[number];

export interface CategoryRange {
  label?: string;
  min?: number;
  max?: number;
}

/** Thông số kỹ thuật khai báo ở danh mục (dựng form sản phẩm + bộ lọc ở cửa hàng) */
export interface CategoryAttribute {
  name: string;
  key: string;
  type: AttributeType;
  options?: string[];
  unit?: string;
  ranges?: CategoryRange[];
  required: boolean;
  filterable: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  isActive: boolean;
  order: number;
  attributes: CategoryAttribute[];
  /** Số sản phẩm đang thuộc danh mục (server tính) */
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategorySummary {
  total: number;
  active: number;
  inactive: number;
}

export type CategorySortBy = "order" | "name" | "createdAt" | "updatedAt" | "isActive";

export interface CategoryListParams {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  sortBy: CategorySortBy;
  sortOrder: SortOrder;
}

export interface CategoryListResult {
  items: Category[];
  pagination: Pagination;
  summary: CategorySummary;
}

/** Body của POST / PUT /admin/categories */
export interface CategoryPayload {
  name: string;
  slug?: string;
  description: string;
  /** `null` = xóa ảnh; bỏ qua = giữ nguyên */
  image?: string | null;
  isActive?: boolean;
  order: number;
  attributes: CategoryAttribute[];
}
