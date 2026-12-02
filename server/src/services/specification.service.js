import AppError from "../utils/error.util.js";

const MAX_TEXT_LENGTH = 200;

const isBlank = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "");

/**
 * Chuẩn hóa 1 giá trị theo định nghĩa thuộc tính của danh mục.
 * Trả về { value } nếu hợp lệ hoặc { error } nếu không.
 */
const normalizeValue = (attr, raw) => {
  switch (attr.type) {
    case "text": {
      if (typeof raw !== "string") return { error: `${attr.name} phải là chuỗi` };
      const value = raw.trim();
      if (value.length > MAX_TEXT_LENGTH) {
        return { error: `${attr.name} không được quá ${MAX_TEXT_LENGTH} ký tự` };
      }
      return { value };
    }

    case "number": {
      // Nhận số hoặc chuỗi số ("6.3", "6,3") rồi ép về số thật để lọc khoảng được
      const value =
        typeof raw === "number"
          ? raw
          : typeof raw === "string"
            ? Number(raw.trim().replace(",", "."))
            : NaN;
      if (!Number.isFinite(value)) return { error: `${attr.name} phải là số` };
      if (value < 0) return { error: `${attr.name} không được âm` };
      return { value };
    }

    case "select": {
      const value = typeof raw === "string" ? raw.trim() : raw;
      if (!attr.options.includes(value)) {
        return {
          error: `${attr.name} phải là một trong: ${attr.options.join(", ")}`,
        };
      }
      return { value };
    }

    case "boolean": {
      if (typeof raw === "boolean") return { value: raw };
      if (raw === "true") return { value: true };
      if (raw === "false") return { value: false };
      return { error: `${attr.name} phải là true hoặc false` };
    }

    default:
      return { error: `Kiểu dữ liệu của ${attr.name} không được hỗ trợ` };
  }
};

/**
 * Validate specifications của sản phẩm theo Category.attributes:
 *  - không cho key lạ, thiếu thuộc tính required, sai kiểu, giá trị select ngoài options
 *  - trả về object đã chuẩn hóa (trim, ép số, ép boolean)
 */
export const validateSpecifications = (attributes, input = {}) => {
  const errors = {};
  const result = {};
  const known = new Set(attributes.map((attr) => attr.key));

  for (const key of Object.keys(input)) {
    if (!known.has(key)) {
      errors[`specifications.${key}`] =
        `"${key}" không phải thông số của danh mục này`;
    }
  }

  for (const attr of attributes) {
    const field = `specifications.${attr.key}`;
    const raw = input[attr.key];

    if (isBlank(raw)) {
      if (attr.required) errors[field] = `${attr.name} là bắt buộc`;
      continue;
    }

    const { value, error } = normalizeValue(attr, raw);
    if (error) errors[field] = error;
    else result[attr.key] = value;
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(400, "Thông số kỹ thuật không hợp lệ", { errors });
  }

  return result;
};

/** Danh sách thông số để hiển thị: [{ key, name, value, unit }] theo thứ tự khai báo của danh mục. */
export const buildSpecificationList = (attributes, specifications = {}) =>
  attributes
    .filter((attr) => specifications[attr.key] !== undefined)
    .map((attr) => ({
      key: attr.key,
      name: attr.name,
      value: specifications[attr.key],
      ...(attr.unit ? { unit: attr.unit } : {}),
    }));

const SPEC_PARAM = /^spec\[([a-z][a-z0-9_]*)\](?:\[(min|max)\])?$/;
const RANGE_TOKEN = /^(\d+(?:\.\d+)?)?-(\d+(?:\.\d+)?)?$/;

const toList = (value) =>
  (Array.isArray(value) ? value : String(value).split(","))
    .map((item) => String(item).trim())
    .filter(Boolean);

/** Mã của một khoảng lọc, dùng làm giá trị query: { min: 4000, max: 5000 } -> "4000-5000"; { min: 5000 } -> "5000-" */
export const rangeId = (range) => `${range.min ?? ""}-${range.max ?? ""}`;

const formatNumber = (value) => Number(value).toLocaleString("vi-VN");

/** Nhãn hiển thị mặc định của khoảng: "Dưới 6 inch", "6–6,5 inch", "Trên 6,5 inch" */
export const rangeLabel = (range, unit) => {
  const suffix = unit ? ` ${unit}` : "";
  if (range.min == null) return `Dưới ${formatNumber(range.max)}${suffix}`;
  if (range.max == null) return `Trên ${formatNumber(range.min)}${suffix}`;
  return `${formatNumber(range.min)}–${formatNumber(range.max)}${suffix}`;
};

/**
 * Đổi query string thành filter MongoDB cho specifications, theo kiểu lọc của từng thuộc tính:
 *   select  : spec[ram]=8GB&spec[ram]=12GB     (hoặc spec[ram]=8GB,12GB)  -> chọn nhiều ($in)
 *   text    : spec[chip]=Apple A19 Pro          -> chọn nhiều ($in)
 *   boolean : spec[support_5g]=true             (true,false = không lọc)
 *   number  : spec[battery]=4000-5000&spec[battery]=5000-   -> nhiều khoảng (hoặc nhau), min <= x < max
 *             spec[screen_size][min]=6&spec[screen_size][max]=7  -> một khoảng tùy chọn, gồm cả hai đầu
 * Các thuộc tính khác nhau kết hợp bằng "và". Chỉ áp dụng cho thuộc tính filterable; param lạ bị bỏ qua.
 */
export const parseSpecFilters = (attributes, query) => {
  const grouped = {};
  for (const [param, value] of Object.entries(query)) {
    const match = SPEC_PARAM.exec(param);
    if (!match) continue;
    (grouped[match[1]] ??= {})[match[2] ?? "value"] = value;
  }

  const filter = {};
  const and = [];

  for (const attr of attributes) {
    const params = grouped[attr.key];
    if (!attr.filterable || !params) continue;
    const path = `specifications.${attr.key}`;

    if (attr.type === "number") {
      const alternatives = [];
      for (const token of params.value === undefined ? [] : toList(params.value)) {
        const match = RANGE_TOKEN.exec(token);
        if (!match || (match[1] === undefined && match[2] === undefined)) continue;
        alternatives.push({
          [path]: {
            ...(match[1] !== undefined && { $gte: Number(match[1]) }),
            ...(match[2] !== undefined && { $lt: Number(match[2]) }),
          },
        });
      }
      if (alternatives.length) and.push({ $or: alternatives });

      const custom = {};
      const min = Number(params.min);
      const max = Number(params.max);
      if (params.min !== undefined && Number.isFinite(min)) custom.$gte = min;
      if (params.max !== undefined && Number.isFinite(max)) custom.$lte = max;
      if (Object.keys(custom).length) filter[path] = custom;
    } else if (attr.type === "boolean") {
      const values = new Set(params.value === undefined ? [] : toList(params.value));
      if (values.has("true") !== values.has("false")) filter[path] = values.has("true");
    } else if (params.value !== undefined) {
      const values = toList(params.value);
      if (values.length) filter[path] = { $in: values };
    }
  }

  if (and.length) filter.$and = and;
  return filter;
};
