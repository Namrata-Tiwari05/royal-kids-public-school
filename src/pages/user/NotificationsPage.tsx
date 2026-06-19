import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellOff,
  Check,
  CheckSquare,
  Loader2,
  Sparkles,
  AlertTriangle,
  Calendar,
  Award,
} from "lucide-react";
import { authService } from "@/services/authService";
import { admissionService } from "@/services/admissionService";
import { toast } from "sonner";

interface Notification {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  category: "admissions" | "fees" | "events" | "general";
}

export function NotificationsPage() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [currentUser, setCurrentUser] = useState<any>(null);

  const fetchNotifications = async (uid: string) => {
    try {
      const data = await admissionService.getUserNotifications(uid);
      setNotifications((data as Notification[]) || []);
    } catch (error) {
      console.error("Failed to load notifications", error);
      toast.error("Failed to load notifications list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      fetchNotifications(user.uid);
    }
  }, []);

  const handleMarkAsRead = async (id: string) => {
    if (!currentUser) return;
    try {
      await admissionService.markNotificationAsRead(currentUser.uid, id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      toast.success("Notification marked as read");
    } catch (error) {
      toast.error("Failed to update notification");
    }
  };

  const handleMarkAllRead = async () => {
    if (!currentUser) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;

    try {
      const promises = unread.map((n) =>
        admissionService.markNotificationAsRead(currentUser.uid, n.id),
      );
      await Promise.all(promises);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to update all notifications");
    }
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    return true;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "admissions":
        return <Sparkles className="h-4 w-4" />;
      case "fees":
        return <AlertTriangle className="h-4 w-4" />;
      case "events":
        return <Calendar className="h-4 w-4" />;
      default:
        return <Award className="h-4 w-4" />;
    }
  };

  const getCategoryStyle = (category: string) => {
    switch (category) {
      case "admissions":
        return "bg-gold/15 text-gold border-gold/20";
      case "fees":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "events":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-navy-deep/60">Loading notifications...</p>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 max-w-4xl mx-auto text-left"
    >
      {/* Notifications Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl md:text-2xl font-bold text-navy-deep">
            Inbox Alerts
          </h2>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {unreadCount} New
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Filter tabs */}
          <div className="flex p-0.5 bg-ivory border border-border rounded-lg text-xs">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all duration-300 ${
                filter === "all"
                  ? "bg-white text-navy-deep shadow-sm"
                  : "text-navy/60 hover:text-navy"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all duration-300 ${
                filter === "unread"
                  ? "bg-white text-navy-deep shadow-sm"
                  : "text-navy/60 hover:text-navy"
              }`}
            >
              Unread
            </button>
          </div>

          {/* Mark all read */}
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-xs font-semibold text-navy/60 hover:text-navy-deep flex items-center gap-1.5 px-3 py-2 border border-border hover:bg-white bg-ivory/20 rounded-xl transition-all cursor-pointer"
            >
              <CheckSquare className="h-4 w-4 text-gold shrink-0" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredNotifs.length > 0 ? (
            filteredNotifs.map((notif) => (
              <motion.div
                layout
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`p-5 rounded-2xl border transition-all duration-300 flex gap-4 ${
                  notif.read
                    ? "bg-white border-border/80 opacity-75"
                    : "bg-white border-gold/30 shadow-[0_4px_20px_rgba(251,191,36,0.05)] hover:border-gold/50"
                }`}
              >
                {/* Visual Category badge/icon */}
                <div
                  className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${getCategoryStyle(notif.category)}`}
                >
                  {getCategoryIcon(notif.category)}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3
                      className={`text-sm font-bold ${notif.read ? "text-navy-deep/80" : "text-navy-deep"}`}
                    >
                      {notif.title}
                    </h3>
                    <span className="text-[10px] text-navy/40 font-semibold">{notif.date}</span>
                  </div>
                  <p className="text-xs text-navy-deep/60 leading-relaxed">{notif.body}</p>
                </div>

                {/* Unread dot / Mark read Action */}
                {!notif.read && (
                  <div className="flex flex-col items-center justify-center shrink-0 pl-2">
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="h-7 w-7 rounded-full bg-gold/10 hover:bg-gold text-gold hover:text-navy-deep flex items-center justify-center transition-all cursor-pointer group"
                      title="Mark as read"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white border border-border rounded-2xl p-10 text-center space-y-3"
            >
              <div className="h-12 w-12 rounded-full bg-ivory flex items-center justify-center text-navy/30 mx-auto">
                <BellOff className="h-6 w-6" />
              </div>
              <h3 className="font-display font-semibold text-navy-deep">No alerts found</h3>
              <p className="text-xs text-navy-deep/50 max-w-xs mx-auto">
                {filter === "unread"
                  ? "Outstanding! You have cleared all pending inbox alerts."
                  : "You do not have any notices or alerts registered in this inbox."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
