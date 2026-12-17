import api from "./api.js";

// Convert MongoDB data into frontend format

function normalizeTask(task) {
  return {
    ...task,

    id: task._id,

    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",

    subtasks: task.subtasks || [],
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
  const response = await api.post("/tasks", taskData);

  return normalizeTask(response.data.task);
}

// Update task

export async function updateTask(id, taskData) {
  const response = await api.patch(`/tasks/${id}`, taskData);

  return normalizeTask(response.data.task);
}

// Delete task

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);

  return response.data;
}

// Update subtask completion

export async function updateSubtask(taskId, subtaskId, completed) {
  const response = await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, {
    completed,
  });

  return normalizeTask(response.data.task);
}
