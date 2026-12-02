import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Product, { PRODUCT_COLLATION } from "../models/product.model.js";
import ProductVariant from "../models/productVariant.model.js";
import Review from "../models/review.model.js";
import Wishlist from "../models/wishlist.model.js";
import AppError from "../utils/error.util.js";
import { escapeRegex, rethrowDuplicate } from "../utils/mongo.util.js";
import { generateSlug } from "../utils/slug.util.js";
import {
  buildSpecificationList,
  parseSpecFilters,
  rangeId,
  rangeLabel,
  validateSpecifications,
} from "./specification.service.js";
import {
  assertSkusAvailable,
  prepareVariants,
  syncProductAggregates,
} from "./variant.service.js";

const DUPLICATE_MESSAGE = "Tên hoặc slug sản phẩm đã tồn tại.";
const POPULATE = [
  { path: "brand", select: "name slug logo" },
  { path: "category", select: "name slug" },
];
const LIST_SELECT = "-description -specifications"; // danh sách không cần các trường nặng
const VARIANT_ORDER = { createdAt: 1, _id: 1 };

const PUBLIC_SORTS = {
  // Nổi bật: sản phẩm hot trước, rồi điểm đánh giá, rồi mới nhất
  featured: { isHot: -1, ratingAverage: -1, ratingCount: -1, createdAt: -1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
  price_asc: { minPrice: 1, _id: 1 },
  price_desc: { minPrice: -1, _id: 1 },
  rating: { ratingAverage: -1, ratingCount: -1, _id: 1 },
  discount: { bestDiscountPercent: -1, _id: 1 },
  name: { name: 1 },
};

const fieldError = (field, message) =>
  new AppError(400, message, { errors: { [field]: message } });

const findByIdOrThrow = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new AppError(404, "Không tìm thấy sản phẩm.");
  return product;
};

const loadCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw fieldError("category", "Danh mục không tồn tại.");
  return category;
};

const loadBrand = async (id) => {
  const brand = await Brand.findById(id);
  if (!brand) throw fieldError("brand", "Thương hiệu không tồn tại.");
  return brand;
};

const assertUnique = async ({ name, slug }, excludeId = null) => {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};

  const [nameTaken, slugTaken] = await Promise.all([
    name
      ? Product.exists({ name, ...exclude }).collation(PRODUCT_COLLATION)
      : null,
    slug ? Product.exists({ slug, ...exclude }) : null,
  ]);

  if (nameTaken) throw new AppError(409, "Tên sản phẩm đã tồn tại.");
  if (slugTaken) throw new AppError(409, "Slug đã được sử dụng.");
};

const paginate = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const toList = (value) =>
  String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/** Danh sách lựa chọn để dựng bộ chọn variant: [{ name: "Màu sắc", values: ["Bạc", "Cam"] }] */
const buildVariantOptions = (variants) => {
  const options = new Map();
  for (const variant of variants) {
    for (const [name, value] of Object.entries(variant.attributes)) {
      if (!options.has(name)) options.set(name, []);
      if (!options.get(name).includes(value)) options.get(name).push(value);
    }
  }
  return [...options].map(([name, values]) => ({ name, values }));
};

// ---------------------------------------------------------------- Client (public)

export const getPublicProducts = async (query) => {
  const { page, limit, search, category, brand, minPrice, maxPrice, isHot, inStock, onSale, sort } = query;

  const [categories, brands] = await Promise.all([
    Category.find({ isActive: true }).select("slug attributes"),
    Brand.find({ isActive: true }).select("slug"),
  ]);

  // Chỉ bán sản phẩm đang bật, thuộc danh mục/thương hiệu đang hiển thị
  // và đã có giá (sản phẩm có variant mà chưa có variant nào thì chưa bán).
  const filter = {
    isActive: true,
    minPrice: { $ne: null },
    category: { $in: categories.map((c) => c._id) },
    brand: { $in: brands.map((b) => b._id) },
  };

  let categoryDoc = null;
  if (category) {
    categoryDoc = categories.find((c) => c.slug === category);
    if (!categoryDoc) throw new AppError(404, "Không tìm thấy danh mục.");
    filter.category = categoryDoc._id;
  }

  if (brand) {
    const slugs = toList(brand);
    filter.brand = {
      $in: brands.filter((b) => slugs.includes(b.slug)).map((b) => b._id),
    };
  }

  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (typeof isHot === "boolean") filter.isHot = isHot;
  if (inStock) filter.totalStock = { $gt: 0 };
  if (onSale) filter.bestDiscountPercent = { $gt: 0 };
  if (minPrice !== undefined) filter.maxPrice = { $gte: minPrice };
  if (maxPrice !== undefined) filter.minPrice.$lte = maxPrice;

  // Lọc theo thông số kỹ thuật (cần chọn danh mục để biết thuộc tính nào lọc được)
  if (categoryDoc) Object.assign(filter, parseSpecFilters(categoryDoc.attributes, query));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .select(LIST_SELECT)
      .populate(POPULATE)
      .collation({ locale: "vi" })
      .sort(PUBLIC_SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, pagination: paginate(page, limit, total) };
};

