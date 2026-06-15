import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { authService } from "@/services/authService";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  allowedRole?: "admin" | "user";
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const [user, setUser] = useState<any>(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(() => !authService.getCurrentUser());

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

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

  if (!user) {
    return <Navigate to={allowedRole === "admin" ? "/admin/login" : "/login"} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to their allowed portal if they are authenticated but have the wrong role
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
}
