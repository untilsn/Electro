const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

/** 31990000 -> "31.990.000 ₫" */
export const formatCurrency = (value: number) => currencyFormatter.format(value);

const compactFormatter = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 284070000 -> "284 Tr" (dùng cho trục biểu đồ, số liệu gọn) */
export const formatCompact = (value: number) => compactFormatter.format(value);

const numberFormatter = new Intl.NumberFormat("vi-VN");

/** 54778 -> "54.778" */
export const formatNumber = (value: number) => numberFormatter.format(value);

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** "2026-10-28T09:15:00Z" -> "28/10/2026" */
export const formatDate = (value: string | number | Date) => dateFormatter.format(new Date(value));

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "2026-10-28T09:15:00Z" -> "28/10/2026 16:15" */
export const formatDateTime = (value: string | number | Date) =>
  dateTimeFormatter.format(new Date(value));
