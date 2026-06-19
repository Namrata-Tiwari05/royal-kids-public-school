import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  GraduationCap,
  Mail,
  Users,
  Image,
  FileText,
  ArrowRight,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { admissionService } from "@/services/admissionService";
import { contactService } from "@/services/contactService";
import { facultyService } from "@/services/facultyService";
import { galleryService } from "@/services/galleryService";
import { newsService } from "@/services/newsService";
import { seedDatabaseIfNeeded } from "@/services/seedingService";

export function AdminDashboardPage() {
  const [counts, setCounts] = useState({
    admissions: 0,
    contacts: 0,
    faculty: 0,
    gallery: 0,
    news: 0,
  });
  const [recentAdmissions, setRecentAdmissions] = useState<any[]>([]);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        try {
          await seedDatabaseIfNeeded();
        } catch (seedingError) {
          console.error("Database seeding during dashboard load failed:", seedingError);
        }

        const [admissions, messages, faculty, gallery, news] = await Promise.all([
          admissionService.getAdmissions(),
          contactService.getMessages(),
          facultyService.getFaculty(),
          galleryService.getImages(),
          newsService.getNews(),
        ]);

        setCounts({
          admissions: admissions.length,
          contacts: messages.length,
          faculty: faculty.length,
          gallery: gallery.length,
          news: news.length,
        });

        // Set top 5 recent items
        setRecentAdmissions(admissions.slice(0, 5));
        setRecentMessages(messages.slice(0, 5));
      } catch (error) {
        console.error("Error loading dashboard data", error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
    }),
  };

  const statCards = [
    {
      title: "Total Admissions",
      value: counts.admissions,
      icon: GraduationCap,
      colorClass: "bg-amber-50 text-amber-600 border-amber-200",
      iconColor: "text-amber-500",
      path: "/admin/admissions",
    },
    {
      title: "Contact Messages",
      value: counts.contacts,
      icon: Mail,
      colorClass: "bg-blue-50 text-blue-600 border-blue-200",
      iconColor: "text-blue-500",
      path: "/admin/contact",
    },
    {
      title: "Faculty Members",
      value: counts.faculty,
      icon: Users,
      colorClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
      iconColor: "text-emerald-500",
      path: "/admin/faculty",
    },
    {
      title: "Gallery Images",
      value: counts.gallery,
      icon: Image,
      colorClass: "bg-purple-50 text-purple-600 border-purple-200",
      iconColor: "text-purple-500",
      path: "/admin/gallery",
    },
    {
      title: "News Posts",
      value: counts.news,
      icon: FileText,
      colorClass: "bg-rose-50 text-rose-600 border-rose-200",
      iconColor: "text-rose-500",
      path: "/admin/news",
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-muted-foreground">Gathering statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 text-left">
      {/* Metric Cards Grid */}
      <div className="grid gap-5 grid-cols-2 lg:grid-cols-5">
        {statCards.map((card, i) => (
          <Link to={card.path} key={card.title}>
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              custom={i}
              whileHover={{ y: -4, boxShadow: "var(--shadow-luxury)" }}
              className={`p-6 bg-white border border-border rounded-2xl flex flex-col justify-between h-36 relative overflow-hidden group transition-shadow duration-300`}
            >
              {/* Subtle background glow */}
              <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-navy/5 blur-xl group-hover:bg-navy/10 transition-all duration-300" />

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {card.title.split(" ")[1]}
                </span>
                <div className={`p-2 rounded-xl ${card.colorClass} border`}>
                  <card.icon className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="mt-2">
                <div className="text-3xl font-display font-bold text-navy-deep">{card.value}</div>
                <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1 group-hover:text-gold transition-colors">
                  Manage items
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Recents Section */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Admission Applications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white border border-border rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-gold" />
              Recent Admissions Enquiries
            </h3>
            <Link
              to="/admin/admissions"
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-soft flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentAdmissions.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground bg-ivory/25 rounded-2xl border border-dashed">
              No recent enquiries found.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentAdmissions.map((adm) => (
                <div key={adm.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-navy-deep">{adm.childName}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Parent: {adm.parentName} · Grade:{" "}
                      <span className="font-medium text-navy-deep">{adm.grade}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] bg-gold/15 text-gold px-2.5 py-1 rounded-full font-semibold">
                      {new Date(adm.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Contact Messages */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white border border-border rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
              <Mail className="h-5 w-5 text-gold" />
              Recent Contact Messages
            </h3>
            <Link
              to="/admin/contact"
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-soft flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground bg-ivory/25 rounded-2xl border border-dashed">
              No messages found.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentMessages.map((msg) => (
                <div key={msg.id} className="py-3.5 flex items-center justify-between">
                  <div className="overflow-hidden max-w-[75%]">
                    <h4 className="text-sm font-semibold text-navy-deep truncate">{msg.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate italic">
                      "{msg.message}"
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] bg-gold/15 text-gold px-2.5 py-1 rounded-full font-semibold">
                      {new Date(msg.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Admin Quick Help Box */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="rounded-2xl border border-gold/30 bg-gold/5 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <h4 className="font-display text-base font-bold text-navy-deep flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-gold" />
            Quick Admissions and Contact Setup
          </h4>
          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed max-w-2xl">
            This administrative dashboard is connected to the live website. Any submission sent from
            the public website's <strong>Admissions</strong> and <strong>Contact Us</strong> pages
            will appear instantly here in the dashboard stats and logs!
          </p>
        </div>
        <div className="shrink-0 flex gap-3">
          <a
            href="/admissions"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-navy/15 rounded-xl text-xs font-semibold text-navy-deep hover:bg-white transition-all shadow-sm"
          >
            Open Enquiries Page
          </a>
          <a
            href="/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-navy-deep rounded-xl text-xs font-semibold text-white hover:bg-navy transition-all shadow-md"
          >
            Open Contact Form
          </a>
        </div>
      </motion.div>
    </div>
  );
}
