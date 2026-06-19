import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ArrowRight,
  Clock,
  X,
  FileText,
  Sparkles,
} from "lucide-react";
import { newsService } from "@/services/newsService";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SafeImage } from "@/components/ui/SafeImage";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  img?: string;
}

// Dynamically categorize news items based on content/title keywords
const getCategory = (item: NewsItem) => {
  const title = item.title.toLowerCase();
  const desc = item.description.toLowerCase();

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

// Entrance animation variants
const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const cardEntrance = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

interface NewsCardProps {
  item: NewsItem;
  category: string;
  formatDate: (dateStr: string) => string;
  onOpenDetails: (item: NewsItem) => void;
}

// Interactive News Card with 3D Tilt, Light Reflection Shimmer, and Gold Glow transitions
function NewsCard({ item, category, formatDate, onOpenDetails }: NewsCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Motion values for tilt coordinates
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Map movements to degrees of rotation (Max 7.5 degrees)
  const rotateX = useTransform(mouseY, [-140, 140], [7.5, -7.5]);
  const rotateY = useTransform(mouseX, [-140, 140], [-7.5, 7.5]);

  // Coordinates for the radial flashlight overlay glow
  const glowX = useTransform(mouseX, [-140, 140], ["-30%", "30%"]);
  const glowY = useTransform(mouseY, [-140, 140], ["-30%", "30%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const xVal = e.clientX - rect.left - width / 2;
      const yVal = e.clientY - rect.top - height / 2;
      mouseX.set(xVal);
      mouseY.set(yVal);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <motion.div
      variants={cardEntrance}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: rotateX,
        rotateY: rotateY,
        perspective: 1000,
        transformStyle: "preserve-3d",
      }}
      className={`group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-md border transition-all duration-500 select-none
        \${
          isHovered
            ? "border-gold/60 shadow-[0_15px_35px_-12px_rgba(251,191,36,0.35)] -translate-y-1.5"
            : "border-white/10"
        }`}
    >
      {/* Background Image Wrapper */}
      <div className="h-full w-full overflow-hidden absolute inset-0 bg-navy-deep">
        <SafeImage
          src={item.thumbnailUrl || item.imageUrl || item.image || item.img || ""}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
          aspectRatio="w-full h-full"
        />
      </div>

      {/* Diagonal Light Sweep Shimmer Animation */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none z-10"
        initial={{ x: "-100%" }}
        animate={isHovered ? { x: "100%" } : { x: "-100%" }}
        transition={{ duration: 0.85, ease: "easeInOut" }}
      />

      {/* Shading Overlays (matching StudentLife) */}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/45 to-transparent transition-opacity duration-500 group-hover:via-navy-deep/55 z-10" />

      {/* 3D Depth Spotlight Highlight (flashlight overlay follows pointer) */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
        }}
        className={`absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12)_0%,transparent_60%)] pointer-events-none z-20 transition-opacity duration-500 mix-blend-overlay \${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Floating Badges */}
      <div className="absolute top-4 inset-x-4 flex justify-between items-center z-30">
        {/* Category Tag */}
        <div className="bg-gold/15 backdrop-blur-md text-gold px-2.5 py-1 rounded-xl text-[9px] font-bold tracking-wider flex items-center gap-1.5 border border-gold/25 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
          {category}
        </div>

        {/* Date Overlay */}
        <div className="bg-black/40 backdrop-blur-md text-white/90 px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 border border-white/10">
          <Calendar className="h-3 w-3 text-gold" />
          {new Date(item.date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </div>
      </div>

      {/* Text Info Content (Absolute positioned at the bottom, just like StudentLife) */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 text-left z-35">
        <span className="text-[9px] font-bold text-gold/80 uppercase tracking-widest block mb-1">
          {formatDate(item.date)}
        </span>

        {/* Title */}
        <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug tracking-wide drop-shadow-md">
          {item.title}
        </h3>

        {/* Description (collapses by default, reveals on hover) */}
        <p className="text-xs text-white/70 leading-relaxed font-sans max-h-0 opacity-0 overflow-hidden group-hover:max-h-[80px] group-hover:opacity-100 group-hover:mt-2.5 transition-all duration-500 ease-in-out line-clamp-3">
          {item.description}
        </p>

        {/* Action Panel / Button (collapses by default, reveals on hover) */}
        <div className="max-h-0 opacity-0 overflow-hidden group-hover:max-h-[50px] group-hover:opacity-100 group-hover:mt-4 group-hover:pt-3.5 group-hover:border-t border-white/10 transition-all duration-500 ease-in-out flex items-center justify-between">
          <button
            id={`news-read-more-\${item.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(item);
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
}

interface NewsSectionProps {
  news?: any[];
  loading?: boolean;
}

export function NewsSection({ news, loading: parentLoading }: NewsSectionProps = {}) {
  const [dbNews, setDbNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Autoplay states
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  // Modal state for full detail view
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  const categories = ["All", "Academic", "Events", "Sports & Tech", "General"];

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const cardsPerView = useMemo(() => {
    if (windowWidth < 640) return 1;
    if (windowWidth < 1024) return 2;
    return 3;
  }, [windowWidth]);

  // Load news or sync props
  useEffect(() => {
    if (news !== undefined) {
      setDbNews(news);
      setLoading(parentLoading !== undefined ? parentLoading : false);
    } else {
      async function fetchNews() {
        try {
          const data = await newsService.getNews();
          setDbNews(data);
        } catch (error) {
          console.error("Failed to fetch news:", error);
        } finally {
          setLoading(false);
        }
      }
      fetchNews();
    }
  }, [news, parentLoading]);

  const finalNews = useMemo(() => {
    const firestoreNews = dbNews.map((item: any) => ({
      id: item.id,
      title: item.title,
      description: item.description || item.content || "",
      image: item.thumbnailUrl || item.imageUrl || item.image || item.img || "",
      date: item.date,
      status: item.status || "active",
    }));

    const activeOnly = firestoreNews.filter((item: any) => item.status === "active");

    // Deduplicate duplicate records (same title and image)
    const unique: any[] = [];
    activeOnly.forEach((item) => {
      if (!unique.some((u) => u.title.toLowerCase() === item.title.toLowerCase() && u.image === item.image)) {
        unique.push(item);
      }
    });

    return unique;
  }, [dbNews]);

  // Filter items
  const filteredNews = useMemo(() => {
    return finalNews.filter((item) => {
      if (selectedCategory === "All") return true;
      return getCategory(item) === selectedCategory;
    });
  }, [finalNews, selectedCategory]);

  // Max index limits
  const maxIndex = useMemo(() => {
    return Math.max(0, filteredNews.length - cardsPerView);
  }, [filteredNews, cardsPerView]);

  // Reset or adjust index when category constraints change
  useEffect(() => {
    setCurrentIndex(0);
    setProgress(0);
  }, [selectedCategory]);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [maxIndex, currentIndex]);

  // Dynamic Autoplay Progress Hook (Slides on 4.5s loop, continues even on mouse hover)
  useEffect(() => {
    if (!isPlaying || filteredNews.length <= cardsPerView) {
      setProgress(0);
      return;
    }

    const duration = 4500; // 4.5 seconds per slide
    const intervalTime = 50; // Update progress every 50ms
    const startTime = Date.now();

    const progressTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(currentProgress);

      if (elapsed >= duration) {
        setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
        setProgress(0);
        clearInterval(progressTimer);
      }
    }, intervalTime);

    return () => clearInterval(progressTimer);
  }, [isPlaying, currentIndex, maxIndex, filteredNews.length, cardsPerView]);

  const handleNext = () => {
    setProgress(0);
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setProgress(0);
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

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

  if (!loading && finalNews.length === 0) {
    return null;
  }

  return (
    <section
      id="school-news"
      className="relative bg-white py-12 md:py-24 overflow-hidden border-b border-border/40"
    >
      {/* Background aesthetics */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_right_top,rgba(251,191,36,0.06),transparent_40%)] pointer-events-none" />
      <div className="absolute -left-20 bottom-1/4 w-80 h-80 bg-navy-deep/5 blur-3xl rounded-full pointer-events-none" />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
        className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10"
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="text-left max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold mb-3">
              <Sparkles className="h-4 w-4 text-gold animate-pulse" />
              <span>Announcements &amp; Updates</span>
            </div>
            <h2 className="font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl leading-tight">
              Latest from <span className="italic text-navy/70">Royal Kids</span>
            </h2>
            <p className="mt-4 text-sm md:text-base leading-relaxed text-muted-foreground">
              Stay in the loop with events, student initiatives, achievements, and notifications
              posted from the administration portal.
            </p>
          </div>

          {/* Carousel Controls Panel */}
          {filteredNews.length > cardsPerView && (
            <div className="flex items-center gap-3 self-start md:self-end">
              {/* Play / Pause Toggle Button */}
              <button
                id="news-play-pause-btn"
                onClick={togglePlayPause}
                className={`flex h-11 px-4 items-center gap-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer
                  ${
                    isPlaying
                      ? "border-navy-deep/15 bg-white text-navy-deep hover:bg-navy-deep/5"
                      : "border-gold/30 bg-gold/10 text-gold hover:bg-gold/20"
                  }`}
                title={isPlaying ? "Pause automatic sliding" : "Start automatic sliding"}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>Auto Active</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Paused</span>
                  </>
                )}
              </button>

              <div className="h-6 w-px bg-border/50 mx-1" />

              {/* Prev Button */}
              <button
                id="news-prev-btn"
                onClick={handlePrev}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-white/80 backdrop-blur-sm text-navy-deep transition-all duration-300 hover:bg-gold hover:text-white hover:border-gold hover:shadow-lg cursor-pointer active:scale-95"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Next Button */}
              <button
                id="news-next-btn"
                onClick={handleNext}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-white/80 backdrop-blur-sm text-navy-deep transition-all duration-300 hover:bg-gold hover:text-white hover:border-gold hover:shadow-lg cursor-pointer active:scale-95"
                aria-label="Next slide"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* Category Filters Bar */}
        <div className="flex flex-wrap gap-2 md:gap-3 mb-10 justify-start">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                id={`news-filter-${cat.replace(/\s+/g, "-").toLowerCase()}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-full transition-all duration-300 cursor-pointer border ${
                  isSelected
                    ? "bg-navy-deep text-white border-navy-deep shadow-md scale-105"
                    : "bg-white text-navy-deep/70 hover:text-navy-deep border-navy-deep/10 hover:border-navy-deep/20"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Laser Glow Autoplay Progress Line Indicator */}
        {isPlaying && filteredNews.length > cardsPerView && (
          <div className="w-full px-1 mb-8" id="news-autoplay-progress">
            <div className="w-full h-[3px] bg-border/25 rounded-full overflow-hidden relative">
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-gold/50 via-gold to-gold/50 shadow-[0_0_10px_rgba(251,191,36,0.75)]"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
              />
            </div>
          </div>
        )}

        {/* Carousel Slider Window */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden w-full px-1 py-4 min-h-[290px] sm:min-h-[310px] md:min-h-[330px] lg:min-h-[360px]"
          >
            {loading ? (
              <div className="flex gap-6 w-full">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="shrink-0 w-full sm:w-[calc(55%-12px)] lg:w-[calc(33.333%-16px)] aspect-[4/3] rounded-2xl bg-navy-deep/5 animate-pulse border border-border/50 flex flex-col justify-between p-6"
                  >
                    <div className="flex justify-between items-center">
                      <div className="h-5 w-20 bg-gold/25 rounded" />
                      <div className="h-5 w-16 bg-navy-deep/20 rounded" />
                    </div>
                    <div className="space-y-3 mt-auto">
                      <div className="h-3.5 w-1/3 bg-gold/25 rounded" />
                      <div className="h-5 w-11/12 bg-navy-deep/20 rounded" />
                      <div className="h-5 w-3/4 bg-navy-deep/20 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredNews.length > 0 ? (
              <motion.div
                className="flex gap-6 w-full"
                animate={{
                  x: `calc(-${currentIndex * (100 / cardsPerView)}% - ${currentIndex * (24 / cardsPerView)}px)`,
                }}
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 18,
                }}
              >
                {filteredNews.map((item) => (
                  <div
                    key={item.id}
                    id={`news-card-${item.id}`}
                    className="shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                  >
                    <NewsCard
                      item={item}
                      category={getCategory(item)}
                      formatDate={formatDate}
                      onOpenDetails={setSelectedNews}
                    />
                  </div>
                ))}
              </motion.div>
            ) : (
              <div className="text-center py-20 text-muted-foreground bg-white border border-dashed rounded-2xl">
                No announcements found in the "{selectedCategory}" category.
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Carousel Pagination Dots */}
        {!loading && filteredNews.length > cardsPerView && (
          <div className="flex justify-center items-center gap-2 mt-8">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex ? "w-8 bg-gold" : "w-2 bg-gold/30 hover:bg-gold/60"
                }`}
                aria-label={`Go to page ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Premium Dialog Detail View */}
      <Dialog open={selectedNews !== null} onOpenChange={(open) => !open && setSelectedNews(null)}>
        <DialogContent className="max-w-3xl w-[92vw] rounded-3xl bg-white p-0 overflow-hidden shadow-2xl border-none">
          {selectedNews && (
            <div className="flex flex-col h-full max-h-[85vh] text-left">
              {/* Modal Banner Image */}
              <div className="relative aspect-[21/9] sm:aspect-[16/7] w-full bg-ivory overflow-hidden border-b">
                <SafeImage
                  src={selectedNews.thumbnailUrl || selectedNews.imageUrl || selectedNews.image || selectedNews.img || ""}
                  alt={selectedNews.title}
                  className="w-full h-full object-cover"
                  aspectRatio="aspect-[21/9] sm:aspect-[16/7]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                {/* Close Overlay Button */}
                <button
                  onClick={() => setSelectedNews(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors border border-white/10 cursor-pointer z-10"
                  aria-label="Close details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Content */}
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
                  {selectedNews.description}
                </div>
              </div>

              {/* Modal Footer */}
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
    </section>
  );
}
