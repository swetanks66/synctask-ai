import {
  generateDescription,
  generateSubtasks,
} from "../services/aiService.js";

// Allowed task categories and priorities

const categories = ["Work", "Personal", "Learning", "Health"];

const priorities = ["Low", "Medium", "High"];

// Validate incoming task data

function validateTaskInput(body) {
  const {
    title,
    description = "",
    category = "Work",
    priority = "Medium",
  } = body || {};

  if (typeof title !== "string" || !title.trim()) {
    return "Task title is required.";
  }

  if (title.trim().length > 100) {
    return "Task title cannot exceed 100 characters.";
  }

  if (typeof description !== "string" || description.length > 2000) {
    return "Invalid task description.";
  }

  if (!categories.includes(category)) {
    return "Invalid task category.";
  }

  if (!priorities.includes(priority)) {
    return "Invalid task priority.";
  }

  return null;
}

// Generate task description

export async function generateTaskDescription(req, res) {
  try {
    const validationError = validateTaskInput(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { title, category, priority } = req.body;

    const result = await generateDescription({
      title: title.trim(),
      category,
      priority,
    });

    return res.status(200).json({
      success: true,
      message: "Description generated successfully.",
      ...result,
    });
  } catch (error) {
    console.error("AI description generation failed.");

    return res.status(500).json({
      success: false,
      message: "Unable to generate description. Please try again.",
    });
  }
}

// Generate task subtasks

export async function generateTaskSubtasks(req, res) {
  try {
    const validationError = validateTaskInput(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { title, description, category, priority } = req.body;

    const result = await generateSubtasks({
      title: title.trim(),
      description,
      category,
      priority,
    });

    return res.status(200).json({
      success: true,
      message: "Subtasks generated successfully.",
      ...result,
    });
  } catch (error) {
    console.error("AI subtask generation failed.");

    return res.status(500).json({
      success: false,
      message: "Unable to generate subtasks. Please try again.",
    });
  }
}
