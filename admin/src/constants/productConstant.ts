import type { SortOrder } from "@/types/common";
import type { ProductSortBy } from "@/types/product";

export const MAX_IMAGES = 5;
export const MAX_VARIANTS = 50;
export const MAX_OPTIONS = 3;
/** Tồn kho từ mức này trở xuống được coi là "sắp hết" */
export const LOW_STOCK = 5;

export interface SortOption {
  value: string;
  label: string;
  sortBy: ProductSortBy;
  sortOrder: SortOrder;
}

export const DEFAULT_SORT = "createdAt:desc";

export const SORT_OPTIONS: SortOption[] = [
  { value: "createdAt:desc", label: "Mới nhất", sortBy: "createdAt", sortOrder: "desc" },
  { value: "createdAt:asc", label: "Cũ nhất", sortBy: "createdAt", sortOrder: "asc" },
  { value: "name:asc", label: "Tên A → Z", sortBy: "name", sortOrder: "asc" },
  { value: "name:desc", label: "Tên Z → A", sortBy: "name", sortOrder: "desc" },
  { value: "minPrice:asc", label: "Giá thấp → cao", sortBy: "minPrice", sortOrder: "asc" },
  { value: "minPrice:desc", label: "Giá cao → thấp", sortBy: "minPrice", sortOrder: "desc" },
  { value: "totalStock:asc", label: "Tồn kho ít nhất", sortBy: "totalStock", sortOrder: "asc" },
  {
    value: "totalStock:desc",
    label: "Tồn kho nhiều nhất",
    sortBy: "totalStock",
    sortOrder: "desc",
  },
  {
    value: "ratingAverage:desc",
    label: "Đánh giá cao nhất",
    sortBy: "ratingAverage",
    sortOrder: "desc",
  },
];

export const findSort = (value: string): SortOption =>
  SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];
