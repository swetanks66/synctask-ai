import Task from "../models/Task.js";

// Only allow editable task properties

const allowedFields = [
  "title",
  "description",
  "priority",
  "category",
  "status",
  "dueDate",
  "minutes",
  "subtasks",
];

function getTaskData(body) {
  const data = {};

  for (const field of allowedFields) {
    if (Object.hasOwn(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
}

// 1. Create task

export async function createTask(req, res, next) {
  try {
    const task = await Task.create({
      ...getTaskData(req.body),
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
}

// 2. Get all tasks belonging to current user

export async function getTasks(req, res, next) {
  try {
    const tasks = await Task.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

// 3. Get single task

export async function getTask(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
}

// 4. Update task

export async function updateTask(req, res, next) {
  try {
    const updates = getTaskData(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
}

// 5. Delete task

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

// 6. Update subtask completion

export async function toggleSubtask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        "subtasks.id": req.params.subtaskId,
      },
      {
        $set: {
          "subtasks.$.completed": req.body.completed,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task or subtask not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subtask updated successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
}
