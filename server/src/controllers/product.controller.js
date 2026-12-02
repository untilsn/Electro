import {
  createProduct,
  deleteProduct,
  getAdminProductById,
  getAdminProducts,
  getProductFilters,
  getPublicProductBySlug,
  getPublicProducts,
  setProductStatus,
  updateProduct,
} from "../services/product.service.js";

// ------------------------------------------------------------ Client (public)

export const getPublicProductsController = async (req, res, next) => {
  try {
    const { items, pagination } = await getPublicProducts(req.validated.query);

    return res.status(200).json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductFiltersController = async (req, res, next) => {
  try {
    const filters = await getProductFilters(req.validated.query);

    return res.status(200).json({
      success: true,
      data: filters,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProductBySlugController = async (req, res, next) => {
  try {
    const product = await getPublicProductBySlug(req.params.slug);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminProductsController = async (req, res, next) => {
  try {
    const { items, pagination } = await getAdminProducts(req.validated.query);

    return res.status(200).json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProductByIdController = async (req, res, next) => {
  try {
    const product = await getAdminProductById(req.params.id);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProductController = async (req, res, next) => {
  try {
    const product = await createProduct(req.body);

    return res.status(201).json({
      success: true,
      message: "Tạo sản phẩm thành công!",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductController = async (req, res, next) => {
  try {
    const product = await updateProduct(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật sản phẩm thành công!",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductStatusController = async (req, res, next) => {
  try {
    const product = await setProductStatus(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật trạng thái sản phẩm thành công!",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProductController = async (req, res, next) => {
  try {
    await deleteProduct(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Xóa sản phẩm thành công!",
    });
  } catch (error) {
    next(error);
  }
};
