import slugify from "slugify";
import latinize from "latinize";

/**
 * Tạo slug không dấu từ tiếng Việt.
 * "Điện thoại" -> "dien-thoai", "Chuột máy tính" -> "chuot-may-tinh"
 */
export const generateSlug = (text) =>
  slugify(latinize(String(text ?? "")), {
    lower: true,
    strict: true,
    trim: true,
  });
