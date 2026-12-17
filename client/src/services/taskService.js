import api from "./api.js";

// Convert MongoDB response into frontend format

function normalizeTask(task) {
  return {
    ...task,

    id: task._id || task.id,

    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",

    subtasks: (task.subtasks || []).map((subtask) => ({
      ...subtask,
      id: subtask.id || subtask._id,
      completed: Boolean(subtask.completed),
    })),
  };
}

// Prepare data before sending it to the backend

function prepareTaskData(task) {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    category: task.category,
    status: task.status,
    dueDate: task.dueDate,
    minutes: Number(task.minutes),

    subtasks: (task.subtasks || []).map((subtask) => ({
      id: subtask.id,
      title: subtask.title,
      completed: Boolean(subtask.completed),
    })),
  };
}

// Get all tasks

export async function getTasks() {
  const response = await api.get("/tasks");

  return response.data.tasks.map(normalizeTask);
}

// Get single task

export async function getTask(id) {
  const response = await api.get(`/tasks/${id}`);

  return normalizeTask(response.data.task);
}

// Create task

export async function createTask(taskData) {
  const response = await api.post("/tasks", prepareTaskData(taskData));

  return normalizeTask(response.data.task);
}

// Update complete task

export async function updateTask(id, taskData) {
  const response = await api.patch(`/tasks/${id}`, prepareTaskData(taskData));

  return normalizeTask(response.data.task);
}

// Update task status

export async function updateTaskStatus(id, status) {
  const response = await api.patch(`/tasks/${id}`, { status });

  return normalizeTask(response.data.task);
}

// Delete task

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);

  return response.data;
}

// Update subtask

export async function updateSubtask(taskId, subtaskId, completed) {
  const response = await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, {
    completed,
  });

  return normalizeTask(response.data.task);
}
