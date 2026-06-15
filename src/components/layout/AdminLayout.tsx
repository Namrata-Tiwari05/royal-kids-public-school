import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Users,
  FileText,
  GraduationCap,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  User,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";

export function AdminLayout() {
  const { user: adminUser, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate(ROUTES.HOME, { replace: true });
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  const menuItems = [
    { name: "Dashboard", path: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
    { name: "Gallery Management", path: ROUTES.ADMIN.GALLERY, icon: ImageIcon },
    { name: "Faculty Management", path: ROUTES.ADMIN.FACULTY, icon: Users },
    { name: "News Management", path: ROUTES.ADMIN.NEWS, icon: FileText },
    { name: "Admissions", path: ROUTES.ADMIN.ADMISSIONS, icon: GraduationCap },
    { name: "Contact Messages", path: ROUTES.ADMIN.CONTACT, icon: Mail },
    { name: "Settings", path: ROUTES.ADMIN.SETTINGS, icon: Settings },
  ];

  const getPageTitle = () => {
    const activeItem = menuItems.find((item) => item.path === location.pathname);
    return activeItem ? activeItem.name : "Admin Portal";
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-deep text-white">
      {/* Sidebar Header */}
      <Link
        to={ROUTES.HOME}
        className="flex items-center gap-3 px-6 py-6 border-b border-white/10 hover:bg-white/5 transition-colors group"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold group-hover:bg-gold group-hover:text-navy-deep transition-all duration-300">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div className="leading-tight text-left">
          <div className="font-display text-base font-semibold tracking-tight text-white">
            Royal Kids
          </div>
          <div className="text-[9px] uppercase tracking-[0.25em] text-gold-soft">Admin Portal</div>
        </div>
      </Link>

      {/* Admin Profile Info */}
      <div className="px-6 py-4 flex items-center gap-3 bg-navy/40 border-b border-white/5">
        <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-gold">
          <User className="h-4 w-4" />
        </div>
        <div className="text-left overflow-hidden">
          <div className="text-xs font-semibold text-white/90 truncate">
            {adminUser?.displayName || "Administrator"}
          </div>
          <div className="text-[10px] text-white/50 truncate">
            {adminUser?.email || "admin@royalkids.edu"}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-gold text-navy-deep font-semibold shadow-[0_4px_20px_rgba(251,191,36,0.25)]"
                  : "text-white/75 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon
                className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-navy-deep" : "text-gold"}`}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Logout button */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-white/75 hover:text-white hover:bg-red-950/20 rounded-xl transition-all duration-300 border border-white/10 hover:border-red-500/20 cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5 text-red-400 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-navy-deep">
      {/* Desktop Sidebar (visible on md+) */}
      <aside className="hidden md:block w-64 lg:w-72 shrink-0 border-r border-border h-screen sticky top-0 shadow-lg">
        {sidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-border bg-white flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
          {/* Page Title / Mobile Menu button */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-navy-deep hover:bg-navy-deep/5 rounded-lg border border-border"
              aria-label="Open mobile menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-xl md:text-2xl font-semibold text-navy-deep">
              {getPageTitle()}
            </h1>
          </div>

          {/* Quick Stats or Info */}
          <div className="flex items-center gap-4 text-xs font-semibold text-gold bg-gold/5 border border-gold/20 px-3.5 py-1.5 rounded-full">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold" />
            </span>
            SYSTEM ONLINE
          </div>
        </header>

        {/* Content Render Outlet */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer (visible on mobile only) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-64 z-50 md:hidden shadow-2xl"
            >
              {/* Close Button Inside Drawer */}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-4 top-4 p-1.5 text-white/70 hover:text-white rounded-lg bg-navy hover:bg-navy-deep z-50"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
