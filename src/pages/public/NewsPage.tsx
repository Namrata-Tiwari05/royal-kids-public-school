import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Calendar, FileText, ArrowRight, X, Loader2 } from "lucide-react";
import { newsService } from "@/services/newsService";
import { SafeImage } from "@/components/ui/SafeImage";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Helper to determine category
const getCategory = (item: any) => {
  const title = item.title.toLowerCase();
  const desc = (item.description || item.content || "").toLowerCase();

  if (
    title.includes("olympiad") ||
    title.includes("sports") ||
    title.includes("champions") ||
    title.includes("athletics") ||
    title.includes("robotics") ||
    desc.includes("robotics") ||
    desc.includes("sports")
  ) {
    return "Sports & Tech";
  }
  if (
    title.includes("annual") ||
    title.includes("celebration") ||
    title.includes("fest") ||
    title.includes("ceremony") ||
    title.includes("investiture") ||
    desc.includes("celebration") ||
    desc.includes("cultural")
  ) {
    return "Events";
  }
  if (
    title.includes("science") ||
    title.includes("fair") ||
    title.includes("exam") ||
    title.includes("admission") ||
    title.includes("results") ||
    title.includes("academics")
  ) {
    return "Academic";
  }
  return "General";
};

export function NewsPage() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<any | null>(null);

  useEffect(() => {
    async function loadNews() {
      try {
        const data = await newsService.getNews(false);
        setNews(data);
      } catch (error) {
        console.error("Failed to load news details", error);
      } finally {
        setLoading(false);
      }
    }
    loadNews();
  }, []);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <main className="min-h-screen bg-ivory relative overflow-x-hidden">
      <Navbar />

      {/* Header Banner */}
      <section className="relative overflow-hidden bg-navy-deep pt-28 pb-12 md:pt-36 md:pb-20 text-white text-left">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,oklch(0.78_0.14_85/0.1),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              <span className="h-px w-10 bg-gold" />
              Latest Updates
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              School <span className="italic text-gradient-gold">News</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg font-sans">
              Stay in the loop with events, student initiatives, achievements, and notifications posted from the administration portal.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid of News Cards */}
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {loading ? (
            <div className="flex h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gold" />
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 justify-items-center">
              {news.map((item) => {
                const category = getCategory(item);
                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ scale: 1.02, boxShadow: "var(--shadow-luxury)" }}
                    onClick={() => setSelectedNews(item)}
                    className="group relative aspect-[4/3] w-full max-w-[360px] rounded-2xl overflow-hidden cursor-pointer shadow-md border border-white/10 select-none bg-navy-deep text-left animate-in fade-in"
                  >
                    <div className="h-full w-full overflow-hidden absolute inset-0 bg-navy-deep">
                      <SafeImage
                        src={item.thumbnailUrl || item.imageUrl || item.image || item.img || ""}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        aspectRatio="w-full h-full"
                      />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/45 to-transparent transition-opacity duration-500 group-hover:via-navy-deep/55 z-10" />

                    {/* Floating Badges */}
                    <div className="absolute top-4 inset-x-4 flex justify-between items-center z-30">
                      <div className="bg-gold/15 backdrop-blur-md text-gold px-2.5 py-1 rounded-xl text-[9px] font-bold tracking-wider flex items-center gap-1.5 border border-gold/25 uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                        {category}
                      </div>

                      <div className="bg-black/40 backdrop-blur-md text-white/90 px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 border border-white/10">
                        <Calendar className="h-3 w-3 text-gold" />
                        {new Date(item.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </div>

                    {/* Text Info Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-6 text-left z-35">
                      <span className="text-[9px] font-bold text-gold/80 uppercase tracking-widest block mb-1">
                        {formatDate(item.date)}
                      </span>

                      <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug tracking-wide drop-shadow-md">
                        {item.title}
                      </h3>

                      <p className="text-xs text-white/70 leading-relaxed font-sans max-h-0 opacity-0 overflow-hidden group-hover:max-h-[80px] group-hover:opacity-100 group-hover:mt-2.5 transition-all duration-500 ease-in-out line-clamp-3">
                        {item.description || item.content}
                      </p>

                      <div className="max-h-0 opacity-0 overflow-hidden group-hover:max-h-[50px] group-hover:opacity-100 group-hover:mt-4 group-hover:pt-3.5 group-hover:border-t border-white/10 transition-all duration-500 ease-in-out flex items-center justify-between">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNews(item);
                          }}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold hover:text-white transition-colors duration-300 cursor-pointer"
                        >
                          <span>Read Announcement</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                        <span className="w-5 h-5 rounded-full bg-gold/10 text-gold flex items-center justify-center">
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Detail View Modal */}
      <Dialog open={selectedNews !== null} onOpenChange={(open) => !open && setSelectedNews(null)}>
        <DialogContent className="max-w-3xl w-[92vw] rounded-3xl bg-white p-0 overflow-hidden shadow-2xl border-none">
          {selectedNews && (
            <div className="flex flex-col h-full max-h-[85vh] text-left">
              <div className="relative aspect-[21/9] sm:aspect-[16/7] w-full bg-ivory overflow-hidden border-b">
                <SafeImage
                  src={selectedNews.thumbnailUrl || selectedNews.imageUrl || selectedNews.image || selectedNews.img || ""}
                  alt={selectedNews.title}
                  className="w-full h-full object-cover"
                  aspectRatio="aspect-[21/9] sm:aspect-[16/7]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                <button
                  onClick={() => setSelectedNews(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors border border-white/10 cursor-pointer z-10"
                  aria-label="Close details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-gold uppercase tracking-wider">
                  <span className="px-2 py-0.5 border border-gold/35 bg-gold/5 rounded text-[10px]">
                    {getCategory(selectedNews)}
                  </span>
                  <span className="h-3 w-px bg-border/50" />
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Published on {formatDate(selectedNews.date)}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-deep leading-snug">
                  {selectedNews.title}
                </h2>

                <div className="w-16 h-1 bg-gold/50 rounded mt-2" />

                <div className="pt-4 text-sm md:text-base text-muted-foreground leading-relaxed font-sans whitespace-pre-wrap">
                  {selectedNews.description || selectedNews.content}
                </div>
              </div>

              <div className="border-t border-border/50 px-6 py-4 md:px-8 bg-ivory/30 flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <FileText className="h-4 w-4 text-gold" />
                  <span>Royal Kids Announcements</span>
                </div>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="px-5 py-2 rounded-xl bg-navy-deep text-white hover:bg-navy text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </main>
  );
}
