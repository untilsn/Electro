import Product from "../models/product.model.js";
import ProductVariant from "../models/productVariant.model.js";
import AppError from "../utils/error.util.js";
import { rethrowDuplicate } from "../utils/mongo.util.js";
import {
  buildCombinationKey,
  buildSku,
  computeSalePrice,
  isDefaultAttributes,
} from "../utils/product.util.js";

/**
 * Quy ước: mọi sản phẩm có >= 1 variant.
 *  - Không phân loại: đúng 1 variant mặc định (attributes = {}).
 *  - Có phân loại   : mọi variant đều có lựa chọn, cùng bộ tên (vd cùng "Màu sắc" + "Dung lượng").
 * Không trộn variant mặc định với variant có lựa chọn.
 */

const BY_CREATED = { createdAt: 1, _id: 1 };

const badRequest = (field, message) =>
  new AppError(400, message, { errors: { [field]: message } });

const findProductOrThrow = async (productId) => {
  const product = await Product.findById(productId).select("slug");
  if (!product) throw new AppError(404, "Không tìm thấy sản phẩm.");
  return product;
};

const findVariantOrThrow = async (productId, variantId) => {
  const variant = await ProductVariant.findOne({ _id: variantId, product: productId });
  if (!variant) throw new AppError(404, "Không tìm thấy phân loại.");
  return variant;
};

/**
 * Đồng bộ trường tổng hợp (giá thấp/cao, giảm giá, tồn kho) của sản phẩm từ các variant đang bán.
 * Gọi sau mỗi lần thêm/sửa/xóa variant (và sau khi trừ/hoàn kho khi có Order).
 */
export const syncProductAggregates = async (productId) => {
  const variants = await ProductVariant.find({ product: productId, isActive: true })
    .select("price salePrice discountPercent stock")
    .lean();

  let summary = {
    minPrice: null,
    maxPrice: null,
    listPrice: null,
    bestDiscountPercent: 0,
    totalStock: 0,
  };

  if (variants.length > 0) {
    const cheapest = variants.reduce((a, b) => (b.salePrice < a.salePrice ? b : a));
    summary = {
      minPrice: cheapest.salePrice,
      maxPrice: Math.max(...variants.map((v) => v.salePrice)),
      listPrice: cheapest.price,
      bestDiscountPercent: Math.max(...variants.map((v) => v.discountPercent)),
      totalStock: variants.reduce((sum, v) => sum + v.stock, 0),
    };
  }

  await Product.updateOne({ _id: productId }, { $set: summary });
};

/**
 * So khớp tên lựa chọn với các variant đang có (không phân biệt hoa/thường) và trả về
 * attributes đã đổi về đúng cách viết của chúng. Lỗi nếu bộ lựa chọn khác nhau.
 */
const alignOptionNames = (attributes, existingNames, field = "attributes") => {
  const canonical = new Map(existingNames.map((name) => [name.toLowerCase(), name]));
  const given = Object.keys(attributes);

  const sameSet =
    given.length === existingNames.length &&
    new Set(given.map((name) => name.toLowerCase())).size === existingNames.length &&
    given.every((name) => canonical.has(name.toLowerCase()));

  if (!sameSet) {
    throw badRequest(
      field,
      `Các phân loại của sản phẩm phải cùng bộ lựa chọn: ${existingNames.join(", ")}.`,
    );
  }

  return Object.fromEntries(
    given.map((name) => [canonical.get(name.toLowerCase()), attributes[name]]),
  );
};

/**
 * Kiểm tra và chuẩn hóa danh sách variant gửi lên khi TẠO sản phẩm (chưa chạm DB):
 * không trộn mặc định với có lựa chọn, cùng bộ lựa chọn, không trùng tổ hợp/SKU; sinh SKU nếu thiếu.
 */
export const prepareVariants = (productSlug, rawInputs) => {
  const inputs = rawInputs.map((input) => ({ ...input, attributes: input.attributes ?? {} }));

  if (inputs.length > 1 && inputs.some((v) => isDefaultAttributes(v.attributes))) {
    throw badRequest(
      "variants",
      "Sản phẩm chỉ có 1 phân loại mặc định (không có lựa chọn) hoặc nhiều phân loại đều có lựa chọn, không được trộn lẫn.",
    );
  }

  const optionNames = Object.keys(inputs[0].attributes);
  const combinations = new Set();
  const skus = new Set();

  return inputs.map((input, index) => {
    const attributes = alignOptionNames(input.attributes, optionNames, `variants.${index}.attributes`);

    const combination = buildCombinationKey(attributes);
    if (combinations.has(combination)) {
      throw badRequest(`variants.${index}.attributes`, "Phân loại bị trùng trong danh sách.");
    }
    combinations.add(combination);

    const sku = (input.sku ?? buildSku(productSlug, attributes)).slice(0, 80);
    if (skus.has(sku)) {
      throw badRequest(`variants.${index}.sku`, "SKU bị trùng trong danh sách.");
    }
    skus.add(sku);

    return { ...input, attributes, sku };
  });
};

/** SKU phải duy nhất toàn hệ thống. */
export const assertSkusAvailable = async (skus) => {
  const taken = await ProductVariant.findOne({ sku: { $in: skus } }).select("sku").lean();
  if (taken) throw new AppError(409, `SKU ${taken.sku} đã được sử dụng.`);
};

