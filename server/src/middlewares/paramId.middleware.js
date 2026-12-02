import AppError from "../utils/error.util.js";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

/**
 * Kiểm tra req.params[paramName] có phải ObjectId hợp lệ không.
 * Dùng: router.get("/:id", validateObjectId(), controller)
 */
export const validateObjectId =
  (paramName = "id") =>
  (req, res, next) => {
    if (!OBJECT_ID_REGEX.test(req.params[paramName] ?? "")) {
      return next(new AppError(400, "ID không hợp lệ"));
    }
    next();
  };
