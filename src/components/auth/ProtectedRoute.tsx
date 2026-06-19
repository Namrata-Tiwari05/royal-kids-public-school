import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";

interface ProtectedRouteProps {
  allowedRole?: "admin" | "user";
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { role, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-deep text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-gold" />
          <p className="text-xs uppercase tracking-[0.2em] text-gold-soft">Securing Session...</p>
        </div>
      </div>
    );
  }

  const isEmailVerified = auth?.currentUser ? auth.currentUser.emailVerified : false;

  if (!isAuthenticated || (auth?.currentUser && !isEmailVerified)) {
    return <Navigate to={allowedRole === "admin" ? "/admin/login" : "/login"} replace />;
  }

  if (allowedRole && role !== allowedRole) {
    if (role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/user/dashboard" replace />;
    }
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { role, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-deep text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-gold" />
          <p className="text-xs uppercase tracking-[0.2em] text-gold-soft">Securing Session...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={role === "admin" ? "/admin/dashboard" : "/user/dashboard"} replace />;
  }

  return <Outlet />;
}
