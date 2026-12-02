import {
  collectCoupon,
  createCoupon,
  getAdminCoupons,
  getCouponById,
  getMyCouponIds,
  getMyCoupons,
  getPublicCoupons,
  setCouponStatus,
  updateCoupon,
} from "../services/coupon.service.js";

// ------------------------------------------------------------ Client

/** Công khai: mã đang phát để người dùng nhận */
export const getPublicCouponsController = async (req, res, next) => {
  try {
    const coupons = await getPublicCoupons();

    return res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

/** Ví mã của người đang đăng nhập (`req.user` do middleware authenticate gắn vào) */
export const getMyCouponsController = async (req, res, next) => {
  try {
    const coupons = await getMyCoupons(req.user._id);

    return res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

export const getMyCouponIdsController = async (req, res, next) => {
  try {
    const ids = await getMyCouponIds(req.user._id);

    return res.status(200).json({ success: true, data: ids });
  } catch (error) {
    next(error);
  }
};

export const collectCouponController = async (req, res, next) => {
  try {
    const item = await collectCoupon(req.user._id, req.params.id);

    return res.status(201).json({
      success: true,
      message: "Đã nhận mã giảm giá!",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminCouponsController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getAdminCoupons(req.validated.query);

    return res.status(200).json({ success: true, data: items, pagination, summary });
  } catch (error) {
    next(error);
  }
};

export const getCouponByIdController = async (req, res, next) => {
  try {
    const coupon = await getCouponById(req.params.id);

    return res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

export const createCouponController = async (req, res, next) => {
  try {
    const coupon = await createCoupon(req.body);

    return res.status(201).json({
      success: true,
      message: "Tạo mã giảm giá thành công!",
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCouponController = async (req, res, next) => {
  try {
    const coupon = await updateCoupon(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật mã giảm giá thành công!",
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCouponStatusController = async (req, res, next) => {
  try {
    const coupon = await setCouponStatus(req.params.id, req.body.isActive);

    return res.status(200).json({
      success: true,
      message: coupon.isActive ? "Đã bật mã giảm giá." : "Đã tắt mã giảm giá.",
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};
