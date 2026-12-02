// middlewares/validate.middleware.js
import AppError from "../utils/error.util.js";

/**
 * Validate dữ liệu request bằng Joi.
 * @param schema  Joi schema
 * @param source  "body" (mặc định) | "query" | "params"
 *
 * - body : giá trị đã chuẩn hóa (trim, default, strip...) được gán lại vào req.body
 * - query/params : (Express 5 không cho ghi đè req.query) nên giá trị đã chuẩn hóa
 *   nằm ở req.validated.query / req.validated.params
 */
export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
    });

    if (error) {
      // Chuyển errors thành object { field: message }
      const errors = error.details.reduce((acc, detail) => {
        // detail.path là mảng (hỗ trợ nested như user.name)
        const field = detail.path.join(".");
        acc[field] = detail.message;
        return acc;
      }, {});

      // Throw AppError với errors object
      return next(new AppError(400, "Dữ liệu không hợp lệ", { errors }));
    }

    if (source === "body") {
      req.body = value;
    } else {
      req.validated = { ...req.validated, [source]: value };
    }

    next();
  };
};
