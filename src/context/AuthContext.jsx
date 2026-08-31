import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { googleLogin, loginUser } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("cft_user");
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("cft_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("cft_user");
    }
  }, [user]);

  const login = useCallback(async (email, password) => {
    const data = await loginUser({ email, password });
    localStorage.setItem("cft_token", data.accessToken);
    setUser(data);
    return data;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const data = await googleLogin(credential);
    localStorage.setItem("cft_token", data.accessToken);
    setUser(data);
    return data;
  }, []);

  const completeGoogleLogin = useCallback((data) => {
    if (!data?.accessToken) {
      throw new Error("Google sign-in did not return a valid session.");
    }
    localStorage.setItem("cft_token", data.accessToken);
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("cft_token");
    setUser(null);
  }, []);

  // Marks the mandatory first-time password reset as complete,
  // without forcing the user to log in again.
  const completeFirstLogin = useCallback(() => {
    setUser((prev) => (prev ? { ...prev, firstLogin: false } : prev));
  }, []);

  const isAdmin = user?.role === "ROLE_ADMIN";

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, completeGoogleLogin, logout, isAdmin, completeFirstLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
