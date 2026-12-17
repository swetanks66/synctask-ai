import express from "express";
import rateLimit from "express-rate-limit";

import protect from "../middleware/authMiddleware.js";

import {
  generateTaskDescription,
  generateTaskSubtasks,
} from "../controllers/aiController.js";

const router = express.Router();

// Protect all AI routes

router.use(protect);

// Limit AI requests per authenticated user

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) => {
    return String(req.user._id || req.user.id);
  },

  message: {
    success: false,
    message: "Too many AI requests. Please try again after one minute.",
  },
});

router.use(aiLimiter);

// Generate task description

router.post("/description", generateTaskDescription);

// Generate task subtasks

router.post("/subtasks", generateTaskSubtasks);

export default router;
