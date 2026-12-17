import api from "./api.js";

// Generate AI task description

export async function generateAIDescription({ title, category, priority }) {
  const response = await api.post("/ai/description", {
    title,
    category,
    priority,
  });

  return {
    description: response.data.description,
    mode: response.data.mode,
  };
}

// Generate AI task subtasks

export async function generateAISubtasks({
  title,
  description,
  category,
  priority,
}) {
  const response = await api.post("/ai/subtasks", {
    title,
    description,
    category,
    priority,
  });

  return {
    subtasks: response.data.subtasks,
    mode: response.data.mode,
  };
}
