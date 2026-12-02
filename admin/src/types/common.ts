export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type SortOrder = "asc" | "desc";

/** Kết quả thao tác hàng loạt (chạy từng mục song song, gom thành công / thất bại) */
export interface BulkResult {
  succeeded: number;
  failed: number;
  /** Lỗi đầu tiên – để báo cho admin biết vì sao (vd "đang có sản phẩm") */
  firstError?: unknown;
}