// ---------------------------------------------------------------- Dữ liệu cho sidebar bộ lọc

/** Điều kiện "đang bán" dùng chung cho danh sách và bộ lọc. */
const sellableFilter = (categories, brands) => ({
  isActive: true,
  minPrice: { $ne: null },
  category: { $in: categories.map((c) => c._id) },
  brand: { $in: brands.map((b) => b._id) },
});

const rangeExpression = (field, range) => ({
  $and: [
    ...(range.min != null ? [{ $gte: [field, range.min] }] : []),
    ...(range.max != null ? [{ $lt: [field, range.max] }] : []),
  ],
});

/** Pipeline thống kê giá trị của 1 thuộc tính (chạy trong $facet). */
const buildAttributeFacet = (attr) => {
  const path = `specifications.${attr.key}`;
  const field = `$${path}`;

  if (attr.type === "number") {
    const rangeCounts = Object.fromEntries(
      (attr.ranges ?? []).map((range, index) => [
        `r${index}`,
        { $sum: { $cond: [rangeExpression(field, range), 1, 0] } },
      ]),
    );
    return [
      { $match: { [path]: { $type: "number" } } },
      { $group: { _id: null, min: { $min: field }, max: { $max: field }, ...rangeCounts } },
    ];
  }

  return [
    { $match: { [path]: { $exists: true, $ne: null } } },
    { $group: { _id: field, count: { $sum: 1 } } },
  ];
};

const formatAttributeFacet = (attr, rows) => {
  const meta = {
    key: attr.key,
    name: attr.name,
    type: attr.type,
    filterType: attr.filterType,
    ...(attr.unit && { unit: attr.unit }),
  };

  if (attr.type === "number") {
    const [stats] = rows;
    if (!stats) return null;
    return {
      ...meta,
      range: { min: stats.min, max: stats.max },
      ...(attr.ranges?.length && {
        ranges: attr.ranges.map((range, index) => ({
          id: rangeId(range),
          label: range.label ?? rangeLabel(range, attr.unit),
          count: stats[`r${index}`] ?? 0,
        })),
      }),
    };
  }

  const counts = new Map(rows.map((row) => [row._id, row.count]));
  let options;

  if (attr.type === "select") {
    options = attr.options
      .filter((value) => counts.has(value))
      .map((value) => ({ value, count: counts.get(value) }));
  } else if (attr.type === "boolean") {
    options = [
      { value: true, label: "Có", count: counts.get(true) },
      { value: false, label: "Không", count: counts.get(false) },
    ].filter((option) => option.count);
  } else {
    options = [...counts]
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), "vi"))
      .map(([value, count]) => ({ value, count }));
  }

  return options.length ? { ...meta, options } : null;
};

/**
 * Dữ liệu dựng sidebar: danh mục (kèm số sản phẩm), thương hiệu, khoảng giá và các thuộc tính lọc được
 * của danh mục đang chọn, mỗi giá trị kèm số sản phẩm. Số lượng tính trên cả danh mục
 * (không thu hẹp theo các bộ lọc khác) và chỉ gồm sản phẩm đang bán.
 */
export const getProductFilters = async ({ category }) => {
  const [categories, brands] = await Promise.all([
    Category.find({ isActive: true }).collation({ locale: "vi" }).sort({ order: 1, name: 1 }),
    Brand.find({ isActive: true }).select("name slug logo"),
  ]);

  const base = sellableFilter(categories, brands);

  let categoryDoc = null;
  if (category) {
    categoryDoc = categories.find((c) => c.slug === category);
    if (!categoryDoc) throw new AppError(404, "Không tìm thấy danh mục.");
  }

  const attributes = (categoryDoc?.attributes ?? []).filter((attr) => attr.filterable);
  const facet = {
    brands: [{ $group: { _id: "$brand", count: { $sum: 1 } } }],
    price: [{ $group: { _id: null, min: { $min: "$minPrice" }, max: { $max: "$maxPrice" } } }],
  };
  attributes.forEach((attr, index) => {
    facet[`attr${index}`] = buildAttributeFacet(attr);
  });

  const [[facets], categoryCounts] = await Promise.all([
    Product.aggregate([
      { $match: categoryDoc ? { ...base, category: categoryDoc._id } : base },
      { $facet: facet },
    ]),
    Product.aggregate([{ $match: base }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);

  const categoryCount = new Map(categoryCounts.map((row) => [String(row._id), row.count]));
  const brandCount = new Map(facets.brands.map((row) => [String(row._id), row.count]));

  return {
    categories: categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      count: categoryCount.get(String(c._id)) ?? 0,
    })),
    brands: brands
      .filter((b) => brandCount.has(String(b._id)))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"))
      .map((b) => ({ id: b.id, slug: b.slug, name: b.name, logo: b.logo, count: brandCount.get(String(b._id)) })),
    price: facets.price[0] ? { min: facets.price[0].min, max: facets.price[0].max } : null,
    attributes: attributes
      .map((attr, index) => formatAttributeFacet(attr, facets[`attr${index}`]))
      .filter(Boolean),
  };
};

