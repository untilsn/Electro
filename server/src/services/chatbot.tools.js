import Order from "../models/order.model.js";
import { getPublicCoupons } from "./coupon.service.js";
import { getMyOrders } from "./order.service.js";
import { getProductFilters, getPublicProductBySlug, getPublicProducts } from "./product.service.js";
import { getProductReviews } from "./review.service.js";
import { publicListProductQuerySchema } from "../validators/product.validator.js";
import AppError from "../utils/error.util.js";

/**
 * Các "công cụ" chatbot được phép gọi. TẤT CẢ chỉ ĐỌC dữ liệu và tái sử dụng service có sẵn
 * (cùng điều kiện "đang bán" như trang shop), nên chatbot không thể sửa dữ liệu hay thấy
 * sản phẩm đã ẩn.
 * Riêng `lookup_my_orders` luôn dùng id người dùng lấy từ token (ctx.user) – KHÔNG nhận id từ AI.
 */

const MAX_RESULT_CHARS = 8000;
const MAX_LIST = 6;

const stripHtml = (value = "") =>
  String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Chuỗi JSON gửi lại cho AI. Quá dài thì rút gọn nhưng vẫn là JSON hợp lệ (Gemini cần parse được) */
const toContent = (result) => {
  const json = JSON.stringify(result);
  return json.length <= MAX_RESULT_CHARS
    ? json
    : JSON.stringify({ note: "Kết quả quá dài nên bị rút gọn.", partial: json.slice(0, MAX_RESULT_CHARS) });
};

const truncate = (value, max) => (value.length > max ? `${value.slice(0, max)}…` : value);

/** Thẻ sản phẩm gọn: dùng cho cả AI đọc lẫn client hiển thị */
const toCard = (product) => ({
  slug: product.slug,
  name: product.name,
  brand: product.brand?.name ?? null,
  category: product.category?.name ?? null,
  minPrice: product.minPrice,
  maxPrice: product.maxPrice,
  listPrice: product.listPrice ?? null,
  bestDiscountPercent: product.bestDiscountPercent ?? 0,
  inStock: (product.totalStock ?? 0) > 0,
  ratingAverage: product.ratingAverage ?? 0,
  ratingCount: product.ratingCount ?? 0,
  image: product.images?.[0] ?? null,
  url: `/shop/${product.slug}`,
});

const formatSpec = ({ name, value, unit }) => {
  const text = typeof value === "boolean" ? (value ? "Có" : "Không") : String(value);
  return `${name}: ${text}${unit ? ` ${unit}` : ""}`;
};

const toDetail = (product) => ({
  ...toCard(product),
  description: truncate(stripHtml(product.description), 700),
  specifications: (product.specificationList ?? []).map(formatSpec),
  variantOptions: product.variantOptions ?? [],
  variants: (product.variants ?? []).map((variant) => ({
    attributes: variant.attributes,
    price: variant.price,
    salePrice: variant.salePrice,
    discountPercent: variant.discountPercent,
    inStock: variant.stock > 0,
    stock: variant.stock,
  })),
});

/**
 * specs: [{ key: "ram", value: "8GB,16GB" }, { key: "screen_size", min: 6, max: 7 }]
 *   -> spec[ram]=8GB,16GB · spec[screen_size][min]=6 · spec[screen_size][max]=7
 * (vẫn nhận dạng object { ram: "16GB", screen_size: { min: 6 } } nếu AI gửi kiểu đó)
 */
const specsToQuery = (specs) => {
  const entries = Array.isArray(specs)
    ? specs.map((item) => [item?.key, item])
    : Object.entries(specs && typeof specs === "object" ? specs : {});

  const query = {};
  for (const [key, raw] of entries) {
    if (typeof key !== "string" || !/^[a-z][a-z0-9_]*$/.test(key)) continue;

    const spec = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : { value: raw };
    if (spec.min !== undefined) query[`spec[${key}][min]`] = spec.min;
    if (spec.max !== undefined) query[`spec[${key}][max]`] = spec.max;
    if (spec.value !== undefined && spec.value !== null) {
      query[`spec[${key}]`] = Array.isArray(spec.value) ? spec.value.join(",") : String(spec.value);
    }
  }
  return query;
};

const runProductSearch = (input, search) => {
  const { value, error } = publicListProductQuerySchema.validate(
    {
      page: 1,
      limit: Math.min(Math.max(Number(input.limit) || 5, 1), MAX_LIST),
      ...(search && { search }),
      ...(input.category && { category: input.category }),
      ...(input.brands?.length && { brand: input.brands.join(",") }),
      ...(input.min_price !== undefined && { minPrice: input.min_price }),
      ...(input.max_price !== undefined && { maxPrice: input.max_price }),
      ...(input.in_stock !== undefined && { inStock: input.in_stock }),
      ...(input.on_sale !== undefined && { onSale: input.on_sale }),
      ...(input.sort && { sort: input.sort }),
      ...(input.category && specsToQuery(input.specs)),
    },
    { abortEarly: false },
  );
  if (error) throw new AppError(400, error.details.map((d) => d.message).join("; "));
  return getPublicProducts(value);
};

