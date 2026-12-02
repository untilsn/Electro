import type { Pagination, SortOrder } from "@/types/common";

export const BLOG_STATUSES = ["draft", "published"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export interface BlogAuthor {
  id: string;
  name: string;
  avatar: string | null;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  /** HTML từ trình soạn thảo (chỉ có ở API chi tiết, danh sách không trả về) */
  content?: string;
  thumbnail: string | null;
  tags: string[];
  author: BlogAuthor | null;
  status: BlogStatus;
  isFeatured: boolean;
  /** null khi còn là bản nháp; thời điểm tương lai = hẹn giờ xuất bản */
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type BlogSortBy = "createdAt" | "publishedAt" | "title";

export interface BlogListParams {
  page: number;
  limit: number;
  search?: string;
  status?: BlogStatus;
  isFeatured?: boolean;
  sortBy: BlogSortBy;
  sortOrder: SortOrder;
}

export interface BlogListResult {
  items: Blog[];
  pagination: Pagination;
}

/** Dữ liệu form gửi lên POST / PUT /admin/blogs (multipart/form-data) */
export interface BlogPayload {
  title: string;
  /** Rỗng: server tự sinh từ tiêu đề (khi tạo) hoặc giữ nguyên (khi sửa) */
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  status: BlogStatus;
  isFeatured: boolean;
  /** ISO; null = để server tự đặt (xuất bản ngay / giữ thời điểm cũ) */
  publishedAt: string | null;
  thumbnail?: File;
}
