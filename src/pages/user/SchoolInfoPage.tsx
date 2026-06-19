import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Info,
  Clock,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  BookOpen,
  GraduationCap,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { newsService } from "@/services/newsService";

interface SiteSettings {
  name: string;
  address: string;
  contactEmail: string;
  admissionsEmail: string;
  contactPhone: string;
  officeHours: string;
  admissionsOpen: boolean;
}

interface NewsItem {
  id: string;
  title: string;
  content: string;
  date: string;
  category: string;
  description?: string;
}

export function SchoolInfoPage() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsData, newsData] = await Promise.all([
          settingsService.getSettings(),
          newsService.getNews(),
        ]);
        setSettings(settingsData as SiteSettings);
        setNews(newsData.slice(0, 5) || []); // show top 5 announcements
      } catch (error) {
        console.error("Failed to load school information", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-navy-deep/60">Fetching school handbook details...</p>
        </div>
      </div>
    );
  }

  const facilities = [
    {
      title: "STEAM Labs",
      desc: "Equipped with robotics training setups, 3D printers, coding modules, and electronics workbench.",
      icon: Sparkles,
    },
    {
      title: "Digital Library",
      desc: "Spanning over 15,000 physical volumes and unlimited online research journals.",
      icon: BookOpen,
    },
    {
      title: "Multi-Sport Arena",
      desc: "A premium artificial turf soccer field, tennis courts, and climate-controlled indoor pool.",
      icon: GraduationCap,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8 max-w-6xl mx-auto text-left"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns (School Directory Card & Facilities) */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Directory details */}
          <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-5 flex items-center gap-2">
              <Info className="h-5 w-5 text-gold" />
              General Directory
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
              <div className="flex gap-3.5 items-start">
                <div className="p-2.5 rounded-xl bg-ivory border border-border text-gold shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                    Campus Address
                  </span>
                  <p className="text-xs text-navy-deep font-semibold mt-0.5 leading-relaxed">
                    {settings?.address || "12 Heritage Avenue, Greenfield Hills"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="p-2.5 rounded-xl bg-ivory border border-border text-gold shrink-0">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                    Office Timings
                  </span>
                  <p className="text-xs text-navy-deep font-semibold mt-0.5">
                    {settings?.officeHours || "8:00 AM – 3:30 PM (Mon-Sat)"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="p-2.5 rounded-xl bg-ivory border border-border text-gold shrink-0">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                    Help Desk E-mails
                  </span>
                  <p className="text-xs text-navy-deep font-semibold mt-0.5 truncate">
                    {settings?.contactEmail || "info@royalkids.edu"}
                  </p>
                  <p className="text-[10px] text-gold font-medium truncate">
                    {settings?.admissionsEmail || "admissions@royalkids.edu"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="p-2.5 rounded-xl bg-ivory border border-border text-gold shrink-0">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                    Reception Call lines
                  </span>
                  <p className="text-xs text-navy-deep font-semibold mt-0.5">
                    {settings?.contactPhone || "+91 98765 43210"}
                  </p>
                </div>
              </div>
            </div>

            {/* Admission Open status badge */}
            <div className="mt-6 pt-5 border-t border-border flex items-center justify-between">
              <span className="text-xs font-semibold text-navy-deep/60">
                Academic Admissions Status
              </span>
              {settings?.admissionsOpen ? (
                <span className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200/50 font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping" />
                  ADMISSIONS OPEN
                </span>
              ) : (
                <span className="text-xs text-red-500 bg-red-50 px-3 py-1 rounded-full border border-red-200/50 font-bold">
                  ADMISSIONS CLOSED
                </span>
              )}
            </div>
          </div>

          {/* Premium Facilities overview */}
          <div className="space-y-4">
            <h4 className="font-display text-base font-bold text-navy-deep">
              Featured Campus Infrastructure
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {facilities.map((fac, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-border rounded-xl p-5 shadow-sm text-left flex flex-col justify-between h-40"
                >
                  <div className="p-2 rounded-lg bg-gold/10 text-gold w-fit">
                    <fac.icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-navy-deep mb-1">{fac.title}</h5>
                    <p className="text-[10px] text-navy-deep/60 leading-relaxed line-clamp-3">
                      {fac.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (News Announcements Board) */}
        <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col h-[500px]">
          <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-5 flex items-center gap-2 shrink-0">
            <ShieldAlert className="h-5 w-5 text-gold animate-pulse" />
            Announcements Board
          </h3>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {news.length > 0 ? (
              news.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-border/60 pb-3.5 last:border-b-0 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-bold uppercase px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/15">
                      {item.category || "General"}
                    </span>
                    <span className="text-[9px] text-navy/40 font-semibold">
                      {new Date(item.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-navy-deep leading-snug">{item.title}</h4>
                  <p className="text-[10px] text-navy-deep/65 leading-relaxed line-clamp-3">
                    {item.content || item.description}
                  </p>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-navy/40 gap-2">
                <BookOpen className="h-8 w-8 text-navy/20" />
                <p className="text-xs">No active notices found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
