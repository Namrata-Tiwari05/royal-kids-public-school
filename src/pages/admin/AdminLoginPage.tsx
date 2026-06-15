import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Lock, Mail, Loader2, ArrowLeft, User, Phone } from "lucide-react";
import { authService } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function AdminLoginPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [role, setRole] = useState<"admin" | "user">(() => {
    if (location.pathname.startsWith("/admin")) {
      return "admin";
    }
    const roleParam = searchParams.get("role");
    return roleParam === "admin" ? "admin" : "user";
  });
  const [isLogin, setIsLogin] = useState(true);

  // Form States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const navigate = useNavigate();
  const { login, currentUser: contextUser } = useAuth();

  // If already logged in, redirect straight to the appropriate dashboard
  useEffect(() => {
    if (contextUser) {
      if (contextUser.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [contextUser, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isLogin) {
      if (!email || !password) {
        toast.error("Please fill in all fields");
        return;
      }

      setIsSubmitting(true);
      try {
        const loggedInUser = await login(email, password, role);
        toast.success(`Welcome back, ${loggedInUser.displayName || "User"}`);
        if (role === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (error: any) {
        toast.error(error.message || "Invalid Email or Password");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Registration Flow
      if (!fullName || !email || !password || !confirmPassword || (role === "user" && !phone)) {
        toast.error("Please fill in all fields");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      if (password.length < 6) {
        toast.error("Password should be at least 6 characters");
        return;
      }

      setIsSubmitting(true);
      try {
        if (role === "admin") {
          await authService.signUpAdmin(fullName, email, password);
          toast.success("Admin registered successfully! Please log in.");
        } else {
          await authService.signUpUser(fullName, email, phone, password);
          toast.success("Account registered successfully! Please log in.");
        }
        setIsLogin(true);
        // Clear passwords
        setPassword("");
        setConfirmPassword("");
      } catch (error: any) {
        toast.error(error.message || "Failed to register account.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast.error("Please enter your email");
      return;
    }
    setIsResetting(true);
    try {
      await authService.resetPassword(resetEmail);
      toast.success("Instructions sent to reset your password");
      setForgotMode(false);
      setResetEmail("");
    } catch (error: any) {
      toast.error(error.message || "Failed to reset password");
    } finally {
      setIsResetting(false);
    }
  };

  const switchTab = (selectedRole: "admin" | "user") => {
    setRole(selectedRole);
    setIsLogin(true);
    setForgotMode(false);
    // Clear form states
    setFullName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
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
        {/* Back button (only in forgot mode) */}
        {forgotMode && (
          <button
            onClick={() => setForgotMode(false)}
            className="absolute left-6 top-6 flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to login
          </button>
        )}

        {/* Portal Header */}
        <div className="flex flex-col items-center text-center mt-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold mb-4 shadow-[0_0_20px_rgba(251,191,36,0.2)]">
            {role === "admin" ? (
              <GraduationCap className="h-6 w-6" />
            ) : (
              <User className="h-6 w-6" />
            )}
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-medium tracking-tight">
            Royal Kids{" "}
            <span className="italic text-gradient-gold">
              {role === "admin" ? "Admin" : "Parent Portal"}
            </span>
          </h2>
          <p className="mt-2 text-xs text-white/50 uppercase tracking-[0.15em]">
            {forgotMode
              ? "Reset Password"
              : isLogin
                ? "Secure Portal Login"
                : "Portal Registration"}
          </p>
        </div>

        {/* Role Selection Tabs */}
        {!forgotMode && (
          <div className="flex p-1 bg-white/5 border border-white/10 rounded-xl mt-8">
            <button
              onClick={() => switchTab("user")}
              className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 ${
                role === "user"
                  ? "bg-gold text-navy-deep shadow-md"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              Parent / Student
            </button>
            <button
              onClick={() => switchTab("admin")}
              className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 ${
                role === "admin"
                  ? "bg-gold text-navy-deep shadow-md"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              School Admin
            </button>
          </div>
        )}

        {/* Action Forms */}
        {!forgotMode ? (
          <form onSubmit={handleAuth} className="mt-6 space-y-4 text-left">
            {/* Login / Register Toggle Text */}
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-xs text-white/50">
                {isLogin ? "Need an account?" : "Already have an account?"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  // Clear form fields
                  setFullName("");
                  setPhone("");
                  setPassword("");
                  setConfirmPassword("");
                }}
                className="text-xs font-bold text-gold hover:text-gold-soft uppercase tracking-wider transition-colors"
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
                  placeholder={role === "admin" ? "admin@royalkids.edu" : "parent@example.com"}
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
                />
              </div>
            </div>

            {/* Phone Input (User Registration Only) */}
            {!isLogin && role === "user" && (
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

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="pass" className="text-xs font-semibold text-white/70">
                  Password
                </label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-xs text-gold hover:text-gold-soft transition-colors font-medium cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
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
              disabled={isSubmitting}
              className="mt-2 w-full rounded-full bg-gold py-3.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-[0_8px_30px_rgba(251,191,36,0.3)] transition-all duration-300 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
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
        ) : (
          <form onSubmit={handleResetPassword} className="mt-8 space-y-5 text-left">
            <p className="text-xs text-white/70 leading-relaxed">
              Enter your registered portal email address below. We'll send instructions to reset
              your password.
            </p>
            {/* Reset Email Input */}
            <div className="space-y-1.5">
              <label htmlFor="resetEmail" className="text-xs font-semibold text-white/70">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  type="email"
                  id="resetEmail"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 transition-all focus:border-gold focus:outline-none focus:bg-white/10"
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              type="submit"
              disabled={isResetting}
              className="w-full rounded-full bg-gold py-3.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-[0_8px_30px_rgba(251,191,36,0.3)] transition-all duration-300 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-navy-deep" />
                  Sending Request...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
