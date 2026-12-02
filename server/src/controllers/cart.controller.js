import {
  addCartItem,
  addCartItems,
  applyCoupon,
  clearCart,
  getCart,
  removeCartItem,
  removeCoupon,
  updateCartItemQuantity,
} from "../services/cart.service.js";

// `req.user` do middleware authenticate gắn vào. Mọi API đều trả giỏ hàng đã cập nhật ở `data`
// để client thay thẳng vào cache, không cần gọi lại GET /api/cart.

export const getCartController = async (req, res, next) => {
  try {
    const cart = await getCart(req.user._id);

    return res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const addCartItemController = async (req, res, next) => {
  try {
    const cart = await addCartItem(req.user._id, req.body);

    return res.status(201).json({
      success: true,
      message: "Đã thêm vào giỏ hàng!",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const addCartItemsController = async (req, res, next) => {
  try {
    const { cart, added, skipped } = await addCartItems(req.user._id, req.body.items);

    return res.status(200).json({
      success: true,
      data: cart,
      added,
      skipped,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItemController = async (req, res, next) => {
  try {
    const cart = await updateCartItemQuantity(
      req.user._id,
      req.params.variantId,
      req.body.quantity,
    );

    return res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const removeCartItemController = async (req, res, next) => {
  try {
    const cart = await removeCartItem(req.user._id, req.params.variantId);

    return res.status(200).json({
      success: true,
      message: "Đã xóa sản phẩm khỏi giỏ hàng!",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const clearCartController = async (req, res, next) => {
  try {
    const cart = await clearCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Đã xóa toàn bộ giỏ hàng!",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const applyCouponController = async (req, res, next) => {
  try {
    const cart = await applyCoupon(req.user._id, req.body.code);

    return res.status(200).json({
      success: true,
      message: "Áp dụng mã giảm giá thành công!",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

export const removeCouponController = async (req, res, next) => {
  try {
    const cart = await removeCoupon(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Đã gỡ mã giảm giá!",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};
