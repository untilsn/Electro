/** Dãy số trang gọn: luôn có trang đầu, trang cuối và các trang quanh trang hiện tại; "…" cho khoảng bị ẩn. */
export const getPageItems = (page: number, totalPages: number): Array<number | "…"> => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const items: Array<number | "…"> = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) items.push("…");
    items.push(p);
  });
  return items;
};
