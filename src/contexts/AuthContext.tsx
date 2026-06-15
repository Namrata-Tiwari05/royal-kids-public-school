import React, { createContext, useState, useEffect } from "react";
import { authService } from "@/services/authService";
import { ActiveUserSession } from "@/types/user.types";

interface AuthContextType {
  currentUser: ActiveUserSession | null;
  user: ActiveUserSession | null;
  isAuthenticated: boolean;
  role: "admin" | "user" | null;
  loading: boolean;
  login: (email: string, pass: string, role: "admin" | "user") => Promise<ActiveUserSession>;
  logout: () => Promise<void>;
  refreshUser: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<ActiveUserSession | null>(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(() => !authService.getCurrentUser());

  const refreshUser = () => {
    setCurrentUser(authService.getCurrentUser());
  };

  useEffect(() => {
    refreshUser();
    // Listen to changes (simulated or real Firebase)
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string, role: "admin" | "user") => {
    setLoading(true);
    try {
      const loggedInUser = await authService.signIn(email, pass, role);
      setCurrentUser(loggedInUser);
      return loggedInUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      setCurrentUser(null);
    } catch (error) {
      console.error("Signout error:", error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser,
    user: currentUser,
    isAuthenticated: !!currentUser,
    role: currentUser ? currentUser.role : null,
    loading,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
