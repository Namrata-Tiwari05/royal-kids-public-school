import { useState, useRef, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, Info, Loader2 } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { galleryService } from "@/services/galleryService";

interface GalleryItem {
  img: string;
  fullImg: string;
  title: string;
  desc: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  items: GalleryItem[];
}

export function GalleryPage() {
  const [dbImages, setDbImages] = useState<any[]>([]);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    loadGallery(true);
  }, []);

  async function loadGallery(reset = false) {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const pageSize = 12;
      const res = await galleryService.getImagesPaginated(pageSize, reset ? null : lastDoc, false);

      if (reset) {
        setDbImages(res.items);
      } else {
        setDbImages((prev) => [...prev, ...res.items]);
      }
      setLastDoc(res.lastDoc);
      setHasMore(res.items.length === pageSize);
    } catch (error) {
      console.error("Failed to load gallery content from Firestore", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const mapTagToCategoryId = (tag: string): string => {
    const t = (tag || "").toLowerCase();
    if (t === "annual day" || t === "annual" || t === "performance" || t === "milestones") return "annual";
    if (t === "sports" || t === "athletics") return "sports";
    if (t === "science" || t === "innovation" || t === "academics") return "science";
    return "art";
  };

  // Helper to query and format category items
  const getCategoryItems = (categoryId: string) => {
    const firestoreItems = dbImages
      .filter((i: any) => i.status === "active" && mapTagToCategoryId(i.tag) === categoryId)
      .map((i: any) => ({
        img: i.thumbnailUrl || i.imageUrl || i.image || i.img || "",
        fullImg: i.thumbnailUrl || i.imageUrl || i.image || i.img || "",
        title: i.title,
        desc: i.desc || i.title || "",
        status: i.status || "active",
      }));

    const activeOnly = firestoreItems.filter((item: any) => item.status === "active");

    // Deduplicate duplicate records (same title and image)
    const unique: any[] = [];
    activeOnly.forEach((item) => {
      if (!unique.some((u) => u.title.toLowerCase() === item.title.toLowerCase() && u.img === item.img)) {
        unique.push(item);
      }
    });

    return unique;
  };

  // Construct categories based on fetched DB items
  const categories: Category[] = [
    {
      id: "annual",
      name: "Annual Day Celebrations",
      description: "Moments of dance, drama, choir, and cultural excellence from our annual stage events.",
      items: getCategoryItems("annual"),
    },
    {
      id: "sports",
      name: "Sports Day & Athletics",
      description: "High-energy athletic races, house tournaments, and football championships.",
      items: getCategoryItems("sports"),
    },
    {
      id: "science",
      name: "Science & STEAM Exhibition",
      description: "Robotics arm controls, safe chemical volcano experiments, and biological discoveries.",
      items: getCategoryItems("science"),
    },
    {
      id: "art",
      name: "Art & Creativity Studio",
      description: "Acrylic painting classes, clay modeling works, and paper-craft murals.",
      items: getCategoryItems("art"),
    },
  ];

  const carouselRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    annual: useRef<HTMLDivElement>(null),
    sports: useRef<HTMLDivElement>(null),
    science: useRef<HTMLDivElement>(null),
    art: useRef<HTMLDivElement>(null),
  };

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxImages, setLightboxImages] = useState<GalleryItem[]>([]);
  const [viewMoreCategory, setViewMoreCategory] = useState<Category | null>(null);

  const scrollCarousel = (id: string, direction: "left" | "right") => {
    const container = carouselRefs[id]?.current;
    if (container) {
      const scrollAmount = 350;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleDragStart = (id: string) => (e: React.MouseEvent<HTMLDivElement>) => {
    const container = carouselRefs[id]?.current;
    if (!container) return;

    // Only drag with left mouse click
    if (e.button !== 0) return;

    const startX = e.pageX - container.offsetLeft;
    const scrollLeft = container.scrollLeft;
    let isMoved = false;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const x = moveEvent.pageX - container.offsetLeft;
      const walk = (x - startX) * 1.5; // Drag speed multiplier
      if (Math.abs(x - startX) > 5) {
        isMoved = true;
        container.style.scrollBehavior = "auto"; // Disable smooth scroll while dragging
        container.style.cursor = "grabbing";
      }
      container.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      container.style.scrollBehavior = "smooth";
      container.style.cursor = "grab";

      if (isMoved) {
        const preventClick = (clickEvent: MouseEvent) => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          document.removeEventListener("click", preventClick, true);
        };
        document.addEventListener("click", preventClick, true);
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const openLightbox = (images: GalleryItem[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigateLightbox = (direction: "prev" | "next") => {
    if (lightboxIndex === null) return;
    if (direction === "prev") {
      setLightboxIndex((prev) =>
        prev !== null && prev > 0 ? prev - 1 : lightboxImages.length - 1,
      );
    } else {
      setLightboxIndex((prev) =>
        prev !== null && prev < lightboxImages.length - 1 ? prev + 1 : 0,
      );
    }
  };

  return (
    <main className="min-h-screen bg-ivory relative overflow-x-hidden">
      <Navbar />

      {/* Premium Header Banner */}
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
              School Memories
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Moments Gallery
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg font-sans">
              Take a walk through our vibrant campus events, outstanding athletic meets, science
              accents, and artistic discoveries that outline student life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="py-20 bg-ivory overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-20">
          {categories.map((category) => (
            <div key={category.id} className="relative space-y-6">
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left border-b border-navy-deep/10 pb-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-deep sm:text-3xl">
                    {category.name}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground max-w-2xl font-sans">
                    {category.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setViewMoreCategory(category)}
                    className="text-xs font-bold uppercase tracking-wider text-gold hover:text-navy-deep bg-gold/10 hover:bg-gold/20 px-4 py-2 rounded-full transition-all duration-300 cursor-pointer"
                  >
                    View All
                  </button>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => scrollCarousel(category.id, "left")}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-navy-deep/20 hover:border-gold hover:bg-gold/10 text-navy-deep transition-all duration-300 cursor-pointer"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={() => scrollCarousel(category.id, "right")}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-navy-deep/20 hover:border-gold hover:bg-gold/10 text-navy-deep transition-all duration-300 cursor-pointer"
                    >
                      <ChevronRight className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Horizontal Scrollable Carousel */}
              <div className="relative">
                <div
                  ref={carouselRefs[category.id]}
                  onMouseDown={handleDragStart(category.id)}
                  className="flex overflow-x-auto gap-6 py-4 px-2 scrollbar-none select-none scroll-smooth cursor-grab active:cursor-grabbing"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {category.items.map((item, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -8, scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      onClick={() => openLightbox(category.items, idx)}
                      className="group relative flex-none w-[280px] sm:w-[320px] aspect-[4/3] overflow-hidden rounded-2xl border border-white/20 bg-card hover:shadow-[0_20px_45px_rgba(28,25,56,0.15)] transition-all duration-500 cursor-pointer"
                    >
                      {/* Photo (uses thumbnailUrl for previews) */}
                      <SafeImage
                        src={item.img}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
                        aspectRatio="aspect-[4/3]"
                      />
                      {/* Rich Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/30 to-transparent transition-opacity duration-500 group-hover:via-navy-deep/45" />

                      {/* Content */}
                      <div className="absolute inset-x-0 bottom-0 p-5 text-left transition-transform duration-500 group-hover:translate-y-[-2px]">
                        <div className="flex items-center gap-2">
                          <ZoomIn className="h-3.5 w-3.5 text-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0" />
                          <h3 className="font-display text-base font-semibold text-white truncate group-hover:text-gold transition-colors duration-300">
                            {item.title}
                          </h3>
                        </div>
                        <p className="mt-1 text-[10px] sm:text-xs text-white/70 font-sans leading-relaxed line-clamp-2 max-h-0 opacity-0 group-hover:max-h-12 group-hover:opacity-100 transition-all duration-500">
                          {item.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* Load More Database Images Button */}
          {dbImages.length > 0 && hasMore && (
            <div className="text-center pt-8 border-t">
              <button
                onClick={() => loadGallery(false)}
                disabled={loadingMore}
                className="px-8 py-3.5 bg-navy-deep text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-navy hover:shadow-md transition-all duration-300 cursor-pointer disabled:opacity-50 flex items-center gap-2 mx-auto"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    Loading More Memories...
                  </>
                ) : (
                  "Load More Memories"
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox / Fullscreen Image Viewer Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 backdrop-blur-xl p-4 md:p-6"
          >
            {/* Close Overlay Click */}
            <div className="absolute inset-0 cursor-zoom-out" onClick={closeLightbox} />

            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left Nav Arrow */}
            <button
              onClick={() => navigateLightbox("prev")}
              className="absolute left-4 md:left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Image Card Container */}
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-w-5xl w-full aspect-auto flex flex-col md:flex-row overflow-hidden bg-navy rounded-3xl border border-white/10 shadow-2xl"
            >
              <div className="flex-1 max-h-[60vh] md:max-h-[80vh] overflow-hidden bg-black flex items-center justify-center">
                {/* Photo (uses fullImg / imageUrl for high-resolution displays) */}
                <SafeImage
                  src={lightboxImages[lightboxIndex].fullImg || lightboxImages[lightboxIndex].img}
                  alt={lightboxImages[lightboxIndex].title}
                  className="max-h-full max-w-full"
                  imgClassName="max-h-full max-w-full object-contain"
                />
              </div>

              {/* Sidebar Info Card */}
              <div className="w-full md:w-80 p-6 md:p-8 flex flex-col justify-center bg-navy text-left border-t md:border-t-0 md:border-l border-white/5">
                <div className="flex items-center gap-2 text-gold text-xs uppercase font-semibold tracking-wider mb-2">
                  <Info className="h-4 w-4" />
                  Details
                </div>
                <h2 className="font-display text-2xl font-bold text-white leading-tight">
                  {lightboxImages[lightboxIndex].title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-white/70 font-sans">
                  {lightboxImages[lightboxIndex].desc}
                </p>
                <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-white/40 font-semibold tracking-wider uppercase">
                  <span>
                    Image {lightboxIndex + 1} of {lightboxImages.length}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Nav Arrow */}
            <button
              onClick={() => navigateLightbox("next")}
              className="absolute right-4 md:right-8 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* "View More" Full Grid Modal */}
      <AnimatePresence>
        {viewMoreCategory !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/90 backdrop-blur-md p-4 md:p-8 overflow-y-auto"
          >
            <div
              className="absolute inset-0 cursor-default"
              onClick={() => setViewMoreCategory(null)}
            />

            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-7xl bg-white rounded-3xl border border-border shadow-2xl p-6 md:p-10 flex flex-col max-h-[90vh] overflow-hidden text-left"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-border pb-5 mb-6">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy-deep">
                    {viewMoreCategory.name}
                  </h2>
                  <p className="mt-1.5 text-xs md:text-sm text-muted-foreground font-sans">
                    {viewMoreCategory.description}
                  </p>
                </div>
                <button
                  onClick={() => setViewMoreCategory(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-deep/5 hover:bg-navy-deep/10 text-navy-deep transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Grid of Category Images */}
              <div className="flex-1 overflow-y-auto pr-1">
                <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {viewMoreCategory.items.map((item, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -6, scale: 1.02 }}
                      onClick={() => openLightbox(viewMoreCategory.items, idx)}
                      className="group relative overflow-hidden rounded-2xl aspect-square border border-border cursor-pointer shadow-xs hover:shadow-md transition-all duration-300"
                    >
                      {/* Photo (uses thumbnailUrl for previews) */}
                      <SafeImage
                        src={item.img}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                        aspectRatio="aspect-square"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/10 to-transparent transition-opacity duration-300 group-hover:via-navy-deep/44" />
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <h4 className="font-display text-sm font-semibold text-white group-hover:text-gold transition-colors truncate">
                          {item.title}
                        </h4>
                        <p className="mt-0.5 text-[9px] text-white/60 font-sans line-clamp-1 max-h-0 opacity-0 group-hover:max-h-4 group-hover:opacity-100 transition-all duration-300">
                          {item.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}
