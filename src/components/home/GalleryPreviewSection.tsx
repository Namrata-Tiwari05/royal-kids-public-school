import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight, X, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import { SafeImage } from "@/components/ui/SafeImage";
import { galleryService } from "@/services/galleryService";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

interface GalleryPreviewSectionProps {
  gallery?: any[];
  loading?: boolean;
}

export function GalleryPreviewSection({ gallery, loading: parentLoading }: GalleryPreviewSectionProps = {}) {
  const categories = ["All", "Academics", "Events", "Sports", "Celebrations"];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const isDraggingRef = useRef(false);

  const [dbItems, setDbItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Sync props or fetch fallback
  useEffect(() => {
    if (gallery !== undefined) {
      setDbItems(gallery);
      setLoading(parentLoading !== undefined ? parentLoading : false);
    } else {
      async function fetchGallery() {
        try {
          const res = await galleryService.getImagesPaginated(12, null, false);
          setDbItems(res.items);
        } catch (error) {
          console.error("Failed to load gallery for homepage preview", error);
        } finally {
          setLoading(false);
        }
      }
      fetchGallery();
    }
  }, [gallery, parentLoading]);

  const mapTagToHomepageCategory = (tag: string): string => {
    const t = (tag || "").toLowerCase();
    if (t === "athletics" || t === "sports") return "Sports";
    if (t === "performance" || t === "celebrations" || t === "annual day") return "Celebrations";
    if (t === "milestones" || t === "events" || t === "community") return "Events";
    return "Academics";
  };

  const activeItems = useMemo(() => {
    const firestoreItems = dbItems.map((item: any) => ({
      img: item.thumbnailUrl || item.imageUrl || item.image || item.img || "",
      title: item.title,
      tag: item.tag,
      category: mapTagToHomepageCategory(item.tag),
      status: item.status || "active",
    }));

    const activeOnly = firestoreItems.filter((item: any) => item.status === "active");

    // Deduplicate duplicate records (same title and image)
    const unique: any[] = [];
    activeOnly.forEach((item) => {
      if (!unique.some((u) => u.title.toLowerCase() === item.title.toLowerCase() && u.img === item.img)) {
        unique.push(item);
      }
    });

    // Pad to minimum of 5 items to keep the carousel scrolling correctly
    if (unique.length > 0 && unique.length < 5) {
      const padded = [...unique];
      while (padded.length < 5) {
        padded.push(...unique);
      }
      return padded.slice(0, 5);
    }

    return unique;
  }, [dbItems]);

  const isMobile = windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;

  const autoplayRef = useRef<any>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const [userInteracted, setUserInteracted] = useState(false);
  const interactionTimeoutRef = useRef<any>(null);

  const recordInteraction = () => {
    setUserInteracted(true);
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
    interactionTimeoutRef.current = setTimeout(() => {
      setUserInteracted(false);
    }, 6000);
  };

  const filteredItems = activeItems.filter(
    (item) => selectedCategory === "All" || item.category === selectedCategory,
  );

  // Reset current index when category changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCategory]);

  const handleNext = () => {
    if (filteredItems.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const handlePrev = () => {
    if (filteredItems.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleManualNext = () => {
    if (filteredItems.length <= 1) return;
    recordInteraction();
    handleNext();
  };

  const handleManualPrev = () => {
    if (filteredItems.length <= 1) return;
    recordInteraction();
    handlePrev();
  };

  const handleManualSelect = (index: number) => {
    recordInteraction();
    setCurrentIndex(index);
  };

  const handleModalNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedItem !== null && filteredItems.length > 0) {
      setSelectedItem((prev) => ((prev !== null ? prev : 0) + 1) % filteredItems.length);
    }
  };

  const handleModalPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedItem !== null && filteredItems.length > 0) {
      setSelectedItem(
        (prev) => ((prev !== null ? prev : 0) - 1 + filteredItems.length) % filteredItems.length,
      );
    }
  };

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedItem === null) return;
      if (e.key === "ArrowRight") handleModalNext();
      if (e.key === "ArrowLeft") handleModalPrev();
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem, filteredItems]);

  // Setup autoplay with smooth pause & resume
  useEffect(() => {
    if (!isHovered && !userInteracted && selectedItem === null && filteredItems.length > 1) {
      autoplayRef.current = setInterval(handleNext, 4500);
    }
    return () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
    };
  }, [isHovered, userInteracted, selectedItem, filteredItems]);

  useEffect(() => {
    return () => {
      if (interactionTimeoutRef.current) {
        clearTimeout(interactionTimeoutRef.current);
      }
    };
  }, []);

  const nextRef = useRef(handleManualNext);
  const prevRef = useRef(handleManualPrev);

  useEffect(() => {
    nextRef.current = handleManualNext;
    prevRef.current = handleManualPrev;
  }, [handleManualNext, handleManualPrev]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;

    let accumulativeDelta = 0;
    let timeoutId: any = null;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        accumulativeDelta += e.deltaX;

        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          accumulativeDelta = 0;
        }, 200);

        const threshold = 100;
        if (accumulativeDelta > threshold) {
          nextRef.current();
          accumulativeDelta = 0;
        } else if (accumulativeDelta < -threshold) {
          prevRef.current();
          accumulativeDelta = 0;
        }
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const getOffset = (index: number) => {
    let diff = index - currentIndex;
    const len = filteredItems.length;
    if (len <= 1) return 0;
    while (diff < -Math.floor(len / 2)) diff += len;
    while (diff > Math.floor((len - 1) / 2)) diff -= len;
    return diff;
  };

  const getVariants = (offset: number, isMobile: boolean, isTablet: boolean) => {
    if (isMobile) {
      switch (offset) {
        case 0:
          return {
            x: "0%",
            scale: 1,
            zIndex: 10,
            opacity: 1,
            filter: "brightness(1)",
          };
        case 1:
          return {
            x: "38%",
            scale: 0.85,
            zIndex: 5,
            opacity: 0.5,
            filter: "brightness(0.75)",
          };
        case -1:
          return {
            x: "-38%",
            scale: 0.85,
            zIndex: 5,
            opacity: 0.5,
            filter: "brightness(0.75)",
          };
        case 2:
          return {
            x: "76%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0.1,
            filter: "brightness(0.6)",
          };
        case -2:
          return {
            x: "-76%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0.1,
            filter: "brightness(0.6)",
          };
        default:
          return {
            x: offset > 0 ? "110%" : "-110%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0,
            filter: "brightness(0.5)",
          };
      }
    }

    if (isTablet) {
      switch (offset) {
        case 0:
          return {
            x: "0%",
            scale: 1,
            zIndex: 10,
            opacity: 1,
            filter: "brightness(1)",
          };
        case 1:
          return {
            x: "50%",
            scale: 0.85,
            zIndex: 5,
            opacity: 0.5,
            filter: "brightness(0.75)",
          };
        case -1:
          return {
            x: "-50%",
            scale: 0.85,
            zIndex: 5,
            opacity: 0.5,
            filter: "brightness(0.75)",
          };
        case 2:
          return {
            x: "100%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0.15,
            filter: "brightness(0.6)",
          };
        case -2:
          return {
            x: "-100%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0.15,
            filter: "brightness(0.6)",
          };
        default:
          return {
            x: offset > 0 ? "130%" : "-130%",
            scale: 0.7,
            zIndex: 1,
            opacity: 0,
            filter: "brightness(0.5)",
          };
      }
    }

    switch (offset) {
      case 0:
        return {
          x: "0%",
          scale: 1,
          zIndex: 10,
          opacity: 1,
          filter: "brightness(1)",
        };
      case 1:
        return {
          x: "65%",
          scale: 0.85,
          zIndex: 5,
          opacity: 0.5,
          filter: "brightness(0.7)",
        };
      case -1:
        return {
          x: "-65%",
          scale: 0.85,
          zIndex: 5,
          opacity: 0.5,
          filter: "brightness(0.7)",
        };
      case 2:
        return {
          x: "130%",
          scale: 0.7,
          zIndex: 1,
          opacity: 0.15,
          filter: "brightness(0.5)",
        };
      case -2:
        return {
          x: "-130%",
          scale: 0.7,
          zIndex: 1,
          opacity: 0.15,
          filter: "brightness(0.5)",
        };
      default:
        return {
          x: offset > 0 ? "150%" : "-150%",
          scale: 0.7,
          zIndex: 1,
          opacity: 0,
          filter: "brightness(0.5)",
        };
    }
  };

  const transitionConfig = {
    duration: 0.75,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <motion.section
      id="gallery-preview"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={staggerContainer}
      className="relative bg-ivory py-12 md:py-24 lg:py-28 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <motion.div variants={fadeUp} className="max-w-xl text-left">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              <span className="h-px w-10 bg-gold" />
              Life at Royal Kids
            </div>
            <h2 className="mt-4 font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl">
              Moments that <span className="italic text-gradient-gold">define us.</span>
            </h2>
          </motion.div>

          {/* Category Filters */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap gap-2 md:gap-3 justify-start md:justify-end"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-full transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "bg-navy-deep text-white border border-navy-deep shadow-md"
                      : "bg-white text-navy-deep/75 hover:text-navy-deep border border-navy-deep/10 hover:border-navy-deep/20"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Interactive Carousel Wrapper */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative w-full flex items-center justify-center min-h-[260px] sm:min-h-[330px] md:min-h-[400px] lg:min-h-[460px]"
        >
          {loading ? (
            <div className="absolute inset-x-0 h-[240px] sm:h-[310px] md:h-[370px] lg:h-[430px] flex items-center justify-center overflow-visible z-10">
              <motion.div
                style={{
                  originX: 0.5,
                  originY: 0.5,
                  pointerEvents: "none" as const,
                }}
                animate={getVariants(0, isMobile, isTablet)}
                className="absolute w-[80%] sm:w-[65%] md:w-[50%] lg:w-[45%] h-[220px] sm:h-[280px] md:h-[340px] lg:h-[400px] rounded-2xl md:rounded-3xl overflow-hidden border border-gold/30 bg-navy-deep/80 shadow-luxury animate-pulse"
              >
                <div className="w-full h-full bg-navy-deep/20 flex flex-col justify-end p-6 sm:p-8 md:p-10">
                  <div className="h-4 w-20 bg-gold/30 rounded mb-2" />
                  <div className="h-6 w-3/4 bg-white/20 rounded" />
                </div>
              </motion.div>
              <motion.div
                style={{
                  originX: 0.5,
                  originY: 0.5,
                  pointerEvents: "none" as const,
                }}
                animate={getVariants(1, isMobile, isTablet)}
                className="absolute w-[80%] sm:w-[65%] md:w-[50%] lg:w-[45%] h-[220px] sm:h-[280px] md:h-[340px] lg:h-[400px] rounded-2xl md:rounded-3xl overflow-hidden border border-border/40 bg-navy-deep/60 opacity-60 animate-pulse"
              >
                <div className="w-full h-full bg-navy-deep/10" />
              </motion.div>
              <motion.div
                style={{
                  originX: 0.5,
                  originY: 0.5,
                  pointerEvents: "none" as const,
                }}
                animate={getVariants(-1, isMobile, isTablet)}
                className="absolute w-[80%] sm:w-[65%] md:w-[50%] lg:w-[45%] h-[220px] sm:h-[280px] md:h-[340px] lg:h-[400px] rounded-2xl md:rounded-3xl overflow-hidden border border-border/40 bg-navy-deep/60 opacity-60 animate-pulse"
              >
                <div className="w-full h-full bg-navy-deep/10" />
              </motion.div>
            </div>
          ) : filteredItems.length > 0 ? (
            <>
              {/* Main Carousel Area */}
              <motion.div
                ref={carouselRef}
                variants={fadeUp}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={1}
                onDragStart={() => {
                  isDraggingRef.current = true;
                  recordInteraction();
                }}
                onDragEnd={(event, info) => {
                  const swipeThreshold = 50;
                  const { offset: dragOffset, velocity } = info;
                  if (dragOffset.x < -swipeThreshold || velocity.x < -300) {
                    handleManualNext();
                  } else if (dragOffset.x > swipeThreshold || velocity.x > 300) {
                    handleManualPrev();
                  }
                  setTimeout(() => {
                    isDraggingRef.current = false;
                  }, 50);
                }}
                className="absolute inset-x-0 h-[240px] sm:h-[310px] md:h-[370px] lg:h-[430px] flex items-center justify-center overflow-visible cursor-grab active:cursor-grabbing z-10 touch-pan-y overscroll-x-contain"
              >
                {filteredItems.map((item, i) => {
                  const offset = getOffset(i);
                  const isActive = offset === 0;
                  const isSide = Math.abs(offset) === 1;

                  return (
                    <motion.div
                      key={i}
                      style={{
                        originX: 0.5,
                        originY: 0.5,
                        pointerEvents: Math.abs(offset) <= 1 ? "auto" : "none",
                      }}
                      animate={getVariants(offset, isMobile, isTablet)}
                      whileHover={
                        isActive
                          ? { scale: 1.03, boxShadow: "var(--shadow-luxury)" }
                          : isSide
                            ? { scale: 0.9, opacity: 0.75, filter: "blur(2px) brightness(0.85)" }
                            : undefined
                      }
                      transition={transitionConfig}
                      onClick={(e) => {
                        if (isDraggingRef.current) {
                          e.preventDefault();
                          e.stopPropagation();
                          return;
                        }
                        if (isActive) {
                          setSelectedItem(i);
                        } else if (isSide) {
                          handleManualSelect(i);
                        }
                      }}
                      className={`absolute w-[80%] sm:w-[65%] md:w-[50%] lg:w-[45%] h-[220px] sm:h-[280px] md:h-[340px] lg:h-[400px] select-none rounded-2xl md:rounded-3xl overflow-hidden shadow-lg transition-shadow duration-500 bg-navy-deep touch-pan-y overscroll-x-contain ${
                        isActive ? "cursor-pointer hover:shadow-2xl" : "cursor-pointer"
                      }`}
                    >
                      {/* Gallery Image */}
                      <SafeImage
                        src={item.img}
                        alt={item.title}
                        draggable="false"
                        className="h-full w-full object-cover select-none pointer-events-none"
                        aspectRatio="h-full w-full"
                      />

                      {/* Gradient & Text Overlay (Visible on Active Card) */}
                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
                            className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-transparent flex flex-col justify-end p-6 sm:p-8 md:p-10 text-left pointer-events-none"
                          >
                            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                              {item.tag}
                            </span>
                            <h3 className="mt-2 font-display text-xl sm:text-2xl md:text-3xl font-medium text-white">
                              {item.title}
                            </h3>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Navigation Arrows */}
              {filteredItems.length > 1 && (
                <>
                  <button
                    onClick={handleManualPrev}
                    aria-label="Previous image"
                    className="absolute left-2 sm:left-4 lg:left-8 z-35 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-gold hover:text-navy-deep hover:border-gold transition-all duration-300 shadow-md cursor-pointer active:scale-95"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>

                  <button
                    onClick={handleManualNext}
                    aria-label="Next image"
                    className="absolute right-2 sm:right-4 lg:right-8 z-35 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-gold hover:text-navy-deep hover:border-gold transition-all duration-300 shadow-md cursor-pointer active:scale-95"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No items available in this category.
            </div>
          )}
        </div>

        {/* Carousel Indicator Dots */}
        {!loading && filteredItems.length > 1 && (
          <motion.div variants={fadeUp} className="mt-5 flex justify-center items-center gap-2">
            {filteredItems.map((_, i) => (
              <button
                key={i}
                onClick={() => handleManualSelect(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                  currentIndex === i ? "w-8 bg-gold" : "w-2 bg-navy-deep/20 hover:bg-navy-deep/40"
                }`}
              />
            ))}
          </motion.div>
        )}

        {/* View Full Gallery Link Button */}
        <motion.div variants={fadeUp} className="mt-8 lg:mt-10 flex justify-center">
          <Link
            to="/gallery"
            className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-navy-deep px-8 py-4 text-xs sm:text-sm font-semibold text-white shadow-lg transition-all duration-500 hover:bg-navy hover:shadow-[0_20px_40px_-10px_oklch(0.18_0.05_265/0.4)]"
          >
            <span className="relative z-10 flex items-center gap-2 tracking-[0.15em] uppercase font-sans">
              View Full Gallery
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent group-hover:translate-x-full transition-transform duration-[1200ms] ease-out" />
          </Link>
        </motion.div>
      </div>

      {/* Lightbox / Modal overlay */}
      <AnimatePresence>
        {selectedItem !== null && filteredItems[selectedItem] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors duration-300 cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Left navigation */}
            <button
              onClick={handleModalPrev}
              className="absolute left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors duration-300 cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Image & Title wrapper */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative max-w-5xl max-h-[80vh] flex flex-col items-center select-none"
            >
              <SafeImage
                // In lightbox modal, we can fall back to the same image (which has the URL)
                src={filteredItems[selectedItem].img}
                alt={filteredItems[selectedItem].title}
                className="max-w-full max-h-[70vh] rounded-xl shadow-2xl border border-white/10"
                imgClassName="object-contain max-h-[70vh] rounded-xl"
              />
              <div className="mt-4 text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                  {filteredItems[selectedItem].tag}
                </span>
                <h3 className="mt-1 font-display text-2xl font-medium text-white">
                  {filteredItems[selectedItem].title}
                </h3>
              </div>
            </motion.div>

            {/* Right navigation */}
            <button
              onClick={handleModalNext}
              className="absolute right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors duration-300 cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
