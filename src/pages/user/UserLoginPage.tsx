import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Mail, Loader2, User, Phone, BookOpen, MapPin, AlertCircle } from "lucide-react";
import { authService } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";

export function UserLoginPage() {
  const [isLogin, setIsLogin] = useState(true);

  // Form States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState("Grade 1");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [errorModalText, setErrorModalText] = useState("");

  const getFriendlyErrorMessage = (error: any): string => {
    const errorCode = error?.code || error?.message || "";
    if (errorCode.includes("auth/wrong-password") || errorCode.includes("wrong-password")) {
      return "The password you entered is incorrect. Please try again.";
    }
    if (errorCode.includes("auth/invalid-credential") || errorCode.includes("invalid-credential")) {
      return "Invalid email or password. Please verify your credentials and try again.";
    }
    if (errorCode.includes("auth/user-not-found") || errorCode.includes("user-not-found")) {
      return "No account exists with this email address. Please check your email or sign up.";
    }
    if (errorCode.includes("auth/user-disabled") || errorCode.includes("user-disabled")) {
      return "This user account has been disabled by administrators.";
    }
    if (errorCode.includes("auth/too-many-requests") || errorCode.includes("too-many-requests")) {
      return "Too many failed login attempts. Access is temporarily locked. Please try again in a few minutes.";
    }
    if (errorCode.includes("auth/network-request-failed") || errorCode.includes("network-request-failed")) {
      return "A network error occurred. Please check your internet connection and try again.";
    }
    if (errorCode.includes("auth/email-already-in-use") || errorCode.includes("email-already-in-use")) {
      return "This email address is already registered. Please login or reset your password.";
    }
    if (errorCode.includes("auth/weak-password") || errorCode.includes("weak-password")) {
      return "The password is too weak. Please use a stronger password with mixed case, numbers, and symbols.";
    }
    if (errorCode.includes("auth/popup-closed-by-user") || errorCode.includes("popup-closed-by-user")) {
      return "The sign-in window was closed. Please try again.";
    }
    if (error?.message && !error.message.includes("Firebase:")) {
      return error.message;
    }
    return "An unexpected issue occurred while authenticating. Please verify your details and try again.";
  };

  const navigate = useNavigate();
  const { login, currentUser: contextUser } = useAuth();

  // If already logged in, redirect straight to the appropriate dashboard
  useEffect(() => {
    if (contextUser) {
      if (contextUser.role === "admin") {
        navigate(ROUTES.ADMIN.DASHBOARD, { replace: true });
      } else {
        navigate(ROUTES.USER.DASHBOARD, { replace: true });
      }
    }
  }, [contextUser, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    // User Login / Signup Flow
    if (isLogin) {
      if (!email || !password) {
        toast.error("Please fill in all fields");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        toast.error("Please enter a valid email address");
        return;
      }

      setIsSubmitting(true);
      try {
        const loggedInUser = await login(email, password, "user");
        toast.success(`Welcome back, ${loggedInUser.displayName || "User"}`);
        navigate(ROUTES.USER.DASHBOARD, { replace: true });
      } catch (error: any) {
        console.error("Login error details:", error);
        setErrorModalText(getFriendlyErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Registration Flow
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();
      const trimmedPhone = phone.trim();
      const trimmedAddress = address.trim();

      if (!trimmedName || !trimmedEmail || !trimmedPhone || !grade || !trimmedAddress || !password || !confirmPassword) {
        toast.error("Please fill in all fields");
        return;
      }

      // 1. Name validation (2 to 50 characters, letters/spaces/hyphens/apostrophes only to prevent XSS/injection)
      if (trimmedName.length < 2 || trimmedName.length > 50) {
        toast.error("Name must be between 2 and 50 characters");
        return;
      }
      const nameRegex = /^[a-zA-Z\s'-]+$/;
      if (!nameRegex.test(trimmedName)) {
        toast.error("Name should only contain letters, spaces, hyphens, or apostrophes");
        return;
      }

      // 2. Email format & length validation (max 100 characters to prevent buffer/DoS vulnerabilities)
      if (trimmedEmail.length > 100) {
        toast.error("Email address must be 100 characters or less");
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        toast.error("Please enter a valid email address");
        return;
      }

      // 3. Phone format validation (prevent storing arbitrary strings/scripts)
      const phoneRegex = /^\+?[0-9\s\-()]{10,20}$/;
      if (!phoneRegex.test(trimmedPhone)) {
        toast.error("Please enter a valid phone number format (10 to 20 characters containing digits, spaces, hyphens, or parentheses)");
        return;
      }

      const digitsOnly = trimmedPhone.replace(/\D/g, "");
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        toast.error("Please enter a valid phone number (10 to 15 digits)");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      // 4. Secure Password policy enforcement (min 8 characters, complexity check for uppercase, lowercase, number, special char)
      if (password.length < 8 || password.length > 128) {
        toast.error("Password must be between 8 and 128 characters");
        return;
      }
      const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/;
      if (!passwordComplexityRegex.test(password)) {
        toast.error("Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)");
        return;
      }

      setIsSubmitting(true);
      try {
        await authService.signUpUser(trimmedName, trimmedEmail, trimmedPhone, password, grade, trimmedAddress);
        toast.success("Verification email sent. Please verify your email before logging in.");
        setIsLogin(true); // Switch to the login tab
        setPassword("");
        setConfirmPassword("");
      } catch (error: any) {
        console.error("Registration error details:", error);
        setErrorModalText(getFriendlyErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleSubmitting(true);
    try {
      const loggedInUser = await authService.signInWithGoogle();
      toast.success(`Signed in successfully as ${loggedInUser.displayName || "User"}`);
      navigate(ROUTES.USER.DASHBOARD, { replace: true });
    } catch (error: any) {
      console.error("Google login error details:", error);
      setErrorModalText(getFriendlyErrorMessage(error));
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-navy-deep relative overflow-hidden px-6 py-12">
      {/* Background radial highlight */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,oklch(0.78_0.14_85/0.05)_0%,transparent_70%)] pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-2xl relative z-10 text-white"
      >
        {/* Portal Header */}
        <div className="flex flex-col items-center text-center mt-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold mb-4 shadow-[0_0_20px_rgba(251,191,36,0.2)]">
            <User className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-medium tracking-tight">
            Royal Kids{" "}
            <span className="italic text-gradient-gold">
              Parent Portal
            </span>
          </h2>
          <p className="mt-2 text-xs text-white/50 uppercase tracking-[0.15em]">
            {isLogin ? "Secure Portal Login" : "Portal Registration"}
          </p>
        </div>

        <form onSubmit={handleAuth} className="mt-8 space-y-4 text-left">
          {/* Login / Register Toggle Text */}
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-xs text-white/50">
              {isLogin ? "Need an account?" : "Already have an account?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setFullName("");
                setPhone("");
                setGrade("Grade 9");
                setAddress("");
                setPassword("");
                setConfirmPassword("");
              }}
              className="text-xs font-bold text-gold hover:text-gold-soft uppercase tracking-wider transition-colors cursor-pointer"
            >
              {isLogin ? "Register Now" : "Sign In"}
            </button>
          </div>

          {/* Name Input (Registration Only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="text-xs font-semibold text-white/70">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="text"
                  id="fullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
                />
              </div>
            </div>
          )}

          {/* Email Input */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-white/70">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
              />
            </div>
          </div>

          {/* Phone Input (Registration Only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-xs font-semibold text-white/70">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="tel"
                  id="phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
                />
              </div>
            </div>
          )}

          {/* Grade selection (Registration Only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label htmlFor="grade" className="text-xs font-semibold text-white/70">
                Grade/Class Level
              </label>
              <div className="relative">
                <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 z-10" />
                <select
                  id="grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10 appearance-none cursor-pointer"
                  style={{ colorScheme: "dark" }}
                >
                  <option value="Pre-Primary" className="bg-[#0d0b21] text-white">Pre-Primary (Nursery/KG)</option>
                  <option value="Grade 1" className="bg-[#0d0b21] text-white">Grade 1</option>
                  <option value="Grade 2" className="bg-[#0d0b21] text-white">Grade 2</option>
                  <option value="Grade 3" className="bg-[#0d0b21] text-white">Grade 3</option>
                  <option value="Grade 4" className="bg-[#0d0b21] text-white">Grade 4</option>
                  <option value="Grade 5" className="bg-[#0d0b21] text-white">Grade 5</option>
                  <option value="Grade 6" className="bg-[#0d0b21] text-white">Grade 6</option>
                  <option value="Grade 7" className="bg-[#0d0b21] text-white">Grade 7</option>
                  <option value="Grade 8" className="bg-[#0d0b21] text-white">Grade 8</option>
                </select>
              </div>
            </div>
          )}

          {/* Address input (Registration Only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label htmlFor="address" className="text-xs font-semibold text-white/70">
                Residential Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3 h-4 w-4 text-white/40" />
                <textarea
                  id="address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete home address"
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10 resize-none"
                />
              </div>
            </div>
          )}

          {/* Password Input */}
          <div className="space-y-1.5">
            <label htmlFor="pass" className="text-xs font-semibold text-white/70">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <input
                type="password"
                id="pass"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
              />
            </div>
          </div>

          {/* Confirm Password (Registration Only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label htmlFor="confirmPass" className="text-xs font-semibold text-white/70">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="password"
                  id="confirmPass"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || isGoogleSubmitting}
            className="mt-6 w-full rounded-full bg-gold py-3.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-[0_8px_30px_rgba(251,191,36,0.3)] transition-all duration-300 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-navy-deep" />
                Processing...
              </>
            ) : isLogin ? (
              "Log In"
            ) : (
              "Register Account"
            )}
          </button>
        </form>

        {/* Google Sign-In */}
        {/* Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-x-0 h-px bg-white/10" />
          <span className="relative bg-[#0d0b21] px-4 text-[10px] uppercase tracking-widest text-white/40">
            Or Continue With
          </span>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || isGoogleSubmitting}
          className="w-full flex items-center justify-center gap-3 rounded-full border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer disabled:opacity-50"
        >
          {isGoogleSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin text-white" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          Google Account
        </button>
      </motion.div>

      {/* Premium Error Modal Pop-up */}
      <AnimatePresence>
        {errorModalText && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setErrorModalText("")}
              className="fixed inset-0 bg-navy-deep/80 z-50 backdrop-blur-sm"
            />
            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="fixed inset-0 m-auto max-w-sm h-fit bg-white text-navy-deep border rounded-3xl p-6 md:p-8 z-50 shadow-2xl text-center space-y-6"
            >
              <div className="flex flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 border border-red-200 text-red-500 mb-4 shadow-[0_0_20px_rgba(239,68,68,0.15)] animate-bounce">
                  <AlertCircle className="h-7 w-7" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy-deep">
                  Authentication Issue
                </h3>
                <p className="mt-3 text-xs text-navy-deep/75 leading-relaxed">
                  {errorModalText}
                </p>
              </div>
              <button
                onClick={() => setErrorModalText("")}
                className="w-full rounded-full bg-navy-deep text-white hover:bg-navy py-3 text-xs font-bold uppercase tracking-wider transition-all duration-300 active:scale-[0.98] cursor-pointer"
              >
                Got it, let me check
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