const assertUnique = async ({ productId, attributes, sku }, excludeId = null) => {
  const exclude = excludeId ? { _id: { $ne: excludeId } } : {};

  const [combinationTaken, skuTaken] = await Promise.all([
    attributes
      ? ProductVariant.exists({
          product: productId,
          combinationKey: buildCombinationKey(attributes),
          ...exclude,
        })
      : null,
    sku ? ProductVariant.exists({ sku, ...exclude }) : null,
  ]);

  if (combinationTaken) throw new AppError(409, "Phân loại này đã tồn tại.");
  if (skuTaken) throw new AppError(409, "SKU đã được sử dụng.");
};

export const getVariants = async (productId) => {
  await findProductOrThrow(productId);
  return ProductVariant.find({ product: productId }).sort(BY_CREATED);
};

export const createVariant = async (productId, data) => {
  const product = await findProductOrThrow(productId);
  const others = await ProductVariant.find({ product: productId }).select("attributes").lean();

  let attributes = data.attributes ?? {};
  if (isDefaultAttributes(attributes)) {
    if (others.length > 0) {
      throw new AppError(
        409,
        "Sản phẩm đã có phân loại. Phân loại mặc định (không có lựa chọn) chỉ dành cho sản phẩm có duy nhất một phân loại.",
      );
    }
  } else if (others.length > 0) {
    if (isDefaultAttributes(others[0].attributes)) {
      throw new AppError(
        409,
        "Sản phẩm đang có phân loại mặc định. Hãy gán lựa chọn cho nó (PUT) trước khi thêm phân loại mới.",
      );
    }
    attributes = alignOptionNames(attributes, Object.keys(others[0].attributes));
  }

  const sku = (data.sku ?? buildSku(product.slug, attributes)).slice(0, 80);
  await assertUnique({ productId, attributes, sku });

  try {
    const variant = await ProductVariant.create({ ...data, attributes, sku, product: productId });
    await syncProductAggregates(productId);
    return variant;
  } catch (error) {
    rethrowDuplicate(error, "SKU hoặc phân loại đã tồn tại.");
  }
};

export const updateVariant = async (productId, variantId, input) => {
  const variant = await findVariantOrThrow(productId, variantId);
  const data = { ...input };

  if (data.attributes !== undefined) {
    const others = await ProductVariant.find({ product: productId, _id: { $ne: variant._id } })
      .select("attributes")
      .lean();

    if (isDefaultAttributes(data.attributes)) {
      if (others.length > 0) {
        throw new AppError(409, "Chỉ được bỏ hết lựa chọn khi đây là phân loại duy nhất của sản phẩm.");
      }
    } else if (others.length > 0) {
      data.attributes = alignOptionNames(data.attributes, Object.keys(others[0].attributes));
    }
    // others rỗng: được đặt lựa chọn tự do (vd gán lựa chọn cho variant mặc định)
  }

  const attributesChanged =
    data.attributes !== undefined &&
    buildCombinationKey(data.attributes) !== variant.combinationKey;
  const skuChanged = data.sku !== undefined && data.sku !== variant.sku;

  await assertUnique(
    {
      productId,
      attributes: attributesChanged ? data.attributes : null,
      sku: skuChanged ? data.sku : null,
    },
    variant._id,
  );

  variant.set(data);
  try {
    await variant.save();
  } catch (error) {
    rethrowDuplicate(error, "SKU hoặc phân loại đã tồn tại.");
  }

  await syncProductAggregates(productId);
  return variant;
};

/** Giảm giá cho MỘT variant. discountPercent = 0 để bỏ giảm giá. */
export const setVariantDiscount = async (productId, variantId, discountPercent) => {
  const variant = await findVariantOrThrow(productId, variantId);
  variant.discountPercent = discountPercent;
  await variant.save(); // hook tự tính lại salePrice

  await syncProductAggregates(productId);
  return variant;
};

/** Giảm giá cho nhiều variant cùng lúc (bỏ trống variantIds = tất cả variant của sản phẩm). */
export const setBulkDiscount = async (productId, discountPercent, variantIds) => {
  await findProductOrThrow(productId);

  const variants = await ProductVariant.find({
    product: productId,
    ...(variantIds && { _id: { $in: variantIds } }),
  });

  if (variantIds && variants.length !== variantIds.length) {
    throw new AppError(400, "Có variantId không thuộc sản phẩm này.");
  }

  await ProductVariant.bulkWrite(
    variants.map((variant) => ({
      updateOne: {
        filter: { _id: variant._id },
        update: {
          $set: {
            discountPercent,
            salePrice: computeSalePrice(variant.price, discountPercent),
          },
        },
      },
    })),
  );

  await syncProductAggregates(productId);
  return ProductVariant.find({ product: productId }).sort(BY_CREATED);
};

export const deleteVariant = async (productId, variantId) => {
  const variant = await findVariantOrThrow(productId, variantId);

  // Sản phẩm luôn phải có ít nhất 1 variant
  const count = await ProductVariant.countDocuments({ product: productId });
  if (count <= 1) {
    throw new AppError(
      409,
      "Sản phẩm phải có ít nhất 1 phân loại. Hãy xóa sản phẩm nếu không bán nữa.",
    );
  }

  // TODO: khi có Order/Cart, chặn xóa variant đã được mua (chỉ cho ẩn).
  await variant.deleteOne();
  await syncProductAggregates(productId);
};
