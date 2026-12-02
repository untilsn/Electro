import type { Pagination, SortOrder } from "@/types/common";

export interface PagedResult<T> {
  items: T[];
  pagination: Pagination;
}

/** Brand / Category khi được populate trong sản phẩm (tuỳ phiên bản toJSON mà có `id` hoặc `_id`) */
export interface EntityRef {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  logo?: string | null;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  isActive: boolean;
}

export type SpecValue = string | number | boolean;

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: EntityRef | string;
  category: EntityRef | string;
  description?: string;
  images: string[];
  thumbnail: string | null;
  specifications?: Record<string, SpecValue>;
  minPrice: number | null;
  maxPrice: number | null;
  listPrice: number | null;
  bestDiscountPercent: number;
  totalStock: number;
  ratingAverage: number;
  ratingCount: number;
  isHot: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Variant {
  id: string;
  product: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  discountPercent: number;
  salePrice: number;
  stock: number;
  image: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ProductDetail extends Product {
  variants: Variant[];
}

// ----------------------------------------------------------------- Tham số / payload

export type ProductSortBy = "createdAt" | "name" | "minPrice" | "totalStock" | "ratingAverage";

export interface ProductListParams {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  brand?: string;
  isActive?: boolean;
  isHot?: boolean;
  sortBy: ProductSortBy;
  sortOrder: SortOrder;
}

export interface VariantInput {
  sku?: string;
  attributes: Record<string, string>;
  price: number;
  discountPercent: number;
  stock: number;
  image?: string | null;
  isActive?: boolean;
}

export interface ProductInput {
  name: string;
  slug?: string;
  brand: string;
  category: string;
  description: string;
  images: string[];
  specifications: Record<string, SpecValue>;
  isActive: boolean;
  isHot: boolean;
}

export interface CreateProductInput extends ProductInput {
  variants: VariantInput[];
}

export interface ProductStatusInput {
  isActive?: boolean;
  isHot?: boolean;
}
