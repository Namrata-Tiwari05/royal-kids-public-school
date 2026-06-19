import {
  signOut as fbSignOut,
  sendPasswordResetEmail,
  updatePassword as fbUpdatePassword,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged as fbOnAuthStateChanged,
  setPersistence,
  browserSessionPersistence,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, collection, addDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";
import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";
import { ActiveUserSession } from "@/types/user.types";

export const authService = {
  getCurrentUser: (): ActiveUserSession | null => {
    if (!auth || !auth.currentUser) {
      return null;
    }
    const session = sessionStorage.getItem("rk_active_user");
    if (session) {
      try {
        const user = JSON.parse(session);
        if (user && user.uid === auth.currentUser.uid) {
          return user;
        }
      } catch (e) {
        console.error("Failed to parse cached session:", e);
      }
    }
    return null;
  },

  signUpUser: async (fullName: string, email: string, phone: string, pass: string, grade: string, address: string) => {
    if (!auth || !db) {
      throw new Error("Firebase is not initialized properly.");
    }

    sessionStorage.setItem("rk_signup_in_progress", "true");

    try {
      await setPersistence(auth, browserSessionPersistence);
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;

      // Update display name
      await updateProfile(firebaseUser, { displayName: fullName });

      // Create Firestore document under users collection
      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userData = {
        uid: firebaseUser.uid,
        name: fullName,
        email: email,
        phone: phone,
        role: "user" as const,
        createdAt: serverTimestamp(),
        grade: grade,
        address: address,
      };
      await setDoc(userDocRef, userData);

      // Sync user_profiles in Firestore to prevent profile page breaking
      const profileDocRef = doc(db, "user_profiles", firebaseUser.uid);
      const profileData = {
        name: fullName,
        parentName: fullName,
        email: email,
        phone: phone,
        grade: grade,
        address: address,
        img: avatarPlaceholder,
      };
      await setDoc(profileDocRef, profileData, { merge: true });

      // Initialize user's progress timeline with welcome notification in Firestore
      const welcomeNotif = {
        id: `notif_${Date.now()}`,
        title: "Account Created Successfully",
        body: "Welcome to the Royal Kids Parent Portal! You can now monitor your child's admission status.",
        date: new Date().toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        read: false,
        category: "admissions" as const,
        createdAt: new Date().toISOString(),
      };

      const initialStatus = {
        status: "Submitted",
        submittedDate: new Date().toISOString(),
        notes: "Your inquiry is submitted. The admissions coordinator will verify documents next.",
        steps: [
          {
            name: "Inquiry Submitted",
            status: "completed",
            date: new Date().toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
          },
          { name: "Document Verification", status: "current", date: "In Progress" },
          { name: "Principal Interaction", status: "pending", date: "Pending Schedule" },
          { name: "Fee Payment & Enrollment", status: "pending", date: "Pending Assessment" },
        ],
        notifications: [welcomeNotif]
      };
      await setDoc(doc(db, "user_admission_statuses", firebaseUser.uid), initialStatus);

      // Automatically send verification email
      await sendEmailVerification(firebaseUser);

      // Immediately sign out to ensure they can't access portal until verified
      await fbSignOut(auth);
      sessionStorage.removeItem("rk_active_user");
      sessionStorage.removeItem("rk_admin_session_active");

      return { emailVerified: false };
    } finally {
      sessionStorage.removeItem("rk_signup_in_progress");
    }
  },

  signIn: async (email: string, pass: string, role: string) => {
    if (!auth || !db) {
      throw new Error("Firebase is not initialized properly.");
    }

    await setPersistence(auth, browserSessionPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    const firebaseUser = userCredential.user;

    // Enforce email verification check immediately after Firebase authentication
    if (!firebaseUser.emailVerified) {
      await fbSignOut(auth);
      sessionStorage.removeItem("rk_active_user");
      sessionStorage.removeItem("rk_admin_session_active");
      throw new Error("Please verify your email before logging in.");
    }

    const userDocRef = doc(db, "users", firebaseUser.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      await fbSignOut(auth);
      sessionStorage.removeItem("rk_active_user");
      sessionStorage.removeItem("rk_admin_session_active");
      throw new Error("Account configuration not found. Please contact administration.");
    }

    const userData = userDoc.data();
    if (userData.role !== role) {
      await fbSignOut(auth);
      sessionStorage.removeItem("rk_active_user");
      sessionStorage.removeItem("rk_admin_session_active");
      if (role === "admin") {
        throw new Error("Admin account not found. Please contact system administrator.");
      } else {
        throw new Error("Unauthorized access. Invalid role.");
      }
    }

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
      console.warn("Failed to load profile document during sign in sync:", err);
    }

    const sessionUser = {
      email: firebaseUser.email || "",
      displayName: displayName,
      role: userData.role as "admin" | "user",
      uid: firebaseUser.uid,
      phone: phone,
    };
    if (userData.role === "admin") {
      sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
      sessionStorage.setItem("rk_admin_session_active", "true");
    } else {
      sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
    }
    return sessionUser;
  },

  signInWithGoogle: async () => {
    if (!auth || !db) {
      throw new Error("Firebase is not initialized properly.");
    }

    const provider = new GoogleAuthProvider();
    await setPersistence(auth, browserSessionPersistence);
    const result = await signInWithPopup(auth, provider);
    const firebaseUser = result.user;

    // Enforce email verification check immediately after Google authentication
    if (!firebaseUser.emailVerified) {
      await fbSignOut(auth);
      sessionStorage.removeItem("rk_active_user");
      throw new Error("Please verify your email before logging in.");
    }

    const userDocRef = doc(db, "users", firebaseUser.uid);
    const userDoc = await getDoc(userDocRef);

    let role: "admin" | "user" = "user";
    let name = firebaseUser.displayName || "User";
    let phone = "";

    if (userDoc.exists()) {
      const userData = userDoc.data();
      if (userData.role !== "user") {
        await fbSignOut(auth);
        throw new Error("Google Sign-In is allowed ONLY for Parent/User accounts.");
      }
      role = userData.role;
      name = userData.name || name;
      phone = userData.phone || phone;
    } else {
      // Create user document with role: "user" on first Google Login
      const userData = {
        uid: firebaseUser.uid,
        name: name,
        email: firebaseUser.email || "",
        phone: phone,
        role: "user" as const,
        createdAt: serverTimestamp(),
      };
      await setDoc(userDocRef, userData);

      // Create profiles and default settings
      const profileDocRef = doc(db, "user_profiles", firebaseUser.uid);
      const profileData = {
        name: name,
        parentName: name,
        email: firebaseUser.email || "",
        phone: phone,
        grade: "Grade 8",
        address: "12 Heritage Avenue, Greenfield Hills, 110 045",
        img: firebaseUser.photoURL || avatarPlaceholder,
      };
      await setDoc(profileDocRef, profileData, { merge: true });



      // Initialize user's progress timeline with Google welcome notification in Firestore
      const googleNotification = {
        id: `notif_${Date.now()}`,
        title: "Account Created Successfully",
        body: "Welcome to the Royal Kids Parent Portal via Google! You can now monitor your child's admission status.",
        date: new Date().toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        read: false,
        category: "admissions" as const,
        createdAt: new Date().toISOString(),
      };

      const initialStatus = {
        status: "Submitted",
        submittedDate: new Date().toISOString(),
        notes: "Your inquiry is submitted. The admissions coordinator will verify documents next.",
        steps: [
          {
            name: "Inquiry Submitted",
            status: "completed",
            date: new Date().toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
          },
          { name: "Document Verification", status: "current", date: "In Progress" },
          { name: "Principal Interaction", status: "pending", date: "Pending Schedule" },
          { name: "Fee Payment & Enrollment", status: "pending", date: "Pending Assessment" },
        ],
        notifications: [googleNotification]
      };
      await setDoc(doc(db, "user_admission_statuses", firebaseUser.uid), initialStatus);
    }

    const sessionUser = {
      email: firebaseUser.email || "",
      displayName: name,
      role: role,
      uid: firebaseUser.uid,
      phone: phone,
    };
    sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
    return sessionUser;
  },

  signOut: async () => {
    if (auth) {
      await fbSignOut(auth);
    }
    sessionStorage.removeItem("rk_active_user");
    sessionStorage.removeItem("rk_admin_session_active");
  },

  onAuthStateChanged: (callback: (user: any) => void) => {
    if (!auth || !db) {
      throw new Error("Firebase is not initialized properly.");
    }

    return fbOnAuthStateChanged(auth, async (firebaseUser) => {
      // Do not process or sign out if registration/signup is in progress
      if (sessionStorage.getItem("rk_signup_in_progress") === "true") {
        return;
      }

      if (firebaseUser) {
        if (!firebaseUser.emailVerified) {
          sessionStorage.removeItem("rk_active_user");
          sessionStorage.removeItem("rk_admin_session_active");
          await fbSignOut(auth);
          callback(null);
          return;
        }

        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const sessionUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: userData.name || firebaseUser.displayName || "User",
              role: userData.role as "admin" | "user",
              phone: userData.phone || "",
            };
            if (userData.role === "admin") {
              if (sessionStorage.getItem("rk_admin_session_active") === "true") {
                sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
                callback(sessionUser);
              } else {
                callback(null);
              }
            } else {
              sessionStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
              callback(sessionUser);
            }
          } else {
            sessionStorage.removeItem("rk_active_user");
            sessionStorage.removeItem("rk_admin_session_active");
            callback(null);
          }
        } catch (error) {
          console.error("Error checking user doc on state change:", error);
          sessionStorage.removeItem("rk_active_user");
          sessionStorage.removeItem("rk_admin_session_active");
          callback(null);
        }
      } else {
        sessionStorage.removeItem("rk_active_user");
        sessionStorage.removeItem("rk_admin_session_active");
        callback(null);
      }
    });
  },

  resetPassword: async (email: string) => {
    if (!auth) {
      throw new Error("Firebase Auth is not initialized.");
    }
    await sendPasswordResetEmail(auth, email);
  },

  updatePassword: async (newPass: string) => {
    if (auth && auth.currentUser) {
      await fbUpdatePassword(auth.currentUser, newPass);
      return;
    }
    throw new Error("No authenticated user session found.");
  },
};

