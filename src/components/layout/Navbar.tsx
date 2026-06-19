import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ArrowRight,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Bell,
  Users,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  const links = [
    { name: "Home", path: ROUTES.HOME },
    { name: "About", path: ROUTES.ABOUT },
    { name: "Academics", path: ROUTES.ACADEMICS },
    { name: "Facilities", path: ROUTES.FACILITIES },
    { name: "Gallery", path: ROUTES.GALLERY },
    { name: "Faculty", path: ROUTES.FACULTY },
    { name: "News", path: ROUTES.NEWS },
    { name: "Admissions", path: ROUTES.ADMISSIONS },
    { name: "Contact", path: ROUTES.CONTACT },
  ];

  const isActiveLink = (path: string) => {
    return location.pathname === path;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (path === ROUTES.HOME && location.pathname === ROUTES.HOME) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleMobileNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    setMobileMenuOpen(false);
    if (path === ROUTES.HOME && location.pathname === ROUTES.HOME) {
      e.preventDefault();
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }, 150);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setProfileDropdownOpen(false);
      setMobileMenuOpen(false);
      toast.success("Logged out successfully");
      navigate(ROUTES.HOME, { replace: true });
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  // Always scrolled (glass-nav) to ensure perfect contrast with the split layout
  const isScrolled = true;

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
        isScrolled ? "glass-nav py-3 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.15)]" : "py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-3 transition-transform duration-300 hover:scale-[1.02]"
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500 ${
              isScrolled
                ? "border-navy/20 bg-navy text-gold"
                : "border-white/30 bg-white/10 text-gold backdrop-blur"
            }`}
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div
              className={`font-display text-lg font-semibold tracking-tight ${
                isScrolled ? "text-navy-deep" : "text-white"
              }`}
            >
              Royal Kids
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.25em] ${
                isScrolled ? "text-muted-foreground" : "text-white/70"
              }`}
            >
              Public School
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 md:flex">
          {links.map((l) => {
            const active = isActiveLink(l.path);
            return (
              <Link
                key={l.name}
                to={l.path}
                onClick={(e) => handleNavClick(e, l.path)}
                className={`relative py-1 text-sm font-medium transition-all duration-300 ${
                  active
                    ? "text-gold font-semibold scale-105"
                    : isScrolled
                      ? "text-navy-deep/80 hover:text-navy-deep hover:scale-105"
                      : "text-white/85 hover:text-white hover:scale-105"
                }`}
              >
                {l.name}
                {active && (
                  <motion.div
                    layoutId="activeUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop User / Auth actions */}
        <div className="hidden items-center gap-4 md:flex">
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className={`flex items-center gap-2 rounded-full border transition-all duration-300 cursor-pointer ${
                  currentUser.role === "admin"
                    ? "border-gold/40 hover:bg-gold/10 bg-gold/5 px-3.5 py-1.5 text-gold"
                    : "border-navy-deep/20 hover:bg-navy-deep/5 bg-white/40 backdrop-blur-sm px-3.5 py-1.5 text-navy-deep"
                }`}
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-full font-bold text-xs uppercase shadow-inner shrink-0 ${
                  currentUser.role === "admin"
                    ? "bg-gold text-navy-deep"
                    : "bg-navy text-gold"
                }`}>
                  {currentUser.displayName ? currentUser.displayName.charAt(0) : "U"}
                </div>
                <span className="text-xs font-semibold truncate max-w-[120px]">
                  {currentUser.role === "admin"
                    ? "Admin Logged In"
                    : `👤 ${currentUser.displayName ? currentUser.displayName.split(" ")[0] : "User"}`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-355 ${
                    currentUser.role === "admin" ? "text-gold" : "text-navy-deep/60"
                  } ${profileDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-border p-2 shadow-[0_10px_30px_rgba(0,0,0,0.1)] z-50 text-left"
                    >
                      {/* Avatar, Name, Email Card Info */}
                      <div className="px-3 py-2 border-b border-border/60 mb-1 flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-bold text-sm uppercase shrink-0">
                          {currentUser.displayName ? currentUser.displayName.charAt(0) : "U"}
                        </div>
                        <div className="text-left overflow-hidden">
                          <p className="text-xs font-bold text-navy-deep truncate leading-tight">
                            {currentUser.displayName || "Account"}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                            {currentUser.email}
                          </p>
                        </div>
                      </div>

                      {currentUser.role === "admin" ? (
                        <>
                          <Link
                            to={ROUTES.ADMIN.DASHBOARD}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Admin Dashboard
                          </Link>
                          <Link
                            to={ROUTES.ADMIN.GALLERY}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <User className="h-4 w-4" />
                            Gallery Management
                          </Link>
                          <Link
                            to={ROUTES.ADMIN.FACULTY}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <Users className="h-4 w-4" />
                            Faculty Management
                          </Link>
                          <Link
                            to={ROUTES.ADMIN.ADMISSIONS}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <GraduationCap className="h-4 w-4" />
                            Admissions Management
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to={ROUTES.USER.PROFILE}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <User className="h-4 w-4" />
                            My Profile
                          </Link>
                          <Link
                            to={ROUTES.USER.DASHBOARD}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            My Dashboard
                          </Link>
                          <Link
                            to={ROUTES.USER.NOTIFICATIONS}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-navy-deep hover:bg-gold/10 hover:text-gold rounded-xl transition-all"
                          >
                            <Bell className="h-4 w-4" />
                            Notifications
                          </Link>
                        </>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-xl transition-all text-left cursor-pointer border-t border-border/40 mt-1 pt-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              className="group inline-flex items-center gap-2 rounded-full bg-navy-deep px-6 py-2.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_4px_15px_rgba(28,25,56,0.15)] hover:bg-navy hover:shadow-[0_8px_25px_rgba(28,25,56,0.25)] transition-all duration-300 active:scale-[0.97]"
            >
              Login
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white md:hidden"
          style={{
            color: isScrolled ? "var(--navy-deep)" : "white",
            borderColor: isScrolled ? "rgba(28, 25, 56, 0.15)" : "rgba(255, 255, 255, 0.15)",
          }}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="absolute inset-x-0 top-full bg-ivory border-b border-navy/10 px-6 py-6 shadow-xl md:hidden"
          >
            <div className="flex flex-col gap-4">
              {links.map((l) => {
                const active = isActiveLink(l.path);
                return (
                  <Link
                    key={l.name}
                    to={l.path}
                    onClick={(e) => handleMobileNavClick(e, l.path)}
                    className={`text-base py-2.5 border-b border-navy/5 transition-all duration-300 flex justify-between items-center ${
                      active ? "text-gold font-bold pl-2" : "text-navy-deep hover:text-gold"
                    }`}
                  >
                    <span>{l.name}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                  </Link>
                );
              })}

              {currentUser ? (
                <div className="border-t border-navy/10 pt-4 mt-2 space-y-3">
                  <div className="flex items-center gap-3 px-2 py-1">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-gold font-bold text-sm uppercase shrink-0">
                      {currentUser.displayName ? currentUser.displayName.charAt(0) : "U"}
                    </div>
                    <div className="text-left overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-navy-deep truncate">
                          {currentUser.displayName}
                        </p>
                        {currentUser.role === "admin" && (
                          <span className="text-[9px] bg-gold/15 text-gold border border-gold/30 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider shrink-0">
                            Admin Active
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {currentUser.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-2">
                    {currentUser.role === "admin" ? (
                      <>
                        <Link
                          to={ROUTES.ADMIN.DASHBOARD}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <LayoutDashboard className="h-4 w-4 text-navy-deep/60" />
                          <span>Admin Dashboard</span>
                        </Link>
                        <Link
                          to={ROUTES.ADMIN.GALLERY}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <User className="h-4 w-4 text-navy-deep/60" />
                          <span>Gallery Management</span>
                        </Link>
                        <Link
                          to={ROUTES.ADMIN.FACULTY}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <Users className="h-4 w-4 text-navy-deep/60" />
                          <span>Faculty Management</span>
                        </Link>
                        <Link
                          to={ROUTES.ADMIN.ADMISSIONS}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <GraduationCap className="h-4 w-4 text-navy-deep/60" />
                          <span>Admissions Management</span>
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to={ROUTES.USER.PROFILE}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <User className="h-4 w-4 text-navy-deep/60" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to={ROUTES.USER.DASHBOARD}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <LayoutDashboard className="h-4 w-4 text-navy-deep/60" />
                          <span>My Dashboard</span>
                        </Link>
                        <Link
                          to={ROUTES.USER.NOTIFICATIONS}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-sm py-2 px-3 hover:bg-gold/15 rounded-xl transition-all duration-300 flex items-center gap-2 text-navy-deep font-semibold"
                        >
                          <Bell className="h-4 w-4 text-navy-deep/60" />
                          <span>Notifications</span>
                        </Link>
                      </>
                    )}
                  </div>

                  <button
                    onClick={handleLogout}
                    className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-red-600 text-white py-3 text-sm font-semibold tracking-wider uppercase transition-all hover:bg-red-700 active:scale-[0.97] cursor-pointer"
                  >
                    Logout
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to={ROUTES.LOGIN}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-navy-deep text-white py-3 text-sm font-semibold tracking-wider uppercase"
                >
                  Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
