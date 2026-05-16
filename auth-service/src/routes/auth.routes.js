import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate, authenticateInternal } from "@secure-banking/shared";
import { validate } from "@secure-banking/shared";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";

const router = Router();

// Internal service endpoint for email lookups and other trusted cross-service operations
router.get(
  "/internal/users/:id",
  authenticateInternal,
  authController.getInternalUserProfile,
);

// ─── Public ───────────────────────────────────────────────────────────────────

/**
 * @route  POST /auth/register
 * @desc   Create a new user account
 * @access Public
 */
router.post("/register", validate(registerSchema), authController.register);

/**
 * @route  POST /auth/login
 * @desc   Authenticate and return JWT tokens
 * @access Public
 */
router.post("/login", validate(loginSchema), authController.login);

/**
 * @route  POST /auth/refresh
 * @desc   Issue new access + refresh token pair
 * @access Public (refresh token required)
 */
router.post("/refresh", validate(refreshTokenSchema), authController.refresh);

// ─── Protected ────────────────────────────────────────────────────────────────

/**
 * @route  POST /auth/logout
 * @desc   Logout the current user (client deletes tokens)
 * @access Private
 */
router.post("/logout", authenticate, authController.logout);

/**
 * @route  GET /auth/me
 * @desc   Return the authenticated user's profile with accounts
 * @access Private
 */
router.get("/me", authenticate, authController.getMe);

/**
 * @route  PATCH /auth/change-password
 * @desc   Change the authenticated user's password
 * @access Private
 */
router.patch(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;