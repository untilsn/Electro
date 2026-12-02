import Joi from "joi";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../models/order.model.js";

const options = { stripUnknown: true };

// SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx (khớp validator hồ sơ)
const phone = Joi.string()
  .trim()
  .pattern(/^(?:\+84|0)\d{9,10}$/)
  .required()
  .messages({
    "string.empty": "Vui lòng nhập số điện thoại",
    "string.pattern.base": "Số điện thoại không hợp lệ",
    "any.required": "Vui lòng nhập số điện thoại",
  });

const place = (label) =>
  Joi.object({
    code: Joi.string().trim().max(10).required(),
    name: Joi.string().trim().max(100).required(),
  })
    .required()
    .messages({
      "object.base": `${label} không hợp lệ`,
      "any.required": `Vui lòng chọn ${label}`,
    });

const shippingAddress = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Vui lòng nhập họ và tên người nhận",
    "string.min": "Họ và tên phải có ít nhất 2 ký tự",
    "string.max": "Họ và tên không được quá 60 ký tự",
    "any.required": "Vui lòng nhập họ và tên người nhận",
  }),
  phone,
  addressLine: Joi.string().trim().min(3).max(120).required().messages({
    "string.empty": "Vui lòng nhập số nhà, tên đường",
    "string.min": "Số nhà, tên đường phải có ít nhất 3 ký tự",
    "string.max": "Số nhà, tên đường không được quá 120 ký tự",
    "any.required": "Vui lòng nhập số nhà, tên đường",
  }),
  province: place("Tỉnh/Thành phố"),
  ward: place("Phường/Xã"),
})
  .required()
  .messages({ "any.required": "Vui lòng nhập địa chỉ giao hàng" });

export const createOrderSchema = Joi.object({
  shippingAddress,
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .required()
    .messages({
      "any.only": "Phương thức thanh toán không hợp lệ",
      "any.required": "Vui lòng chọn phương thức thanh toán",
    }),
  note: Joi.string().trim().max(300).allow("", null).default("").messages({
    "string.max": "Ghi chú không được quá 300 ký tự",
  }),
  /** Số tiền khách đã nhìn thấy; lệch với giá hiện tại thì server từ chối để khách xem lại */
  expectedTotal: Joi.number().integer().min(0).required().messages({
    "number.base": "Tổng tiền không hợp lệ",
    "any.required": "Thiếu tổng tiền đơn hàng",
  }),
}).prefs(options);

const status = Joi.string().valid(...ORDER_STATUSES).messages({
  "any.only": "Trạng thái đơn hàng không hợp lệ",
});

/** GET /api/orders: đơn của tôi */
export const listMyOrdersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status,
}).prefs(options);

export const cancelOrderSchema = Joi.object({
  reason: Joi.string().trim().max(200).allow("", null).default("").messages({
    "string.max": "Lý do hủy không được quá 200 ký tự",
  }),
}).prefs(options);

/** GET /api/admin/orders */
export const adminListOrderQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(50).allow("").default(""),
  status,
  paymentStatus: Joi.string().valid(...PAYMENT_STATUSES),
  sortBy: Joi.string().valid("createdAt", "total").default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
}).prefs(options);

export const updateOrderStatusSchema = Joi.object({
  status: status.required().messages({ "any.required": "Vui lòng chọn trạng thái" }),
}).prefs(options);

export const updateOrderPaymentSchema = Joi.object({
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .required()
    .messages({
      "any.only": "Trạng thái thanh toán không hợp lệ",
      "any.required": "Vui lòng chọn trạng thái thanh toán",
    }),
}).prefs(options);
