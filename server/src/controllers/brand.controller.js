import {
  createBrand,
  deleteBrand,
  getAdminBrands,
  getBrandById,
  getPublicBrandBySlug,
  getPublicBrands,
  setBrandStatus,
  updateBrand,
  updateBrandLogo,
} from "../services/brand.service.js";

// ------------------------------------------------------------ Client (public)

export const getPublicBrandsController = async (req, res, next) => {
  try {
    const brands = await getPublicBrands();

    return res.status(200).json({
      success: true,
      data: brands,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicBrandBySlugController = async (req, res, next) => {
  try {
    const brand = await getPublicBrandBySlug(req.params.slug);

    return res.status(200).json({
      success: true,
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminBrandsController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getAdminBrands(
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

export const getBrandByIdController = async (req, res, next) => {
  try {
    const brand = await getBrandById(req.params.id);

    return res.status(200).json({
      success: true,
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

export const createBrandController = async (req, res, next) => {
  try {
    const brand = await createBrand(req.body);

    return res.status(201).json({
      success: true,
      message: "Tạo thương hiệu thành công!",
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBrandController = async (req, res, next) => {
  try {
    const brand = await updateBrand(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật thương hiệu thành công!",
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBrandLogoController = async (req, res, next) => {
  try {
    const brand = await updateBrandLogo(req.params.id, req.file);

    return res.status(200).json({
      success: true,
      message: "Cập nhật logo thương hiệu thành công!",
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBrandStatusController = async (req, res, next) => {
  try {
    const brand = await setBrandStatus(req.params.id, req.body.isActive);

    return res.status(200).json({
      success: true,
      message: brand.isActive
        ? "Đã hiển thị thương hiệu."
        : "Đã ẩn thương hiệu.",
      data: brand,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBrandController = async (req, res, next) => {
  try {
    await deleteBrand(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Xóa thương hiệu thành công!",
    });
  } catch (error) {
    next(error);
  }
};
