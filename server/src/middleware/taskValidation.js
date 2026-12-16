import { body, param } from "express-validator";

export const validateTaskId = [
  param("id").isMongoId().withMessage("Invalid task ID"),
];

function taskRules(isUpdate = false) {
  const title = body("title");
  const dueDate = body("dueDate");

  if (isUpdate) {
    title.optional();
    dueDate.optional();
  }

  return [
    title
      .isString()
      .bail()
      .trim()
      .isLength({ min: 1, max: 150 })
      .withMessage("Title must be 1-150 characters"),

    body("description")
      .optional()
      .isString()
      .bail()
      .trim()
      .isLength({ max: 2000 }),

    body("priority")
      .optional()
      .isIn(["Low", "Medium", "High"])
      .withMessage("Invalid priority"),

    body("category")
      .optional()
      .isIn(["Work", "Personal", "Learning", "Health"])
      .withMessage("Invalid category"),

    body("status")
      .optional()
      .isIn(["To Do", "In Progress", "Completed"])
      .withMessage("Invalid status"),

    dueDate
      .isString()
      .bail()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .bail()
      .isISO8601({ strict: true })
      .withMessage("Enter a valid YYYY-MM-DD date"),

    body("minutes")
      .optional()
      .isInt({ min: 1, max: 1440 })
      .withMessage("Minutes must be between 1 and 1440")
      .toInt(),

    body("subtasks")
      .optional()
      .isArray({ max: 50 })
      .withMessage("Maximum 50 subtasks allowed"),

    body("subtasks.*.id")
      .optional()
      .isString()
      .bail()
      .isLength({ min: 1, max: 100 }),

    body("subtasks.*.title")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 1, max: 200 }),

    body("subtasks.*.completed")
      .optional()
      .custom((value) => typeof value === "boolean")
      .withMessage("Completed must be a boolean"),

    body("subtasks")
      .optional()
      .custom((items) => {
        if (!Array.isArray(items)) return false;

        const ids = items
          .map((item) => item?.id)
          .filter((id) => id !== undefined);

        return new Set(ids).size === ids.length;
      })
      .withMessage("Subtask IDs must be unique"),
  ];
}

export const validateCreateTask = taskRules();

export const validateUpdateTask = taskRules(true);

export const validateSubtask = [
  param("subtaskId").isLength({ min: 1, max: 100 }),

  body("completed")
    .custom((value) => typeof value === "boolean")
    .withMessage("Completed must be a boolean"),
];
