import Joi from "joi";
import { objectId } from "./common.validator.js";

export const MAX_WISHLIST_ITEMS = 200;

/**
 * `addedAt` (không bắt buộc): client gửi lại thời điểm cũ khi hoàn tác xóa hoặc gộp
 * danh sách của khách. Không giới hạn "<= bây giờ" ở đây vì đồng hồ máy khách có thể lệch;
 * service sẽ tự kẹp về thời điểm hiện tại của server.
 */
const wishlistEntry = Joi.object({
  productId: objectId.required().messages({
    "any.required": "Thiếu mã sản phẩm",
    "string.empty": "Thiếu mã sản phẩm",
  }),
  addedAt: Joi.date().iso().messages({
    "date.base": "Thời điểm thêm không hợp lệ",
    "date.format": "Thời điểm thêm không hợp lệ",
  }),
});

export const addWishlistSchema = wishlistEntry;

export const mergeWishlistSchema = Joi.object({
  items: Joi.array().items(wishlistEntry).min(1).max(MAX_WISHLIST_ITEMS).required().messages({
    "array.min": "Danh sách trống",
    "array.max": `Tối đa ${MAX_WISHLIST_ITEMS} sản phẩm mỗi lần`,
    "any.required": "Thiếu danh sách sản phẩm",
  }),
});
