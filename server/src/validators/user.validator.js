import Joi from "joi";
import { password } from "./auth.validator.js";

const name = Joi.string().trim().min(2).max(60).messages({
  "string.empty": "Họ và tên không được để trống",
  "string.min": "Họ và tên phải có ít nhất 2 ký tự",
  "string.max": "Họ và tên không được quá 60 ký tự",
});

// SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx. Chuỗi rỗng / null = xóa số điện thoại.
const phone = Joi.string()
  .trim()
  .pattern(/^(?:\+84|0)\d{9,10}$/)
  .allow("", null)
  .messages({
    "string.pattern.base": "Số điện thoại không hợp lệ",
  });

// Tỉnh/Thành phố hoặc Phường/Xã lấy từ API địa giới hành chính (code + name)
const place = (label) =>
  Joi.object({
    code: Joi.string().trim().max(10).required(),
    name: Joi.string().trim().max(100).required(),
  })
    .allow(null)
    .messages({
      "object.base": `${label} không hợp lệ`,
      "any.required": `${label} không hợp lệ`,
    });

const address = Joi.object({
  addressLine: Joi.string().trim().max(120).allow("", null).messages({
    "string.max": "Số nhà, tên đường không được quá 120 ký tự",
  }),
  province: place("Tỉnh/Thành phố"),
  ward: place("Phường/Xã"),
})
  // Địa chỉ phải đủ cả Tỉnh/Thành phố lẫn Phường/Xã, hoặc để trống cả hai
  .custom((value, helpers) => {
    if (value.province && !value.ward) return helpers.error("address.needWard");
    if (value.ward && !value.province) return helpers.error("address.needProvince");
    return value;
  })
  .messages({
    "address.needWard": "Vui lòng chọn Phường/Xã",
    "address.needProvince": "Vui lòng chọn Tỉnh/Thành phố",
  });

/** Không có `email`: Joi mặc định từ chối field lạ nên email không thể bị sửa qua API này */
export const updateProfileSchema = Joi.object({ name, phone, address })
  .min(1)
  .messages({
    "object.unknown": "Trường {#label} không được phép cập nhật",
    "object.min": "Không có thông tin nào để cập nhật",
  });

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    "string.empty": "Vui lòng nhập mật khẩu hiện tại",
    "any.required": "Vui lòng nhập mật khẩu hiện tại",
  }),
  newPassword: password.invalid(Joi.ref("currentPassword")).messages({
    "any.invalid": "Mật khẩu mới phải khác mật khẩu hiện tại",
  }),
  confirmPassword: Joi.any()
    .valid(Joi.ref("newPassword"))
    .required()
    .strip()
    .messages({
      "any.only": "Xác nhận mật khẩu không khớp",
      "any.required": "Vui lòng nhập lại mật khẩu mới",
    }),
});

// ---------------------------------------------------------------- Admin

const options = { stripUnknown: true };

const adminEmail = Joi.string().trim().lowercase().email().messages({
  "string.empty": "Email không được để trống",
  "string.email": "Email không hợp lệ",
});

export const adminListUserQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(100).allow("").default(""),
  role: Joi.string().valid("user", "admin"),
  isBanned: Joi.boolean(),
  sortBy: Joi.string()
    .valid("name", "email", "role", "isBanned", "createdAt")
    .default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
}).prefs(options);

/** Admin tạo tài khoản: đã xác minh sẵn, đăng nhập bằng email + mật khẩu do admin đặt */
export const adminCreateUserSchema = Joi.object({
  name: name.required().messages({ "any.required": "Họ và tên là bắt buộc" }),
  email: adminEmail.required().messages({ "any.required": "Email là bắt buộc" }),
  phone,
  password,
  role: Joi.string().valid("user", "admin").default("user").messages({
    "any.only": "Vai trò không hợp lệ",
  }),
}).prefs(options);

/** Email không sửa được. `password` (tuỳ chọn) = admin đặt lại mật khẩu cho tài khoản email */
export const adminUpdateUserSchema = Joi.object({
  name,
  phone,
  password: password.optional(),
})
  .min(1)
  .messages({ "object.min": "Cần ít nhất một trường để cập nhật" })
  .prefs(options);

export const adminUpdateUserStatusSchema = Joi.object({
  isBanned: Joi.boolean().required().messages({
    "boolean.base": "isBanned phải là true hoặc false",
    "any.required": "isBanned là bắt buộc",
  }),
}).prefs(options);

export const adminUpdateUserRoleSchema = Joi.object({
  role: Joi.string().valid("user", "admin").required().messages({
    "any.only": "Vai trò không hợp lệ",
    "any.required": "Vai trò là bắt buộc",
  }),
}).prefs(options);
