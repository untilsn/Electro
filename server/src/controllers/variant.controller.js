import {
  createVariant,
  deleteVariant,
  getVariants,
  setBulkDiscount,
  setVariantDiscount,
  updateVariant,
} from "../services/variant.service.js";

export const getVariantsController = async (req, res, next) => {
  try {
    const variants = await getVariants(req.params.productId);

    return res.status(200).json({
      success: true,
      data: variants,
    });
  } catch (error) {
    next(error);
  }
};

export const createVariantController = async (req, res, next) => {
  try {
    const variant = await createVariant(req.params.productId, req.body);

    return res.status(201).json({
      success: true,
      message: "Thêm phân loại thành công!",
      data: variant,
    });
  } catch (error) {
    next(error);
  }
};

export const updateVariantController = async (req, res, next) => {
  try {
    const { productId, variantId } = req.params;
    const variant = await updateVariant(productId, variantId, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật phân loại thành công!",
      data: variant,
    });
  } catch (error) {
    next(error);
  }
};

export const updateVariantDiscountController = async (req, res, next) => {
  try {
    const { productId, variantId } = req.params;
    const variant = await setVariantDiscount(
      productId,
      variantId,
      req.body.discountPercent,
    );

    return res.status(200).json({
      success: true,
      message: "Cập nhật giảm giá thành công!",
      data: variant,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBulkDiscountController = async (req, res, next) => {
  try {
    const { discountPercent, variantIds } = req.body;
    const variants = await setBulkDiscount(
      req.params.productId,
      discountPercent,
      variantIds,
    );

    return res.status(200).json({
      success: true,
      message: "Cập nhật giảm giá thành công!",
      data: variants,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVariantController = async (req, res, next) => {
  try {
    await deleteVariant(req.params.productId, req.params.variantId);

    return res.status(200).json({
      success: true,
      message: "Xóa phân loại thành công!",
    });
  } catch (error) {
    next(error);
  }
};
