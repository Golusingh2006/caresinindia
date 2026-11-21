import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  // Synchronize and verify token with backend on initial app load
  useEffect(() => {
    const verifyUser = async () => {
      const currentToken = localStorage.getItem("token");
      if (!currentToken) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/me");
        if (response.data?.success && response.data.user) {
          setUser(response.data.user);
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }
      } catch (err) {
        // Only clear credentials if backend explicitly reports unauthorized (expired/invalid token)
        if (err.response?.status === 401) {
          console.warn("Session expired or invalid token:", err.message);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
          setToken(null);
        } else {
          // If server is temporarily unreachable or offline, keep cached credentials from localStorage
          console.warn("Backend server unreachable or network error, continuing with cached session.");
        }
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Login handler
  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    if (userToken) {
      localStorage.setItem("token", userToken);
    }
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    }
  };

  // Update user profile locally
  const updateUser = (updatedData) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedData };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  };

  // Logout handler
  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (err) {
      console.warn("Logout request failed:", err.message);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      setToken(null);
    }
  };

  const role = user?.role?.toLowerCase() || null;
  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated,
        loading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
