import express from "express";
import {
  authenticate,
  authorize,
} from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminCreateUserSchema,
  adminListUserQuerySchema,
  adminUpdateUserRoleSchema,
  adminUpdateUserSchema,
  adminUpdateUserStatusSchema,
  changePasswordSchema,
  updateProfileSchema,
} from "../../validators/user.validator.js";

import {
  changeMyPasswordController,
  createUserByAdminController,
  deleteUserByAdminController,
  getAdminUserByIdController,
  getAdminUsersController,
  getMyProfileController,
  updateMyAvatarController,
  updateMyProfileController,
  updateUserByAdminController,
  updateUserRoleController,
  updateUserStatusController,
} from "../../controllers/user.controller.js";

/** Client: /api/users - thao tác trên tài khoản của chính người đang đăng nhập */
export const userRouter = express.Router();

userRouter.use(authenticate);

userRouter
  .get("/me", getMyProfileController)
  .patch("/me", validate(updateProfileSchema), updateMyProfileController)
  .put("/me/avatar", uploadSingleImage("avatar"), updateMyAvatarController)
  .put(
    "/me/password",
    validate(changePasswordSchema),
    changeMyPasswordController,
  );


/** Admin: /api/admin/users - phải đăng nhập bằng tài khoản admin */
export const adminUserRouter = express.Router();

adminUserRouter.use(authenticate, authorize("admin"));

adminUserRouter
  .get(
    "/",
    validate(adminListUserQuerySchema, "query"),
    getAdminUsersController,
  )
  .get("/:id", validateObjectId(), getAdminUserByIdController)
  .post("/", validate(adminCreateUserSchema), createUserByAdminController)
  .put(
    "/:id",
    validateObjectId(),
    validate(adminUpdateUserSchema),
    updateUserByAdminController,
  )
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(adminUpdateUserStatusSchema),
    updateUserStatusController,
  )
  .patch(
    "/:id/role",
    validateObjectId(),
    validate(adminUpdateUserRoleSchema),
    updateUserRoleController,
  )
  .delete("/:id", validateObjectId(), deleteUserByAdminController);