/* ----------------------------------------------------------------- Handlers */

const searchProducts = async (input) => {
  const keyword = String(input.query ?? "").trim();
  let { items } = await runProductSearch(input, keyword || undefined);

  // Từ khóa nhiều chữ mà không khớp nguyên cụm -> thử lần lượt từng từ dài nhất
  if (items.length === 0 && keyword.includes(" ")) {
    const tokens = [...new Set(keyword.split(/\s+/))].sort((a, b) => b.length - a.length).slice(0, 3);
    for (const token of tokens) {
      ({ items } = await runProductSearch(input, token));
      if (items.length > 0) break;
    }
  }

  const cards = items.map(toCard);
  return {
    result: {
      count: cards.length,
      note: cards.length === 0 ? "Không có sản phẩm phù hợp. Thử nới bộ lọc hoặc bỏ từ khóa." : undefined,
      products: cards,
    },
    products: cards,
  };
};

const getProductDetails = async ({ slug }) => {
  const detail = toDetail(await getPublicProductBySlug(String(slug)));
  return { result: detail, products: [toCard(detail)] };
};

const compareProducts = async ({ slugs }) => {
  const list = [...new Set((slugs ?? []).map(String))].slice(0, 4);
  if (list.length < 2) throw new AppError(400, "Cần ít nhất 2 sản phẩm để so sánh.");

  const details = await Promise.all(list.map((slug) => getPublicProductBySlug(slug).then(toDetail)));
  return { result: { products: details }, products: details.map(toCard) };
};

const getReviews = async ({ slug, limit }) => {
  const { items, summary } = await getProductReviews(String(slug), {
    page: 1,
    limit: Math.min(Math.max(Number(limit) || 5, 1), 8),
  });

  return {
    result: {
      ratingAverage: summary.ratingAverage,
      ratingCount: summary.ratingCount,
      breakdown: summary.breakdown,
      latestReviews: items.map((review) => ({
        rating: review.rating,
        comment: truncate(stripHtml(review.comment), 240),
      })),
    },
  };
};

const getCatalogOverview = async ({ category }) => {
  const filters = await getProductFilters({ category: category || undefined });

  return {
    result: {
      categories: filters.categories.map(({ slug, name, count }) => ({ slug, name, count })),
      brands: filters.brands.map(({ slug, name, count }) => ({ slug, name, count })),
      priceRange: filters.price,
      // Thuộc tính lọc được của danh mục đang chọn -> dùng cho `specs` của search_products
      filterableAttributes: filters.attributes.map((attr) => ({
        key: attr.key,
        name: attr.name,
        type: attr.type,
        unit: attr.unit,
        options: attr.options?.slice(0, 12).map((option) => option.value),
        ranges: attr.ranges?.map((range) => range.id),
        range: attr.range,
      })),
    },
  };
};

const getActiveCoupons = async () => {
  const coupons = await getPublicCoupons();

  return {
    result: {
      count: coupons.length,
      coupons: coupons.slice(0, 8).map((coupon) => ({
        code: coupon.code,
        description: coupon.description,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount,
        minOrderValue: coupon.minOrderValue,
        endAt: coupon.endAt,
        remaining: coupon.remaining,
      })),
      howToUse: "Khách cần bấm 'Nhận mã' ở trang /coupons trước, rồi áp mã trong giỏ hàng.",
    },
  };
};

const toOrderSummary = (order) => ({
  code: order.code,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  total: order.total,
  shippingFee: order.shippingFee,
  couponCode: order.couponCode ?? null,
  createdAt: order.createdAt,
  cancelReason: order.status === "cancelled" ? order.cancelReason || null : undefined,
  items: order.items.map((item) => ({ name: item.name, quantity: item.quantity })),
  statusHistory: order.statusHistory?.map((entry) => ({ status: entry.status, at: entry.at })),
});

const lookupMyOrders = async ({ code }, { user }) => {
  if (!user) throw new AppError(401, "Cần đăng nhập để xem đơn hàng.");

  if (code) {
    // Lọc theo cả user: đơn của người khác trả về như không tồn tại
    const order = await Order.findOne({ code: String(code).trim().toUpperCase(), user: user._id });
    if (!order) return { result: { found: false, message: "Không tìm thấy đơn hàng với mã này trong tài khoản của bạn." } };
    return { result: { found: true, order: toOrderSummary(order) } };
  }

  const { items, pagination } = await getMyOrders(user._id, { page: 1, limit: 5 });
  return { result: { total: pagination.total, recentOrders: items.map(toOrderSummary) } };
};

/* ----------------------------------------------------------------- Khai báo cho AI */

