/**
 * Trạng thái bộ lọc của trang Shop <-> query string. Đây là NGUỒN SỰ THẬT DUY NHẤT:
 * URL là state, nên nút Back, F5 và chia sẻ link đều đúng. Tên tham số trùng với API backend:
 *   /shop?category=smartphone&brand=apple,samsung&minPrice=10000000&maxPrice=30000000
 *        &spec[ram]=8GB&spec[ram]=12GB&spec[battery]=4000-5000&sort=price_asc&page=2&search=iphone
 */
export const SHOP_PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "featured", label: "Nổi bật" },
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
  { value: "rating", label: "Đánh giá cao" },
  { value: "discount", label: "Giảm giá nhiều" },
  { value: "name", label: "Tên A–Z" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export const DEFAULT_SORT: SortValue = "featured";

export interface SpecRange {
  min?: string;
  max?: string;
}

export interface ShopState {
  search: string;
  /** Slug danh mục; null = tất cả */
  category: string | null;
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  /** Giá trị đã chọn của từng thuộc tính: select/text/boolean ("true"), khoảng số ("4000-5000") */
  specs: Record<string, string[]>;
  /** Khoảng tùy chọn (Từ–Đến) cho thuộc tính số không khai báo sẵn khoảng */
  specRanges: Record<string, SpecRange>;
  sort: SortValue;
  page: number;
}

export const EMPTY_SHOP_STATE: ShopState = {
  search: "",
  category: null,
  brands: [],
  minPrice: null,
  maxPrice: null,
  specs: {},
  specRanges: {},
  sort: DEFAULT_SORT,
  page: 1,
};

const SPEC_VALUE_PARAM = /^spec\[([a-z][a-z0-9_]*)\]$/;
const SPEC_RANGE_PARAM = /^spec\[([a-z][a-z0-9_]*)\]\[(min|max)\]$/;

const SORT_VALUES = new Set<string>(SORT_OPTIONS.map((option) => option.value));

const toNonNegativeInt = (value: string | null) => {
  if (value === null || value.trim() === "") return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : null;
};

export const parseShopParams = (params: URLSearchParams): ShopState => {
  const specs: Record<string, string[]> = {};
  const specRanges: Record<string, SpecRange> = {};

  for (const key of new Set(params.keys())) {
    const valueMatch = SPEC_VALUE_PARAM.exec(key);
    if (valueMatch) {
      const values = [...new Set(params.getAll(key).map((v) => v.trim()).filter(Boolean))];
      if (values.length) specs[valueMatch[1]] = values;
      continue;
    }

    const rangeMatch = SPEC_RANGE_PARAM.exec(key);
    if (rangeMatch) {
      const value = params.get(key)?.trim();
      if (value && Number.isFinite(Number(value))) {
        specRanges[rangeMatch[1]] = { ...specRanges[rangeMatch[1]], [rangeMatch[2]]: value };
      }
    }
  }

  const page = Number(params.get("page"));
  const sort = params.get("sort") ?? "";

  return {
    search: params.get("search")?.trim() ?? "",
    category: params.get("category")?.trim() || null,
    brands: [...new Set((params.get("brand") ?? "").split(",").map((b) => b.trim()).filter(Boolean))],
    minPrice: toNonNegativeInt(params.get("minPrice")),
    maxPrice: toNonNegativeInt(params.get("maxPrice")),
    specs,
    specRanges,
    sort: SORT_VALUES.has(sort) ? (sort as SortValue) : DEFAULT_SORT,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
};

/** State -> query string gọn (bỏ giá trị mặc định, thứ tự ổn định). */
export const serializeShopParams = (state: ShopState): URLSearchParams => {
  const params = new URLSearchParams();

  if (state.search) params.set("search", state.search);
  if (state.category) params.set("category", state.category);
  if (state.brands.length) params.set("brand", state.brands.join(","));
  if (state.minPrice !== null) params.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== null) params.set("maxPrice", String(state.maxPrice));

  for (const key of Object.keys(state.specs).sort()) {
    for (const value of state.specs[key]) params.append(`spec[${key}]`, value);
  }
  for (const key of Object.keys(state.specRanges).sort()) {
    const { min, max } = state.specRanges[key];
    if (min) params.set(`spec[${key}][min]`, min);
    if (max) params.set(`spec[${key}][max]`, max);
  }

  if (state.sort !== DEFAULT_SORT) params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));

  return params;
};

/** State -> tham số gọi API (thêm limit; thông số lọc chỉ có nghĩa khi đã chọn danh mục). */
export const toApiParams = (state: ShopState): URLSearchParams => {
  const params = serializeShopParams(
    state.category ? state : { ...state, specs: {}, specRanges: {} },
  );
  params.set("limit", String(SHOP_PAGE_SIZE));
  return params;
};

/** Số điều kiện lọc đang áp dụng (không tính danh mục, sắp xếp, trang). */
export const countActiveFilters = (state: ShopState) =>
  (state.search ? 1 : 0) +
  state.brands.length +
  (state.minPrice !== null || state.maxPrice !== null ? 1 : 0) +
  Object.values(state.specs).reduce((sum, values) => sum + values.length, 0) +
  Object.keys(state.specRanges).length;

// ---------------------------------------------------------------- Thay đổi state

/** Chọn / bỏ chọn một giá trị trong danh sách. */
export const toggleInList = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/** Đổi danh mục: thương hiệu, giá và thông số của danh mục cũ không còn phù hợp nên bị bỏ; giữ từ khóa và sắp xếp. */
export const withCategory = (state: ShopState, category: string | null): ShopState => ({
  ...state,
  category,
  brands: [],
  minPrice: null,
  maxPrice: null,
  specs: {},
  specRanges: {},
  page: 1,
});

/** Xóa mọi điều kiện lọc nhưng giữ danh mục và cách sắp xếp. */
export const withoutFilters = (state: ShopState): ShopState => ({
  ...EMPTY_SHOP_STATE,
  category: state.category,
  sort: state.sort,
});
