import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListBlogQuerySchema,
  createBlogSchema,
  publicFeaturedQuerySchema,
  publicListBlogQuerySchema,
  updateBlogFeaturedSchema,
  updateBlogSchema,
  updateBlogStatusSchema,
} from "../../validators/blog.validator.js";

import {
  createBlogController,
  deleteBlogController,
  getAdminBlogsController,
  getBlogByIdController,
  getFeaturedBlogsController,
  getPublicBlogBySlugController,
  getPublicBlogsController,
  getPublicTagsController,
  updateBlogController,
  updateBlogFeaturedController,
  updateBlogStatusController,
} from "../../controllers/blog.controller.js";

/** Client: /api/blogs - ai cũng xem được (chỉ bài đã xuất bản) */
export const blogRouter = express.Router();

// Route cố định phải đứng trước "/:slug"
blogRouter
  .get("/", validate(publicListBlogQuerySchema, "query"), getPublicBlogsController)
  .get("/tags", getPublicTagsController)
  .get("/featured", validate(publicFeaturedQuerySchema, "query"), getFeaturedBlogsController)
  .get("/:slug", getPublicBlogBySlugController);

/** Admin: /api/admin/blogs - phải đăng nhập bằng tài khoản admin */
export const adminBlogRouter = express.Router();

adminBlogRouter.use(authenticate, authorize("admin"));

// create/update nhận multipart/form-data: các field chữ + file ảnh ở field `thumbnail`
adminBlogRouter
  .get("/", validate(adminListBlogQuerySchema, "query"), getAdminBlogsController)
  .get("/:id", validateObjectId(), getBlogByIdController)
  .post("/", uploadSingleImage("thumbnail"), validate(createBlogSchema), createBlogController)
  .put(
    "/:id",
    validateObjectId(),
    uploadSingleImage("thumbnail", { required: false }),
    validate(updateBlogSchema),
    updateBlogController,
  )
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateBlogStatusSchema),
    updateBlogStatusController,
  )
  .patch(
    "/:id/featured",
    validateObjectId(),
    validate(updateBlogFeaturedSchema),
    updateBlogFeaturedController,
  )
  .delete("/:id", validateObjectId(), deleteBlogController);
