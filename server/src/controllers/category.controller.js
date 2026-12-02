import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  getCategoryById,
  getPublicCategories,
  getPublicCategoryBySlug,
  setCategoryStatus,
  updateCategory,
  updateCategoryImage,
} from "../services/category.service.js";

// ------------------------------------------------------------ Client (public)

export const getPublicCategoriesController = async (req, res, next) => {
  try {
    const categories = await getPublicCategories();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicCategoryBySlugController = async (req, res, next) => {
  try {
    const category = await getPublicCategoryBySlug(req.params.slug);

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminCategoriesController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getAdminCategories(
      req.validated.query,
    );

    return res.status(200).json({
      success: true,
      data: items,
      pagination,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryByIdController = async (req, res, next) => {
  try {
    const category = await getCategoryById(req.params.id);

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const createCategoryController = async (req, res, next) => {
  try {
    const category = await createCategory(req.body);

    return res.status(201).json({
      success: true,
      message: "Tạo danh mục thành công!",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryController = async (req, res, next) => {
  try {
    const category = await updateCategory(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật danh mục thành công!",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryImageController = async (req, res, next) => {
  try {
    const category = await updateCategoryImage(req.params.id, req.file);

    return res.status(200).json({
      success: true,
      message: "Cập nhật ảnh danh mục thành công!",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryStatusController = async (req, res, next) => {
  try {
    const category = await setCategoryStatus(req.params.id, req.body.isActive);

    return res.status(200).json({
      success: true,
      message: category.isActive ? "Đã hiển thị danh mục." : "Đã ẩn danh mục.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategoryController = async (req, res, next) => {
  try {
    await deleteCategory(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Xóa danh mục thành công!",
    });
  } catch (error) {
    next(error);
  }
};
