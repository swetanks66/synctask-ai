import express from "express";

import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  toggleSubtask,
} from "../controllers/taskController.js";

import protect from "../middleware/authMiddleware.js";

import validateRequest from "../middleware/validateRequest.js";

import {
  validateTaskId,
  validateCreateTask,
  validateUpdateTask,
  validateSubtask,
} from "../middleware/taskValidation.js";

const router = express.Router();

// Protect every task route

router.use(protect);

// Create task

router.post("/", validateCreateTask, validateRequest, createTask);

// Get all tasks

router.get("/", getTasks);

// Get single task

router.get("/:id", validateTaskId, validateRequest, getTask);

// Update task

router.patch(
  "/:id",
  validateTaskId,
  validateUpdateTask,
  validateRequest,
  updateTask,
);

// Delete task

router.delete("/:id", validateTaskId, validateRequest, deleteTask);

// Update subtask completion

router.patch(
  "/:id/subtasks/:subtaskId",
  validateTaskId,
  validateSubtask,
  validateRequest,
  toggleSubtask,
);

export default router;
