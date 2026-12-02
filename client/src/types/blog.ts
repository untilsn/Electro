export interface BlogAuthor {
  id: string;
  name: string;
  avatar: string | null;
}

/** Bài viết ở danh sách / sidebar / bài liên quan (không có nội dung đầy đủ) */
export interface BlogListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  thumbnail: string | null;
  tags: string[];
  author: BlogAuthor | null;
  isFeatured: boolean;
  publishedAt: string;
}

export interface BlogDetail extends BlogListItem {
  /** HTML từ trình soạn thảo (server đã làm sạch) */
  content: string;
}

export interface BlogNeighbor {
  title: string;
  slug: string;
}

export interface BlogDetailData {
  blog: BlogDetail;
  /** Bài cũ hơn */
  prev: BlogNeighbor | null;
  /** Bài mới hơn */
  next: BlogNeighbor | null;
  related: BlogListItem[];
}

export interface BlogTag {
  tag: string;
  count: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BlogListParams {
  page?: number;
  limit?: number;
  tag?: string;
  search?: string;
}

export interface BlogListResponse {
  success: boolean;
  data: BlogListItem[];
  pagination: Pagination;
}
