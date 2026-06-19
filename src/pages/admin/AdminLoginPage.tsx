import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { authService } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";

export function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      return "No admin account exists with this email address. Please check your email and try again.";
    }
    if (errorCode.includes("auth/user-disabled") || errorCode.includes("user-disabled")) {
      return "This admin account has been disabled.";
    }
    if (errorCode.includes("auth/too-many-requests") || errorCode.includes("too-many-requests")) {
      return "Too many failed login attempts. Access is temporarily locked. Please try again in a few minutes.";
    }
    if (errorCode.includes("auth/network-request-failed") || errorCode.includes("network-request-failed")) {
      return "A network error occurred. Please check your internet connection and try again.";
    }
    if (errorCode.includes("auth/invalid-email") || errorCode.includes("invalid-email")) {
      return "Please enter a valid email address.";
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
      const loggedInUser = await login(email, password, "admin");
      toast.success(`Welcome back, ${loggedInUser.displayName || "Admin"}`);
      navigate(ROUTES.ADMIN.DASHBOARD, { replace: true });
    } catch (error: any) {
      console.error("Admin login error details:", error);
      setErrorModalText(getFriendlyErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error("Please enter your admin email address first.");
      return;
    }

    try {
      await authService.resetPassword(email);
      toast.success("Password reset link has been sent to your email.");
    } catch (error: any) {
      console.error("Admin reset password error details:", error);
      setErrorModalText(getFriendlyErrorMessage(error));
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
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-medium tracking-tight">
            Royal Kids{" "}
            <span className="italic text-gradient-gold">
              Admin Portal
            </span>
          </h2>
          <p className="mt-2 text-xs text-white/50 uppercase tracking-[0.15em]">
            Secure Admin Login
          </p>
        </div>

        <form onSubmit={handleAuth} className="mt-8 space-y-4 text-left">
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
                placeholder="admin@royalkids.edu"
                className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
              />
            </div>
          </div>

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
            <div className="text-right mt-1">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-gold hover:text-gold-soft hover:underline transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-full bg-gold py-3.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-[0_8px_30px_rgba(251,191,36,0.3)] transition-all duration-300 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-navy-deep" />
                Processing...
              </>
            ) : (
              "Log In"
            )}
          </button>
        </form>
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
