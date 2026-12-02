/** Các lựa chọn "số dòng mỗi trang" dùng chung cho mọi bảng admin */
export const PAGE_SIZE_OPTIONS = [10, 20, 30] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];

/** Bộ lọc trạng thái hiển thị dùng chung cho các trang danh sách (danh mục, sản phẩm...) */
export type StatusFilter = "all" | "active" | "inactive";

export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "active", label: "Đang hiển thị" },
  { value: "inactive", label: "Đang ẩn" },
];

/** "all" -> undefined (không lọc), còn lại -> true / false cho tham số `isActive` của API */
export const statusToIsActive = (status: StatusFilter): boolean | undefined =>
  status === "all" ? undefined : status === "active";

export const parseStatusFilter = (value: string | null): StatusFilter =>
  value === "active" || value === "inactive" ? value : "all";

export const parsePositiveInt = (value: string | null, fallback: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const parsePageSize = (value: string | null) => {
  const size = parsePositiveInt(value, DEFAULT_PAGE_SIZE);
  return (PAGE_SIZE_OPTIONS as readonly number[]).includes(size) ? size : DEFAULT_PAGE_SIZE;
};