export const getPublicProductBySlug = async (slug) => {
  const product = await Product.findOne({ slug, isActive: true })
    .populate({ path: "brand", select: "name slug logo isActive" })
    .populate({ path: "category", select: "name slug attributes isActive" });

  const sellable =
    product &&
    product.brand?.isActive &&
    product.category?.isActive &&
    product.minPrice !== null;
  if (!sellable) throw new AppError(404, "Không tìm thấy sản phẩm.");

  const variants = await ProductVariant.find({ product: product._id, isActive: true }).sort(VARIANT_ORDER);

  return {
    ...product.toJSON(),
    brand: {
      id: product.brand.id,
      name: product.brand.name,
      slug: product.brand.slug,
      logo: product.brand.logo,
    },
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
    },
    specificationList: buildSpecificationList(product.category.attributes, product.specifications),
    variants,
    variantOptions: buildVariantOptions(variants),
  };
};

// ---------------------------------------------------------------- Admin

export const getAdminProducts = async (query) => {
  const { page, limit, search, category, brand, isActive, isHot, sortBy, sortOrder } = query;

  const filter = {};
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (typeof isActive === "boolean") filter.isActive = isActive;
  if (typeof isHot === "boolean") filter.isHot = isHot;
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .select(LIST_SELECT)
      .populate(POPULATE)
      .collation({ locale: "vi" })
      .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, pagination: paginate(page, limit, total) };
};

/** Chi tiết cho trang sửa: kèm toàn bộ variant (cả đang ẩn). */
export const getAdminProductById = async (id) => {
  const product = await findByIdOrThrow(id);
  await product.populate(POPULATE);

  const variants = await ProductVariant.find({ product: product._id }).sort(VARIANT_ORDER);
  return { ...product.toJSON(), variants };
};

/** Tạo sản phẩm kèm variants. Không dùng transaction: lỗi giữa chừng thì xóa phần đã tạo. */
export const createProduct = async ({ variants: variantInputs, ...data }) => {
  const [category] = await Promise.all([loadCategory(data.category), loadBrand(data.brand)]);

  const specifications = validateSpecifications(category.attributes, data.specifications);
  const slug = data.slug ?? generateSlug(data.name);
  if (!slug) throw new AppError(400, "Không thể tạo slug từ tên sản phẩm này.");

  await assertUnique({ name: data.name, slug });

  // Kiểm tra hết trước khi ghi DB
  const variants = prepareVariants(slug, variantInputs);
  await assertSkusAvailable(variants.map((variant) => variant.sku));

  let product;
  try {
    product = await Product.create({ ...data, slug, specifications });
    const created = await ProductVariant.insertMany(
      variants.map((variant) => ({ ...variant, product: product._id })),
    );
    await syncProductAggregates(product._id);

    const fresh = await Product.findById(product._id).populate(POPULATE);
    return { ...fresh.toJSON(), variants: created };
  } catch (error) {
    if (product) {
      await Promise.all([
        Product.deleteOne({ _id: product._id }),
        ProductVariant.deleteMany({ product: product._id }),
      ]);
    }
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const updateProduct = async (id, data) => {
  const product = await findByIdOrThrow(id);
  const payload = { ...data };

  // Slug nằm trong URL nên KHÔNG tự đổi khi đổi tên; chỉ đổi khi admin gửi slug mới.
  const nameChanged = payload.name !== undefined && payload.name !== product.name;
  const slugChanged = payload.slug !== undefined && payload.slug !== product.slug;
  await assertUnique(
    { name: nameChanged ? payload.name : null, slug: slugChanged ? payload.slug : null },
    product._id,
  );

  if (payload.brand !== undefined && String(payload.brand) !== String(product.brand)) {
    await loadBrand(payload.brand);
  }

  // Đổi danh mục hoặc gửi specifications -> validate lại theo danh mục (specifications được thay thế toàn bộ)
  const categoryChanged =
    payload.category !== undefined && String(payload.category) !== String(product.category);
  if (categoryChanged && payload.specifications === undefined) {
    throw fieldError(
      "specifications",
      "Đổi danh mục thì phải gửi lại specifications theo danh mục mới.",
    );
  }
  if (categoryChanged || payload.specifications !== undefined) {
    const category = await loadCategory(payload.category ?? product.category);
    payload.specifications = validateSpecifications(category.attributes, payload.specifications);
  }

  product.set(payload);
  if (payload.specifications !== undefined) product.markModified("specifications");

  try {
    await product.save();
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }

  await product.populate(POPULATE);
  return product;
};

/** Bật/tắt hiển thị (isActive) và đánh dấu nổi bật (isHot). */
export const setProductStatus = async (id, flags) => {
  const product = await findByIdOrThrow(id);
  product.set(flags);
  await product.save();
  await product.populate(POPULATE);
  return product;
};

export const deleteProduct = async (id) => {
  const product = await findByIdOrThrow(id);

  // TODO: khi có Order, chặn xóa sản phẩm đã từng được mua (chỉ cho ẩn).
  await Promise.all([
    ProductVariant.deleteMany({ product: product._id }),
    Review.deleteMany({ product: product._id }),
    Wishlist.deleteMany({ product: product._id }),
  ]);
  await product.deleteOne();
};
