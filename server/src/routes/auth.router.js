import express from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyAccountSchema,
  verifyResetOtpSchema,
} from "../validators/auth.validator.js";

import {
  forgotPasswordController,
  googleAuthController,
  googleCallbackController,
  loginUserController,
  logoutUserController,
  refreshTokenController,
  registerUserController,
  resendVerifyOtpController,
  resetPasswordController,
  verifyAccountController,
  verifyOtpResetPasswordController,
} from "../controllers/auth.controller.js";

const authRouter = express.Router();

authRouter
  .post("/register", validate(registerSchema), registerUserController)
  .post("/login", validate(loginSchema), loginUserController)
  .post(
    "/verify-account",
    validate(verifyAccountSchema),
    verifyAccountController,
  )
  .post("/resend-otp", validate(resendOtpSchema), resendVerifyOtpController)
  .post("/refresh-token", refreshTokenController)
  .post(
    "/forgot-password",
    validate(forgotPasswordSchema),
    forgotPasswordController,
  )
  .post(
    "/verify-otp",
    validate(verifyResetOtpSchema),
    verifyOtpResetPasswordController,
  )
  .post(
    "/reset-password",
    validate(resetPasswordSchema),
    resetPasswordController,
  )
  .get("/google", googleAuthController)
  .get("/google/callback", googleCallbackController)
  .post("/logout", logoutUserController);

export default authRouter;
