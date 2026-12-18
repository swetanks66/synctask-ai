import express from "express";
import { body } from "express-validator";
import { rateLimit } from "express-rate-limit";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

// Limit authentication attempts

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Try again later.",
  },
});

// Limit password recovery email requests

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many password reset requests. Please try again after 15 minutes.",
  },
});

// Limit password reset attempts

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again later.",
  },
});

// Register

router.post(
  "/register",
  authLimiter,
  [
    body("name")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage("Name must be 2-60 characters"),

    body("email").isEmail().withMessage("Enter a valid email address"),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .bail()
      .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Password must not exceed 72 bytes"),
  ],
  validateRequest,
  registerUser,
);

// Login

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Enter a valid email address"),

    body("password")
      .isString()
      .bail()
      .notEmpty()
      .withMessage("Password is required")
      .bail()
      .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Invalid password"),
  ],
  validateRequest,
  loginUser,
);

// Forgot password

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  [
    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address"),
  ],
  validateRequest,
  forgotPassword,
);

// Reset password

router.post(
  "/reset-password",
  resetPasswordLimiter,
  [
    body("token")
      .isString()
      .bail()
      .matches(/^[a-f0-9]{64}$/)
      .withMessage("Invalid password reset token"),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .bail()
      .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Password must not exceed 72 bytes"),
  ],
  validateRequest,
  resetPassword,
);

// Protected user profile

router.get("/me", protect, getCurrentUser);

export default router;
