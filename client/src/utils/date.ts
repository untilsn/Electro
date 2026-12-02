/** "2026-11-11T10:30:00Z" -> "11/11/2026" */
export const formatDate = (value: string | Date) => new Date(value).toLocaleDateString("vi-VN");
