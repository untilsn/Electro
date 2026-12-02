/** 23:59:59.999 của hôm nay (giờ máy người dùng) */
export const getEndOfToday = () => {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  return date;
};
