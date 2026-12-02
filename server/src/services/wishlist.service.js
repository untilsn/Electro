import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import Wishlist from "../models/wishlist.model.js";
import AppError from "../utils/error.util.js";
import { MAX_WISHLIST_ITEMS } from "../validators/wishlist.validator.js";

// Sản phẩm chỉ hiện khi đang bán: bật, đã có giá, và thuộc danh mục/thương hiệu đang hiển thị
const SELLABLE_PRODUCT = { isActive: true, minPrice: { $ne: null } };

const POPULATE = {
  path: "product",
  match: SELLABLE_PRODUCT,
  select: "-description -specifications",
  populate: [
    { path: "brand", select: "name slug isActive" },
    { path: "category", select: "name slug isActive" },
  ],
};

const isDuplicateError = (error) =>
  error?.code === 11000 ||
  (Array.isArray(error?.writeErrors) && error.writeErrors.every((e) => e.code === 11000));

/** Kẹp thời điểm client gửi về <= bây giờ (tránh đồng hồ lệch làm mục nhảy lên đầu mãi mãi) */
const clampDate = (value) => {
  const now = new Date();
  return value && value < now ? value : now;
};

/** Một dòng wishlist -> cùng cấu trúc với sản phẩm ở GET /api/products (+ addedAt). null nếu sản phẩm không còn bán. */
const toWishlistItem = (row) => {
  const p = row.product;
  if (!p || !p.brand?.isActive || !p.category?.isActive) return null;

  return {
    id: p._id,
    name: p.name,
    slug: p.slug,
    thumbnail: p.images?.[0] ?? null,
    brand: { id: p.brand._id, name: p.brand.name, slug: p.brand.slug },
    category: { id: p.category._id, name: p.category.name, slug: p.category.slug },
    minPrice: p.minPrice,
    maxPrice: p.maxPrice,
    listPrice: p.listPrice,
    bestDiscountPercent: p.bestDiscountPercent,
    totalStock: p.totalStock,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    isHot: p.isHot,
    addedAt: row.addedAt,
  };
};

/** Lọc ra các id sản phẩm đang bán thật sự (tồn tại, bật, có giá, danh mục + thương hiệu bật) */
const findSellableIds = async (ids) => {
  const products = await Product.find({ _id: { $in: ids }, ...SELLABLE_PRODUCT }).select("brand category");
  if (products.length === 0) return new Set();

  const [brands, categories] = await Promise.all([
    Brand.find({ _id: { $in: products.map((p) => p.brand) }, isActive: true }).select("_id"),
    Category.find({ _id: { $in: products.map((p) => p.category) }, isActive: true }).select("_id"),
  ]);
  const brandIds = new Set(brands.map((b) => String(b._id)));
  const categoryIds = new Set(categories.map((c) => String(c._id)));

  return new Set(
    products
      .filter((p) => brandIds.has(String(p.brand)) && categoryIds.has(String(p.category)))
      .map((p) => String(p._id)),
  );
};

/** Danh sách yêu thích của người dùng, mới thêm trước. Sản phẩm đã ẩn/xóa tự bị bỏ qua. */
export const getWishlist = async (userId) => {
  const rows = await Wishlist.find({ user: userId })
    .sort({ addedAt: -1, _id: -1 })
    .limit(MAX_WISHLIST_ITEMS)
    .populate(POPULATE);

  return rows.map(toWishlistItem).filter(Boolean);
};

const getWishlistItem = async (userId, productId) => {
  const row = await Wishlist.findOne({ user: userId, product: productId }).populate(POPULATE);
  return row ? toWishlistItem(row) : null;
};

/** Thêm một sản phẩm. Thêm lại sản phẩm đã có thì giữ nguyên (không lỗi). */
export const addToWishlist = async (userId, { productId, addedAt }) => {
  const sellable = await findSellableIds([productId]);
  if (!sellable.has(String(productId))) {
    throw new AppError(404, "Không tìm thấy sản phẩm.");
  }

  const exists = await Wishlist.exists({ user: userId, product: productId });
  if (!exists) {
    const count = await Wishlist.countDocuments({ user: userId });
    if (count >= MAX_WISHLIST_ITEMS) {
      throw new AppError(
        400,
        `Danh sách yêu thích tối đa ${MAX_WISHLIST_ITEMS} sản phẩm. Hãy xóa bớt trước khi thêm mới.`,
      );
    }

    try {
      await Wishlist.updateOne(
        { user: userId, product: productId },
        { $setOnInsert: { addedAt: clampDate(addedAt) } },
        { upsert: true },
      );
    } catch (error) {
      // 2 request cùng lúc: bên kia đã thêm xong -> coi như thành công
      if (!isDuplicateError(error)) throw error;
    }
  }

  return getWishlistItem(userId, productId);
};

/** Xóa một sản phẩm. Không có sẵn cũng không lỗi (xóa lặp vẫn thành công). */
export const removeFromWishlist = async (userId, productId) => {
  await Wishlist.deleteOne({ user: userId, product: productId });
};

/** Xóa toàn bộ danh sách. */
export const clearWishlist = async (userId) => {
  await Wishlist.deleteMany({ user: userId });
};

/**
 * Gộp nhiều sản phẩm vào danh sách (khách đăng nhập: đưa danh sách trên trình duyệt lên tài khoản;
 * hoặc hoàn tác "Xóa tất cả"). Sản phẩm không còn bán bị bỏ qua, mục đã có giữ nguyên,
 * vượt giới hạn thì lấy các mục mới nhất. Trả về danh sách đầy đủ sau khi gộp.
 */
export const mergeWishlist = async (userId, entries) => {
  // Cùng một sản phẩm gửi nhiều lần: giữ thời điểm sớm nhất
  const byProduct = new Map();
  for (const { productId, addedAt } of entries) {
    const key = String(productId);
    const time = clampDate(addedAt);
    const current = byProduct.get(key);
    if (!current || time < current) byProduct.set(key, time);
  }

  const [sellable, existing, count] = await Promise.all([
    findSellableIds([...byProduct.keys()]),
    Wishlist.find({ user: userId, product: { $in: [...byProduct.keys()] } }).select("product"),
    Wishlist.countDocuments({ user: userId }),
  ]);
  const existingIds = new Set(existing.map((row) => String(row.product)));

  const toAdd = [...byProduct.entries()]
    .filter(([id]) => sellable.has(id) && !existingIds.has(id))
    .sort((a, b) => b[1] - a[1]) // mới nhất trước
    .slice(0, Math.max(0, MAX_WISHLIST_ITEMS - count));

  if (toAdd.length > 0) {
    try {
      await Wishlist.bulkWrite(
        toAdd.map(([productId, addedAt]) => ({
          updateOne: {
            filter: { user: userId, product: productId },
            update: { $setOnInsert: { addedAt } },
            upsert: true,
          },
        })),
        { ordered: false },
      );
    } catch (error) {
      if (!isDuplicateError(error)) throw error;
    }
  }

  return getWishlist(userId);
};
