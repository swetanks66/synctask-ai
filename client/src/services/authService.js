import api from "./api.js";

export async function registerUser(userData) {
  const response = await api.post("/auth/register", userData);

  return response.data;
}

export async function loginUser(credentials) {
  const response = await api.post("/auth/login", credentials);

  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/auth/me");

  return response.data;
}

// Request password reset email

export async function forgotPassword(email) {
  const response = await api.post(
    "/auth/forgot-password",
    { email },
    { timeout: 60000 },
  );

  return response.data;
}

// Reset password

export async function resetPassword(token, password) {
  const response = await api.post("/auth/reset-password", {
    token,
    password,
  });

  return response.data;
}
