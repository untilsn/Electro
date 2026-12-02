import {
  addToWishlist,
  clearWishlist,
  getWishlist,
  mergeWishlist,
  removeFromWishlist,
} from "../services/wishlist.service.js";

// `req.user` do middleware authenticate gắn vào

export const getWishlistController = async (req, res, next) => {
  try {
    const data = await getWishlist(req.user._id);

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const addToWishlistController = async (req, res, next) => {
  try {
    const data = await addToWishlist(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: "Đã thêm vào yêu thích",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const mergeWishlistController = async (req, res, next) => {
  try {
    const data = await mergeWishlist(req.user._id, req.body.items);

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlistController = async (req, res, next) => {
  try {
    await removeFromWishlist(req.user._id, req.params.productId);

    return res.status(200).json({
      success: true,
      message: "Đã xóa khỏi yêu thích",
    });
  } catch (error) {
    next(error);
  }
};

export const clearWishlistController = async (req, res, next) => {
  try {
    await clearWishlist(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Đã xóa toàn bộ danh sách yêu thích",
    });
  } catch (error) {
    next(error);
  }
};
