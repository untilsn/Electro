import mongoose from "mongoose";
import Category, { CATEGORY_COLLATION } from "../models/category.model.js";
import AppError from "../utils/error.util.js";
import { uploadImageBuffer } from "../utils/cloudinary.util.js";
import {
  countProducts,
  escapeRegex,
  rethrowDuplicate,
} from "../utils/mongo.util.js";
import { generateSlug } from "../utils/slug.util.js";

const DUPLICATE_MESSAGE = "Tên hoặc slug danh mục đã tồn tại.";
const IMAGE_SUB_PATH = "categories";
const IMAGE_SIZE = 600;

/** Đếm sản phẩm theo từng danh mục trong 1 lần truy vấn: Map<categoryId, số sản phẩm>. */
const getProductCountMap = async (ids) => {
  if (ids.length === 0 || !mongoose.modelNames().includes("Product")) {
    return new Map();
  }
  const rows = await mongoose.model("Product").aggregate([
    { $match: { category: { $in: ids } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

const withProductCount = (category, counts) => ({
  ...category.toJSON(),
  productCount: counts.get(String(category._id)) ?? 0,
});

const findByIdOrThrow = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw new AppError(404, "Không tìm thấy danh mục.");
  return category;
};

/** Kiểm tra trùng tên/slug (bỏ qua chính nó khi cập nhật). */
const assertUnique = async ({ name, slug }, excludeId = null) => {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};

  const [nameTaken, slugTaken] = await Promise.all([
    name
      ? Category.exists({ name, ...exclude }).collation(CATEGORY_COLLATION)
      : null,
    slug ? Category.exists({ slug, ...exclude }) : null,
  ]);

  if (nameTaken) throw new AppError(409, "Tên danh mục đã tồn tại.");
  if (slugTaken) throw new AppError(409, "Slug đã được sử dụng.");
};

/**
 * Khi danh mục đã có sản phẩm, specifications của sản phẩm đang dùng các key cũ.
 * Không cho xóa thuộc tính hoặc đổi kiểu dữ liệu để tránh làm hỏng dữ liệu đó.
 */
const assertAttributesSafeToChange = async (category, newAttributes) => {
  const productCount = await countProducts({ category: category._id });
  if (productCount === 0) return;

  for (const oldAttr of category.attributes) {
    const next = newAttributes.find((attr) => attr.key === oldAttr.key);

    if (!next) {
      throw new AppError(
        409,
        `Không thể xóa thuộc tính "${oldAttr.key}" vì danh mục đang có ${productCount} sản phẩm.`,
      );
    }
    if (next.type !== oldAttr.type) {
      throw new AppError(
        409,
        `Không thể đổi kiểu của thuộc tính "${oldAttr.key}" vì danh mục đang có ${productCount} sản phẩm.`,
      );
    }

    if (oldAttr.type === "select") {
      const removed = oldAttr.options.filter((o) => !next.options.includes(o));
      if (removed.length > 0) {
        const inUse = await countProducts({
          category: category._id,
          [`specifications.${oldAttr.key}`]: { $in: removed },
        });
        if (inUse > 0) {
          throw new AppError(
            409,
            `Không thể xóa lựa chọn ${removed.join(", ")} của "${oldAttr.key}" vì có ${inUse} sản phẩm đang dùng.`,
          );
        }
      }
    }
  }
};

// ---------------------------------------------------------------- Client (public)

/** Danh sách danh mục đang hiển thị (không kèm attributes cho nhẹ). */
export const getPublicCategories = async () => {
  return Category.find({ isActive: true })
    .select("-attributes")
    .collation({ locale: "vi" })
    .sort({ order: 1, name: 1 });
};

/** Chi tiết theo slug, kèm attributes để dựng bộ lọc / bảng thông số. */
export const getPublicCategoryBySlug = async (slug) => {
  const category = await Category.findOne({ slug, isActive: true });
  if (!category) throw new AppError(404, "Không tìm thấy danh mục.");
  return category;
};

// ---------------------------------------------------------------- Admin

export const getAdminCategories = async (query) => {
  const { page, limit, search, isActive, sortBy, sortOrder } = query;

  const filter = {};
  if (typeof isActive === "boolean") filter.isActive = isActive;
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const direction = sortOrder === "desc" ? -1 : 1;
  // sắp xếp phụ theo name để thứ tự ổn định khi trùng giá trị
  const sort = { [sortBy]: direction, ...(sortBy !== "name" && { name: 1 }) };

  const [items, total, totalAll, totalActive] = await Promise.all([
    Category.find(filter)
      .collation({ locale: "vi" })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Category.countDocuments(filter),
    Category.countDocuments({}),
    Category.countDocuments({ isActive: true }),
  ]);

  const counts = await getProductCountMap(items.map((item) => item._id));

  return {
    items: items.map((item) => withProductCount(item, counts)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    // Số liệu toàn bộ danh mục (không phụ thuộc bộ lọc) cho thanh thống kê
    summary: {
      total: totalAll,
      active: totalActive,
      inactive: totalAll - totalActive,
    },
  };
};

export const getCategoryById = async (id) => {
  const category = await findByIdOrThrow(id);
  const counts = await getProductCountMap([category._id]);
  return withProductCount(category, counts);
};

export const createCategory = async (data) => {
  const slug = data.slug ?? generateSlug(data.name);
  if (!slug) {
    throw new AppError(400, "Không thể tạo slug từ tên danh mục này.");
  }

  await assertUnique({ name: data.name, slug });

  try {
    return await Category.create({ ...data, slug });
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const updateCategory = async (id, data) => {
  const category = await findByIdOrThrow(id);

  // Slug nằm trong URL nên KHÔNG tự đổi khi đổi tên; chỉ đổi khi admin gửi slug mới.
  const nameChanged = data.name !== undefined && data.name !== category.name;
  const slugChanged = data.slug !== undefined && data.slug !== category.slug;

  await assertUnique(
    {
      name: nameChanged ? data.name : null,
      slug: slugChanged ? data.slug : null,
    },
    category._id,
  );

  if (data.attributes !== undefined) {
    await assertAttributesSafeToChange(category, data.attributes);
  }

  category.set(data);

  try {
    return await category.save();
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const setCategoryStatus = async (id, isActive) => {
  const category = await findByIdOrThrow(id);
  category.isActive = isActive;
  return category.save();
};

export const deleteCategory = async (id) => {
  const category = await findByIdOrThrow(id);

  const productCount = await countProducts({ category: category._id });
  if (productCount > 0) {
    throw new AppError(
      409,
      `Danh mục đang có ${productCount} sản phẩm nên không thể xóa. Hãy ẩn danh mục thay vì xóa.`,
    );
  }

  await category.deleteOne();
};

/** Tải ảnh đại diện lên Cloudinary rồi lưu URL vào danh mục. */
export const updateCategoryImage = async (id, file) => {
  const category = await findByIdOrThrow(id);

  let uploaded;
  try {
    uploaded = await uploadImageBuffer(
      file.buffer,
      `${IMAGE_SUB_PATH}/${category.slug}-${Date.now()}`,
      {
        transformation: [
          { width: IMAGE_SIZE, height: IMAGE_SIZE, crop: "limit", quality: "auto" },
        ],
      },
    );
  } catch (error) {
    console.error("Upload ảnh danh mục lên Cloudinary thất bại:", error);
    throw new AppError(502, "Không thể tải ảnh lên, vui lòng thử lại sau.");
  }

  category.image = uploaded.secure_url;
  return category.save();
};
