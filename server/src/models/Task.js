import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

// Embedded subtask schema

const subtaskSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => randomUUID(),
    },

    title: {
      type: String,
      required: [true, "Subtask title is required"],
      trim: true,
      maxlength: 200,
    },

    completed: {
      type: Boolean,
      default: false,
    },
  },

  {
    _id: false,
  },
);

// Main task schema

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    category: {
      type: String,
      enum: ["Work", "Personal", "Learning", "Health"],
      default: "Work",
    },

    status: {
      type: String,
      enum: ["To Do", "In Progress", "Completed"],
      default: "To Do",
    },

    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },

    minutes: {
      type: Number,
      min: [1, "Estimated time must be positive"],
      default: 25,
      validate: {
        validator: Number.isInteger,
        message: "Estimated time must be an integer",
      },
    },

    subtasks: {
      type: [subtaskSchema],
      default: [],
    },
  },

  {
    timestamps: true,
  },
);

// Database indexes

taskSchema.index({ user: 1, createdAt: -1 });

taskSchema.index({ user: 1, status: 1 });

taskSchema.index({ user: 1, dueDate: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
