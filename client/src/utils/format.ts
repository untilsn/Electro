const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

/** 31990000 -> "31.990.000 ₫" */
export const formatCurrency = (value: number) => currencyFormatter.format(value);

/** Phần trăm giảm giá, làm tròn: (34.990.000 -> 31.990.000) = 9 */
export const getDiscountPercent = (price: number, salePrice: number) =>
  price > 0 ? Math.round((1 - salePrice / price) * 100) : 0;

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

/** Ngày giờ kiểu Việt Nam, vd 30/11/2026, 14:05 */
export const formatDateTime = (value: string | number | Date) =>
  dateTimeFormatter.format(new Date(value));
