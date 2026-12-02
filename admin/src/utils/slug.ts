/** "Điện thoại" -> "Dien thoai" */
export const removeDiacritics = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");

/** "Điện thoại di động" -> "dien-thoai-di-dong" (khớp SLUG_REGEX của server) */
export const toSlug = (text: string, maxLength?: number) => {
  const slug = removeDiacritics(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return maxLength ? slug.slice(0, maxLength).replace(/-+$/g, "") : slug;
};

/** "Dung lượng pin" -> "dung_luong_pin" (khớp ^[a-z][a-z0-9_]*$, tối đa 30 ký tự) */
export const toAttributeKey = (text: string) => {
  const key = toSlug(text).replace(/-/g, "_");
  if (!key) return "";
  return (/^[a-z]/.test(key) ? key : `attr_${key}`).slice(0, 30);
};