const TOOL_DEFINITIONS = [
  {
    name: "search_products",
    description:
      "Tìm sản phẩm đang bán theo danh mục, thương hiệu, khoảng giá, thông số kỹ thuật. Trả về danh sách rút gọn (giá, còn hàng, đánh giá, slug). Dùng cho mọi yêu cầu 'tìm / gợi ý / có ... không'.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Từ khóa NGẮN là tên sản phẩm/dòng máy, vd 'iphone 15', 'g502'. Bỏ trống nếu chỉ lọc theo danh mục." },
        category: { type: "string", description: "Slug danh mục (lấy từ get_catalog_overview)." },
        brands: { type: "array", items: { type: "string" }, description: "Slug các thương hiệu." },
        min_price: { type: "integer", description: "Giá tối thiểu (VND)." },
        max_price: { type: "integer", description: "Giá tối đa (VND)." },
        in_stock: { type: "boolean", description: "true = chỉ sản phẩm còn hàng." },
        on_sale: { type: "boolean", description: "true = chỉ sản phẩm đang giảm giá." },
        sort: { type: "string", enum: ["featured", "newest", "price_asc", "price_desc", "rating", "discount"], description: "Mặc định featured." },
        specs: {
          type: "array",
          description:
            "Lọc theo thông số kỹ thuật (CẦN có category). key lấy từ filterableAttributes của get_catalog_overview. Thuộc tính chọn: value là các tùy chọn cách nhau dấu phẩy, vd {key:'ram', value:'8GB,16GB'}. Thuộc tính số: dùng min/max, vd {key:'screen_size', min:6, max:7}.",
          items: {
            type: "object",
            properties: {
              key: { type: "string" },
              value: { type: "string" },
              min: { type: "number" },
              max: { type: "number" },
            },
            required: ["key"],
          },
        },
        limit: { type: "integer", description: "Số kết quả (1–6, mặc định 5)." },
      },
    },
  },
  {
    name: "get_product_details",
    description:
      "Lấy chi tiết một sản phẩm: mô tả, thông số kỹ thuật, các phiên bản (màu/dung lượng...) kèm giá và tồn kho.",
    input_schema: {
      type: "object",
      properties: { slug: { type: "string", description: "Slug sản phẩm." } },
      required: ["slug"],
    },
  },
  {
    name: "compare_products",
    description: "Lấy thông số và giá của 2–4 sản phẩm cùng lúc để so sánh.",
    input_schema: {
      type: "object",
      properties: { slugs: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 } },
      required: ["slugs"],
    },
  },
  {
    name: "get_product_reviews",
    description: "Điểm đánh giá trung bình, phân bố số sao và vài đánh giá mới nhất của một sản phẩm.",
    input_schema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        limit: { type: "integer", description: "Số đánh giá mới nhất (1–8, mặc định 5)." },
      },
      required: ["slug"],
    },
  },
  {
    name: "get_catalog_overview",
    description:
      "Danh sách danh mục, thương hiệu, khoảng giá của cửa hàng. Truyền category (slug) để biết thêm các thông số lọc được của danh mục đó.",
    input_schema: {
      type: "object",
      properties: { category: { type: "string", description: "Slug danh mục (tùy chọn)." } },
    },
  },
  {
    name: "get_active_coupons",
    description: "Các mã giảm giá công khai đang phát (giá trị, đơn tối thiểu, hạn dùng).",
    input_schema: { type: "object", properties: {} },
  },
];

const ORDER_TOOL_DEFINITION = {
  name: "lookup_my_orders",
  description:
    "Tra cứu đơn hàng CỦA CHÍNH khách đang đăng nhập: truyền mã đơn (vd EL-2611301234) để xem một đơn, bỏ trống để xem 5 đơn gần nhất.",
  input_schema: {
    type: "object",
    properties: { code: { type: "string", description: "Mã đơn hàng (tùy chọn)." } },
  },
};

const HANDLERS = {
  search_products: searchProducts,
  get_product_details: getProductDetails,
  compare_products: compareProducts,
  get_product_reviews: getReviews,
  get_catalog_overview: getCatalogOverview,
  get_active_coupons: getActiveCoupons,
  lookup_my_orders: lookupMyOrders,
};

/** Khách chưa đăng nhập không được thấy công cụ tra đơn hàng */
export const getToolDefinitions = ({ user }) =>
  user ? [...TOOL_DEFINITIONS, ORDER_TOOL_DEFINITION] : TOOL_DEFINITIONS;

/**
 * Chạy một công cụ do AI yêu cầu.
 * @returns {{ content: string, isError: boolean, products: object[] }}  content: chuỗi JSON gửi lại cho AI
 */
export const executeTool = async (name, input, ctx) => {
  const handler = HANDLERS[name];
  if (!handler || (name === "lookup_my_orders" && !ctx.user)) {
    return { content: JSON.stringify({ error: `Công cụ "${name}" không tồn tại.` }), isError: true, products: [] };
  }

  try {
    const { result, products = [] } = await handler(input ?? {}, ctx);
    return { content: toContent(result), isError: false, products };
  } catch (error) {
    // AppError có thông điệp tiếng Việt an toàn để AI đọc; lỗi lạ thì không lộ chi tiết nội bộ
    if (!(error instanceof AppError)) console.error(`[chatbot] tool ${name} lỗi:`, error);
    const message = error instanceof AppError ? error.message : "Không lấy được dữ liệu, thử lại sau.";
    return { content: JSON.stringify({ error: message }), isError: true, products: [] };
  }
};
