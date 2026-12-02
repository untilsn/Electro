import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validateObjectId } from "../../middlewares/paramId.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  adminListConversationsQuerySchema,
  messagesQuerySchema,
  updateConversationStatusSchema,
} from "../../validators/conversation.validator.js";

import {
  getAdminConversationController,
  getAdminConversationsController,
  getAdminMessagesController,
  getAdminUnreadSummaryController,
  getMyConversationController,
  getMyMessagesController,
  getOrCreateMyConversationController,
  markAdminConversationReadController,
  markMyConversationReadController,
  updateConversationStatusController,
} from "../../controllers/conversation.controller.js";

/**
 * Client: /api/conversations – chỉ role `user`, mỗi người chỉ thấy conversation của chính mình.
 * Gửi tin nhắn đi qua Socket.IO, không có route REST để gửi.
 */
export const conversationRouter = express.Router();

conversationRouter.use(authenticate, authorize("user"));

conversationRouter
  .get("/me", getMyConversationController)
  .post("/me", getOrCreateMyConversationController)
  .get("/me/messages", validate(messagesQuerySchema, "query"), getMyMessagesController)
  .patch("/me/read", markMyConversationReadController);

/**
 * Admin: /api/admin/conversations – mọi admin xem và quản lý được tất cả conversation.
 * Route cố định ("/unread-summary") phải khai báo trước "/:id".
 */
export const adminConversationRouter = express.Router();

adminConversationRouter.use(authenticate, authorize("admin"));

adminConversationRouter
  .get("/", validate(adminListConversationsQuerySchema, "query"), getAdminConversationsController)
  .get("/unread-summary", getAdminUnreadSummaryController)
  .get("/:id", validateObjectId(), getAdminConversationController)
  .get(
    "/:id/messages",
    validateObjectId(),
    validate(messagesQuerySchema, "query"),
    getAdminMessagesController,
  )
  .patch("/:id/read", validateObjectId(), markAdminConversationReadController)
  .patch(
    "/:id/status",
    validateObjectId(),
    validate(updateConversationStatusSchema),
    updateConversationStatusController,
  );
