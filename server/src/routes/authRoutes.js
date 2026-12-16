import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  registerUser,
  loginUser,
  getCurrentUser,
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

// Protected user profile

router.get("/me", protect, getCurrentUser);

export default router;
