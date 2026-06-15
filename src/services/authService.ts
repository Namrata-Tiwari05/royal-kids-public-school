import { signOut as fbSignOut, sendPasswordResetEmail, updatePassword as fbUpdatePassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";
import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";
import { ActiveUserSession } from "@/types/user.types";

const MOCK_DEFAULT_ADMIN = {
  fullName: "School Administrator",
  email: "admin@royalkids.edu",
  password: "AdminPass123!",
  role: "admin",
  uid: "mock-admin-uid-default",
};

const MOCK_DEFAULT_USER = {
  fullName: "Rohan Malhotra",
  email: "user@royalkids.edu",
  password: "UserPass123!",
  phone: "+91 98123 45678",
  role: "user",
  uid: "mock-user-uid-default",
};

export const authService = {
  getCurrentUser: (): ActiveUserSession | null => {
    if (auth && auth.currentUser) {
      // Return details if authenticated via Firebase SDK
    }
    const session = localStorage.getItem("rk_active_user");
    return session ? JSON.parse(session) : null;
  },

  signUpAdmin: async (fullName: string, email: string, pass: string) => {
    if (auth) {
      // Implement Firebase custom admin claim creation if needed
    }
    const admins = getLocalStorage("rk_registered_admins", [MOCK_DEFAULT_ADMIN]);
    const exists = admins.some((a: any) => a.email === email);
    if (exists) {
      throw new Error("Admin email address is already registered.");
    }
    const newAdmin = {
      fullName,
      email,
      password: pass,
      role: "admin",
      uid: `admin_${Date.now()}`,
    };
    admins.push(newAdmin);
    setLocalStorage("rk_registered_admins", admins);
    return newAdmin;
  },

  signUpUser: async (fullName: string, email: string, phone: string, pass: string) => {
    if (auth) {
      // Firebase standard signup logic if auth is active
    }
    const users = getLocalStorage("rk_registered_users", [MOCK_DEFAULT_USER]);
    const exists = users.some((u: any) => u.email === email);
    if (exists) {
      throw new Error("Email address is already registered.");
    }
    const newUser = {
      fullName,
      email,
      phone,
      password: pass,
      role: "user" as const,
      uid: `user_${Date.now()}`,
    };
    users.push(newUser);
    setLocalStorage("rk_registered_users", users);

    // Auto-create User profile & admission status in simulated database for testing
    const profiles = getLocalStorage<any>("rk_db_user_profiles", {});
    profiles[newUser.uid] = {
      name: newUser.fullName,
      parentName: newUser.fullName,
      email: newUser.email,
      phone: newUser.phone,
      grade: "Grade 9",
      address: "12 Heritage Avenue, Greenfield Hills, 110 045",
      img: avatarPlaceholder,
    };
    setLocalStorage("rk_db_user_profiles", profiles);

    const statuses = getLocalStorage<any>("rk_db_user_admission_statuses", {});
    statuses[newUser.uid] = {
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
    };
    setLocalStorage("rk_db_user_admission_statuses", statuses);

    const notifications = getLocalStorage<any>("rk_db_user_notifications", {});
    notifications[newUser.uid] = [
      {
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
        category: "admissions",
      },
    ];
    setLocalStorage("rk_db_user_notifications", notifications);

    return newUser;
  },

  signIn: async (email: string, pass: string, role: string) => {
    if (auth) {
      // In real Firebase: authenticate, check claims
    }

    if (role === "admin") {
      const admins = getLocalStorage("rk_registered_admins", [MOCK_DEFAULT_ADMIN]);
      const match = admins.find((a: any) => a.email === email && a.password === pass);
      if (match) {
        const sessionUser = {
          email: match.email,
          displayName: match.fullName,
          role: "admin" as const,
          uid: match.uid,
        };
        localStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
        return sessionUser;
      }
    } else {
      const users = getLocalStorage("rk_registered_users", [MOCK_DEFAULT_USER]);
      const match = users.find((u: any) => u.email === email && u.password === pass);
      if (match) {
        const sessionUser = {
          email: match.email,
          displayName: match.fullName,
          role: "user" as const,
          uid: match.uid,
        };
        localStorage.setItem("rk_active_user", JSON.stringify(sessionUser));
        return sessionUser;
      }
    }
    throw new Error("Invalid email or password");
  },

  signOut: async () => {
    if (auth) {
      await fbSignOut(auth);
    }
    localStorage.removeItem("rk_active_user");
  },

  onAuthStateChanged: (callback: (user: any) => void) => {
    if (auth) {
      // Listening to real Firebase Auth
    }
    // Simulation state listener
    const checkUser = () => {
      const user = authService.getCurrentUser();
      callback(user);
    };
    checkUser();
    window.addEventListener("storage", checkUser);
    return () => window.removeEventListener("storage", checkUser);
  },

  resetPassword: async (email: string) => {
    if (auth) {
      await sendPasswordResetEmail(auth, email);
      return;
    }
    const admins = getLocalStorage("rk_registered_admins", [MOCK_DEFAULT_ADMIN]);
    const users = getLocalStorage("rk_registered_users", [MOCK_DEFAULT_USER]);
    const exists =
      admins.some((a: any) => a.email === email) || users.some((u: any) => u.email === email);
    if (!exists) {
      throw new Error("User not found");
    }
    console.log(`Mock reset password email triggered for ${email}`);
  },

  updatePassword: async (newPass: string) => {
    if (auth && auth.currentUser) {
      await fbUpdatePassword(auth.currentUser, newPass);
      return;
    }
    const activeUser = authService.getCurrentUser();
    if (!activeUser) return;

    if (activeUser.role === "admin") {
      let admins = getLocalStorage("rk_registered_admins", [MOCK_DEFAULT_ADMIN]);
      admins = admins.map((a: any) => (a.uid === activeUser.uid ? { ...a, password: newPass } : a));
      setLocalStorage("rk_registered_admins", admins);
    } else {
      let users = getLocalStorage("rk_registered_users", [MOCK_DEFAULT_USER]);
      users = users.map((u: any) => (u.uid === activeUser.uid ? { ...u, password: newPass } : u));
      setLocalStorage("rk_registered_users", users);
    }
  },
};
