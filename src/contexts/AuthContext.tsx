import React, { createContext, useState, useEffect } from "react";
import { onAuthStateChanged as fbOnAuthStateChanged, signOut as fbSignOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { authService } from "@/services/authService";
import { ActiveUserSession } from "@/types/user.types";
import { toast } from "sonner";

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
  const [currentUser, setCurrentUser] = useState<ActiveUserSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    if (!auth || !auth.currentUser || !db) return;

    if (!auth.currentUser.emailVerified) {
      console.log("[AuthContext] refreshUser: User email not verified. Signing out.");
      sessionStorage.removeItem("rk_active_user");
      sessionStorage.removeItem("rk_admin_session_active");
      setCurrentUser(null);
      await fbSignOut(auth);
      return;
    }

    try {
      const userDocRef = doc(db, "users", auth.currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        let displayName = userData.name || auth.currentUser.displayName || "User";
        let phone = userData.phone || "";

        try {
          const profileDoc = await getDoc(doc(db, "user_profiles", auth.currentUser.uid));
          if (profileDoc.exists()) {
            const profileData = profileDoc.data();
            displayName = profileData.parentName || profileData.name || displayName;
            phone = profileData.phone || phone;
          }
        } catch (err) {
          console.warn("[AuthContext] Failed to load profile during refresh:", err);
        }

        const sessionUser: ActiveUserSession = {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email || "",
          displayName: displayName,
          role: userData.role as "admin" | "user",
          phone: phone,
        };

        sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
        setCurrentUser(sessionUser);
      }
    } catch (error) {
      console.error("[AuthContext] Failed to refresh user from Firestore:", error);
    }
  };

  useEffect(() => {
    console.log("[AuthContext] Subscribing to fbOnAuthStateChanged...");
    if (!auth || !db) {
      console.warn("[AuthContext] Firebase Auth or Firestore is not initialized.");
      setLoading(false);
      return;
    }

    const unsubscribe = fbOnAuthStateChanged(auth, async (firebaseUser) => {
      console.log("[AuthContext] fbOnAuthStateChanged triggered. Firebase User:", firebaseUser?.uid || "null");

      // Skip verification check and immediate sign out while a signup is in progress
      if (sessionStorage.getItem("rk_signup_in_progress") === "true") {
        console.log("[AuthContext] Signup in progress, skipping state changes.");
        return;
      }

      setLoading(true);

      if (firebaseUser) {
        if (!firebaseUser.emailVerified) {
          console.log("[AuthContext] User email not verified. Signing out.");
          sessionStorage.removeItem("rk_active_user");
          sessionStorage.removeItem("rk_admin_session_active");
          setCurrentUser(null);
          await fbSignOut(auth);
          setLoading(false);
          return;
        }

        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          let userDoc = await getDoc(userDocRef);

          // Polling mechanism (up to 2.5 seconds) to allow signup/Google-signup to write the document first
          let retries = 10;
          while (!userDoc.exists() && retries > 0) {
            console.log(`[AuthContext] Firestore doc missing. Polling... Retries left: ${retries}`);
            await new Promise((resolve) => setTimeout(resolve, 250));
            userDoc = await getDoc(userDocRef);
            retries--;
          }

          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log("[AuthContext] Firestore user document loaded:", userData);

            let displayName = userData.name || firebaseUser.displayName || "User";
            let phone = userData.phone || "";

            try {
              const profileDoc = await getDoc(doc(db, "user_profiles", firebaseUser.uid));
              if (profileDoc.exists()) {
                const profileData = profileDoc.data();
                displayName = profileData.parentName || profileData.name || displayName;
                phone = profileData.phone || phone;
              }
            } catch (err) {
              console.warn("[AuthContext] Failed to load profile document during auth sync:", err);
            }

            const sessionUser: ActiveUserSession = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: displayName,
              role: userData.role as "admin" | "user",
              phone: phone,
            };

            if (userData.role === "admin") {
              if (sessionStorage.getItem("rk_admin_session_active") === "true") {
                console.log("[AuthContext] Setting active admin state in sessionStorage:", sessionUser);
                sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
                setCurrentUser(sessionUser);
              } else {
                console.log("[AuthContext] Admin session not active in this tab. Ignoring auto-login.");
                setCurrentUser(null);
              }
            } else {
              console.log("[AuthContext] Setting active user state in sessionStorage:", sessionUser);
              sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
              setCurrentUser(sessionUser);
            }
          } else {
            console.warn("[AuthContext] Firestore document still missing after polling. Signing out.");
            sessionStorage.removeItem("rk_active_user");
            sessionStorage.removeItem("rk_admin_session_active");
            setCurrentUser(null);
            await fbSignOut(auth);
            toast.error("Account configuration not found. Please contact administration.");
          }
        } catch (error) {
          console.error("[AuthContext] Error loading user document from Firestore:", error);
          sessionStorage.removeItem("rk_active_user");
          sessionStorage.removeItem("rk_admin_session_active");
          setCurrentUser(null);
        }
      } else {
        console.log("[AuthContext] No authenticated Firebase user. Clearing session state.");
        sessionStorage.removeItem("rk_active_user");
        sessionStorage.removeItem("rk_admin_session_active");
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => {
      console.log("[AuthContext] Unsubscribing from fbOnAuthStateChanged");
      unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string, role: "admin" | "user") => {
    setLoading(true);
    console.log(`[AuthContext] Attempting login for ${email} with role ${role}...`);
    try {
      const loggedInUser = await authService.signIn(email, pass, role);
      console.log("[AuthContext] Login successful. User details:", loggedInUser);
      setCurrentUser(loggedInUser);
      return loggedInUser;
    } catch (error) {
      console.error("[AuthContext] Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    console.log("[AuthContext] Logging out user...");
    try {
      await authService.signOut();
      setCurrentUser(null);
      console.log("[AuthContext] Logout complete.");
    } catch (error) {
      console.error("[AuthContext] Logout failed:", error);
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

  console.log("[AuthContext] Current state:", {
    currentUser: value.currentUser?.uid || "null",
    isAuthenticated: value.isAuthenticated,
    role: value.role,
    loading: value.loading,
  });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


