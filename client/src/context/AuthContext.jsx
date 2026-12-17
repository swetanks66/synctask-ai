import { createContext, useContext, useState, useEffect } from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session when the page refreshes

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = sessionStorage.getItem("synctask_token");

      try {
        if (token) {
          const data = await getCurrentUser();

          if (active) {
            setUser(data.user);
          }
        }
      } catch (error) {
        if (active) {
          sessionStorage.removeItem("synctask_token");
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener("synctask:unauthorized", handleUnauthorized);

    restoreSession();

    return () => {
      active = false;

      window.removeEventListener("synctask:unauthorized", handleUnauthorized);
    };
  }, []);

  // Login

  async function login(credentials) {
    const data = await loginUser(credentials);

    sessionStorage.setItem("synctask_token", data.token);

    setUser(data.user);

    return data;
  }

  // Registration

  async function register(userData) {
    const data = await registerUser(userData);

    sessionStorage.setItem("synctask_token", data.token);

    setUser(data.user);

    return data;
  }

  // Logout

  function logout() {
    sessionStorage.removeItem("synctask_token");
    sessionStorage.removeItem("synctask_view");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
