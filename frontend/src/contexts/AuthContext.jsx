import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../lib/api";

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }) {
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(() => localStorage.getItem("auth_token"));
  const [isLoading, setIsLoading]     = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // -------------------------------------------------------------------------
  // Derived
  // -------------------------------------------------------------------------
  const isAuthenticated = Boolean(token && user);

  // -------------------------------------------------------------------------
  // Persist helpers
  // -------------------------------------------------------------------------
  const persistAuth = useCallback((newToken, newUser) => {
    localStorage.setItem("auth_token", newToken);
    localStorage.setItem("auth_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setUser(null);
  }, []);

  // -------------------------------------------------------------------------
  // Fetch current user from /api/auth/me
  // -------------------------------------------------------------------------
  const fetchUser = useCallback(async () => {
    const storedToken = localStorage.getItem("auth_token");
    if (!storedToken) {
      setIsLoading(false);
      setIsInitialized(true);
      return null;
    }

    try {
      setIsLoading(true);
      const response = await api.get("/auth/me");
      const userData = response.data?.data?.user;

      if (userData) {
        setUser(userData);
        localStorage.setItem("auth_user", JSON.stringify(userData));
      }

      return userData;
    } catch (error) {
      // Token is invalid or expired — clear everything
      clearAuth();
      return null;
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [clearAuth]);

  // -------------------------------------------------------------------------
  // Login
  // -------------------------------------------------------------------------
  const login = useCallback(
    async (email, password) => {
      setIsLoading(true);
      try {
        const response = await api.post("/auth/login", { email, password });
        const { token: newToken, user: newUser } = response.data?.data ?? {};

        if (!newToken || !newUser) {
          throw new Error("Invalid response from server.");
        }

        persistAuth(newToken, newUser);
        return { success: true, user: newUser };
      } catch (error) {
        clearAuth();

        const message =
          error?.response?.data?.message ??
          error?.response?.data?.errors?.email?.[0] ??
          error?.message ??
          "Login failed. Please try again.";

        return { success: false, message };
      } finally {
        setIsLoading(false);
      }
    },
    [persistAuth, clearAuth]
  );

  // -------------------------------------------------------------------------
  // Logout
  // -------------------------------------------------------------------------
  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore errors — we clear local state regardless
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  // -------------------------------------------------------------------------
  // Change password
  // -------------------------------------------------------------------------
  const changePassword = useCallback(async (currentPassword, newPassword, confirmPassword) => {
    try {
      const response = await api.put("/auth/password", {
        current_password:      currentPassword,
        password:              newPassword,
        password_confirmation: confirmPassword,
      });

      // The API returns a fresh token after password change
      const newToken = response.data?.data?.token;
      if (newToken) {
        localStorage.setItem("auth_token", newToken);
        setToken(newToken);
      }

      return { success: true, message: response.data?.message ?? "Password updated." };
    } catch (error) {
      const message =
        error?.response?.data?.message ??
        error?.response?.data?.errors?.current_password?.[0] ??
        "Failed to change password.";

      const errors = error?.response?.data?.errors ?? null;

      return { success: false, message, errors };
    }
  }, []);

  // -------------------------------------------------------------------------
  // Hydrate from localStorage on first mount, then validate with API
  // -------------------------------------------------------------------------
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    const storedUser  = localStorage.getItem("auth_user");

    if (storedToken && storedUser) {
      try {
        // Optimistically restore from localStorage for instant UI
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      } catch {
        // Corrupt data — ignore and proceed to fetchUser which will clear it
      }
    }

    // Always validate the token with the server
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------------------------------------------------------------
  // Context value
  // -------------------------------------------------------------------------
  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    isInitialized,
    login,
    logout,
    fetchUser,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an <AuthProvider>.");
  }
  return context;
}

export default AuthContext;
