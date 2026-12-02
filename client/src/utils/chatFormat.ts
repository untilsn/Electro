import { format, isSameDay, isToday, isYesterday } from "date-fns";

/** Giờ gửi dưới mỗi tin: "14:05" */
export const formatMessageTime = (value: string | number | Date) => format(new Date(value), "HH:mm");

/** Nhãn ngăn cách các ngày trong khung chat: "Hôm nay" / "Hôm qua" / "28/10/2026" */
export const formatDayLabel = (value: string | number | Date) => {
  const date = new Date(value);
  if (isToday(date)) return "Hôm nay";
  if (isYesterday(date)) return "Hôm qua";
  return format(date, "dd/MM/yyyy");
};

export const isSameDayValue = (a: string | number | Date, b: string | number | Date) =>
  isSameDay(new Date(a), new Date(b));
