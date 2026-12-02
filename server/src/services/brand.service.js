import mongoose from "mongoose";
import Brand, { BRAND_COLLATION } from "../models/brand.model.js";
import AppError from "../utils/error.util.js";
import { uploadImageBuffer } from "../utils/cloudinary.util.js";
import {
  countProducts,
  escapeRegex,
  rethrowDuplicate,
} from "../utils/mongo.util.js";
import { generateSlug } from "../utils/slug.util.js";

const DUPLICATE_MESSAGE = "Tên hoặc slug thương hiệu đã tồn tại.";
const LOGO_SUB_PATH = "brands";
const LOGO_SIZE = 400;

/** Đếm sản phẩm theo từng thương hiệu trong 1 lần truy vấn: Map<brandId, số sản phẩm>. */
const getProductCountMap = async (ids) => {
  if (ids.length === 0 || !mongoose.modelNames().includes("Product")) {
    return new Map();
  }
  const rows = await mongoose.model("Product").aggregate([
    { $match: { brand: { $in: ids } } },
    { $group: { _id: "$brand", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

const withProductCount = (brand, counts) => ({
  ...brand.toJSON(),
  productCount: counts.get(String(brand._id)) ?? 0,
});

const findByIdOrThrow = async (id) => {
  const brand = await Brand.findById(id);
  if (!brand) throw new AppError(404, "Không tìm thấy thương hiệu.");
  return brand;
};

/** Kiểm tra trùng tên/slug (bỏ qua chính nó khi cập nhật). */
const assertUnique = async ({ name, slug }, excludeId = null) => {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};

  const [nameTaken, slugTaken] = await Promise.all([
    name ? Brand.exists({ name, ...exclude }).collation(BRAND_COLLATION) : null,
    slug ? Brand.exists({ slug, ...exclude }) : null,
  ]);

  if (nameTaken) throw new AppError(409, "Tên thương hiệu đã tồn tại.");
  if (slugTaken) throw new AppError(409, "Slug đã được sử dụng.");
};

// ---------------------------------------------------------------- Client (public)

/** Danh sách thương hiệu đang hiển thị, sắp xếp theo tên. */
export const getPublicBrands = async () => {
  return Brand.find({ isActive: true })
    .collation({ locale: "vi" })
    .sort({ name: 1 });
};

/** Chi tiết theo slug - dùng cho trang thương hiệu. */
export const getPublicBrandBySlug = async (slug) => {
  const brand = await Brand.findOne({ slug, isActive: true });
  if (!brand) throw new AppError(404, "Không tìm thấy thương hiệu.");
  return brand;
};

// ---------------------------------------------------------------- Admin

export const getAdminBrands = async (query) => {
  const { page, limit, search, isActive, sortBy, sortOrder } = query;

  const filter = {};
  if (typeof isActive === "boolean") filter.isActive = isActive;
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const direction = sortOrder === "desc" ? -1 : 1;
  // sắp xếp phụ theo name để thứ tự ổn định khi trùng giá trị
  const sort = { [sortBy]: direction, ...(sortBy !== "name" && { name: 1 }) };

  const [items, total, totalAll, totalActive] = await Promise.all([
    Brand.find(filter)
      .collation({ locale: "vi" })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Brand.countDocuments(filter),
    Brand.countDocuments({}),
    Brand.countDocuments({ isActive: true }),
  ]);

  const counts = await getProductCountMap(items.map((item) => item._id));

  return {
    items: items.map((item) => withProductCount(item, counts)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    // Số liệu toàn bộ thương hiệu (không phụ thuộc bộ lọc) cho các tab trạng thái
    summary: {
      total: totalAll,
      active: totalActive,
      inactive: totalAll - totalActive,
    },
  };
};

export const getBrandById = async (id) => {
  const brand = await findByIdOrThrow(id);
  const counts = await getProductCountMap([brand._id]);
  return withProductCount(brand, counts);
};

export const createBrand = async (data) => {
  const slug = data.slug ?? generateSlug(data.name);
  if (!slug) {
    throw new AppError(400, "Không thể tạo slug từ tên thương hiệu này.");
  }

  await assertUnique({ name: data.name, slug });

  try {
    return await Brand.create({ ...data, slug });
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const updateBrand = async (id, data) => {
  const brand = await findByIdOrThrow(id);

  // Slug nằm trong URL nên KHÔNG tự đổi khi đổi tên; chỉ đổi khi admin gửi slug mới.
  const nameChanged = data.name !== undefined && data.name !== brand.name;
  const slugChanged = data.slug !== undefined && data.slug !== brand.slug;

  await assertUnique(
    {
      name: nameChanged ? data.name : null,
      slug: slugChanged ? data.slug : null,
    },
    brand._id,
  );

  brand.set(data);

  try {
    return await brand.save();
  } catch (error) {
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const setBrandStatus = async (id, isActive) => {
  const brand = await findByIdOrThrow(id);
  brand.isActive = isActive;
  return brand.save();
};

export const deleteBrand = async (id) => {
  const brand = await findByIdOrThrow(id);

  const productCount = await countProducts({ brand: brand._id });
  if (productCount > 0) {
    throw new AppError(
      409,
      `Thương hiệu đang có ${productCount} sản phẩm nên không thể xóa. Hãy ẩn thương hiệu thay vì xóa.`,
    );
  }

  await brand.deleteOne();
};

/** Tải logo lên Cloudinary rồi lưu URL vào thương hiệu. */
export const updateBrandLogo = async (id, file) => {
  const brand = await findByIdOrThrow(id);

  let uploaded;
  try {
    uploaded = await uploadImageBuffer(
      file.buffer,
      `${LOGO_SUB_PATH}/${brand.slug}-${Date.now()}`,
      {
        transformation: [
          { width: LOGO_SIZE, height: LOGO_SIZE, crop: "limit", quality: "auto" },
        ],
      },
    );
  } catch (error) {
    console.error("Upload logo thương hiệu lên Cloudinary thất bại:", error);
    throw new AppError(502, "Không thể tải logo lên, vui lòng thử lại sau.");
  }

  brand.logo = uploaded.secure_url;
  return brand.save();
};
