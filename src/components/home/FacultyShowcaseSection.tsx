import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, GraduationCap, Briefcase } from "lucide-react";
import faculty1 from "@/assets/images/faculty-1.png";
import faculty2 from "@/assets/images/faculty-2.png";
import faculty3 from "@/assets/images/faculty-3.png";
import faculty4 from "@/assets/images/faculty-4.png";
import faculty5 from "@/assets/images/faculty-5.png";
import faculty6 from "@/assets/images/faculty-6.png";
import { SafeImage } from "../ui/SafeImage";

interface Faculty {
  id: number;
  name: string;
  designation: string;
  qualification: string;
  experience: string;
  bio: string;
  image: string;
}

const facultyMembers: Faculty[] = [
  {
    id: 1,
    name: "Dr. Rajesh Sharma",
    designation: "Principal",
    qualification: "M.Ed, PhD",
    experience: "15+ Years Experience",
    bio: "Education is not the filling of a pail, but the lighting of a fire. We aim to inspire a lifelong journey of learning and discovery in every student.",
    image: faculty1,
  },
  {
    id: 2,
    name: "Priya Verma",
    designation: "Senior Mathematics Teacher",
    qualification: "M.Sc Mathematics",
    experience: "10+ Years Experience",
    bio: "Math is not about numbers or formulas; it's about logic and patterns. When students learn to think logically, they can solve any puzzle in life.",
    image: faculty2,
  },
  {
    id: 3,
    name: "Anjali Singh",
    designation: "Science Faculty",
    qualification: "M.Sc Physics",
    experience: "8+ Years Experience",
    bio: "Science is a way of thinking much more than it is a body of knowledge. My mission is to keep their curiosity alive and help them explore the 'why' behind everything.",
    image: faculty3,
  },
  {
    id: 4,
    name: "Rohit Gupta",
    designation: "Computer Science Faculty",
    qualification: "MCA",
    experience: "7+ Years Experience",
    bio: "Technology is a powerful tool to change the world. I teach coding not just as a technical skill, but as a language for creative problem-solving and critical thinking.",
    image: faculty4,
  },
  {
    id: 5,
    name: "Neha Mishra",
    designation: "English Faculty",
    qualification: "M.A English",
    experience: "9+ Years Experience",
    bio: "A book is a device to ignite the imagination. Through language and literature, I strive to empower our children to communicate their unique voices clearly and confidently.",
    image: faculty5,
  },
  {
    id: 6,
    name: "Amit Tiwari",
    designation: "Sports Coordinator",
    qualification: "B.P.Ed",
    experience: "12+ Years Experience",
    bio: "Sports teach us character, discipline, and resilience. Winning is great, but learning how to rise after a fall is the ultimate lesson of physical education.",
    image: faculty6,
  },
];

const detailContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.2 },
  },
};

const detailItemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

const sectionRevealVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const getVariants = (offset: number, isMobile: boolean) => {
  if (isMobile) {
    switch (offset) {
      case 0:
        return {
          x: "0%",
          scale: 1.02,
          rotateY: 0,
          zIndex: 10,
          opacity: 1,
          filter: "brightness(1)",
        };
      case 1:
        return {
          x: "38%",
          scale: 0.82,
          rotateY: -15,
          zIndex: 5,
          opacity: 0.55,
          filter: "brightness(0.8)",
        };
      case -1:
        return {
          x: "-38%",
          scale: 0.82,
          rotateY: 15,
          zIndex: 5,
          opacity: 0.55,
          filter: "brightness(0.8)",
        };
      case 2:
        return {
          x: "76%",
          scale: 0.7,
          rotateY: -25,
          zIndex: 2,
          opacity: 0.1,
          filter: "brightness(0.6)",
        };
      case -2:
        return {
          x: "-76%",
          scale: 0.7,
          rotateY: 25,
          zIndex: 2,
          opacity: 0.1,
          filter: "brightness(0.6)",
        };
      default:
        return {
          x: offset > 0 ? "110%" : "-110%",
          scale: 0.7,
          rotateY: offset > 0 ? -25 : 25,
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
        scale: 1.02,
        rotateY: 0,
        zIndex: 10,
        opacity: 1,
        filter: "brightness(1)",
      };
    case 1:
      return {
        x: "65%",
        scale: 0.85,
        rotateY: -18,
        zIndex: 5,
        opacity: 0.6,
        filter: "brightness(0.7)",
      };
    case -1:
      return {
        x: "-65%",
        scale: 0.85,
        rotateY: 18,
        zIndex: 5,
        opacity: 0.6,
        filter: "brightness(0.7)",
      };
    case 2:
      return {
        x: "130%",
        scale: 0.7,
        rotateY: -30,
        zIndex: 2,
        opacity: 0.15,
        filter: "brightness(0.5)",
      };
    case -2:
      return {
        x: "-130%",
        scale: 0.7,
        rotateY: 30,
        zIndex: 2,
        opacity: 0.15,
        filter: "brightness(0.5)",
      };
    default:
      return {
        x: offset > 0 ? "160%" : "-160%",
        scale: 0.7,
        rotateY: offset > 0 ? -30 : 30,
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

interface FacultyCardProps {
  faculty: Faculty;
  isActive: boolean;
  offset: number;
  isMobile: boolean;
  onClick: () => void;
}

function FacultyCard({ faculty, isActive, offset, isMobile, onClick }: FacultyCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-150, 150], [12, -12]);
  const rotateYInterpolated = useTransform(mouseX, [-100, 100], [-12, 12]);

  const imgX = useTransform(mouseX, [-100, 100], [-8, 8]);
  const imgY = useTransform(mouseY, [-150, 150], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isActive || isMobile) return;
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

  const isSide = Math.abs(offset) === 1;
  const isAdjacent = Math.abs(offset) <= 1;

  return (
    <motion.div
      ref={cardRef}
      onClick={() => {
        if (!isActive && isSide) {
          onClick();
        }
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: isActive ? rotateX : 0,
        rotateY: isActive ? rotateYInterpolated : undefined,
        perspective: 1200,
        transformStyle: "preserve-3d" as const,
        originX: 0.5,
        originY: 0.5,
        pointerEvents: isAdjacent ? ("auto" as const) : ("none" as const),
      }}
      animate={getVariants(offset, isMobile)}
      whileHover={
        isActive
          ? { scale: 1.08, boxShadow: "var(--shadow-luxury)" }
          : isSide
            ? { scale: 0.9, opacity: 0.8, filter: "blur(2px) brightness(0.85)" }
            : undefined
      }
      transition={transitionConfig}
      className={`absolute w-[220px] h-[320px] md:w-[280px] md:h-[400px] rounded-2xl cursor-pointer overflow-hidden select-none border backdrop-blur-md transition-shadow duration-500
        ${
          isActive
            ? "shadow-[0_25px_60px_-15px_oklch(0.18_0.05_265/0.25)] md:shadow-[var(--shadow-luxury)] border-gold/40 bg-card/90"
            : "shadow-md border-border/40 bg-card/60"
        }`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-tr pointer-events-none z-10 transition-opacity duration-500
          ${isActive && isHovered ? "opacity-100" : "opacity-0"}
          from-gold/10 via-transparent to-navy/5`}
      />

      <div className="relative w-full h-full flex flex-col items-center justify-end p-5 overflow-hidden">
        <motion.div
          style={{
            x: isActive && !isMobile ? imgX : 0,
            y: isActive && !isMobile ? imgY : 0,
          }}
          animate={{
            scale: isActive && isHovered ? 1.08 : 1.02,
          }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full"
        >
          <SafeImage
            src={faculty.image}
            alt={faculty.name}
            className="w-full h-full object-cover"
            aspectRatio="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/30 to-transparent transition-opacity duration-500" />
        </motion.div>

        <motion.div
          className="relative z-10 text-center w-full"
          animate={{
            y: isActive ? 0 : 10,
            opacity: isActive ? 1 : 0.75,
          }}
          transition={{ duration: 0.4 }}
        >
          <h3 className="font-display text-lg md:text-xl font-semibold text-white tracking-wide leading-tight drop-shadow-md">
            {faculty.name}
          </h3>
          <p className="text-gold/90 text-[10px] md:text-xs uppercase tracking-widest mt-1.5 font-semibold">
            {faculty.designation}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function FacultyShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  const [isPaused, setIsPaused] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const interactionTimeoutRef = useRef<any>(null);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = useMemo(() => windowWidth < 768, [windowWidth]);

  const activeFaculty = useMemo(() => facultyMembers[activeIndex], [activeIndex]);

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % facultyMembers.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + facultyMembers.length) % facultyMembers.length);
  };

  const handleSelect = (index: number) => {
    setActiveIndex(index);
  };

  const recordInteraction = () => {
    setUserInteracted(true);
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
    interactionTimeoutRef.current = setTimeout(() => {
      setUserInteracted(false);
    }, 6000);
  };

  const handleManualNext = () => {
    recordInteraction();
    handleNext();
  };

  const handleManualPrev = () => {
    recordInteraction();
    handlePrev();
  };

  const handleManualSelect = (index: number) => {
    recordInteraction();
    handleSelect(index);
  };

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

  useEffect(() => {
    if (isPaused || userInteracted) return;

    const timer = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused, userInteracted]);

  return (
    <section
      id="faculty"
      className="relative bg-ivory py-12 md:py-20 lg:py-24 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] md:w-[600px] md:h-[600px] rounded-full bg-gradient-to-r from-gold/10 to-navy/15 blur-3xl opacity-70 pointer-events-none z-0" />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionRevealVariants}
        className="relative mx-auto max-w-7xl px-6 lg:px-10 z-10"
      >
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            <span className="h-px w-8 bg-gold" />
            Distinguished Faculty
            <span className="h-px w-8 bg-gold" />
          </div>
          <h2 className="mt-4 font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl">
            Mentors &amp; <span className="italic text-navy/70">Leaders</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm md:text-base leading-relaxed text-muted-foreground">
            Our educators represent leading minds with a passion for inspiration, holding
            credentials from elite global institutions and possessing a deep dedication to student
            growth.
          </p>
        </div>

        <div className="relative mt-10 md:mt-12 h-[360px] md:h-[440px] flex items-center justify-center">
          <motion.div
            ref={carouselRef}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragStart={recordInteraction}
            onDragEnd={(event, info) => {
              const swipeThreshold = 50;
              const { offset: dragOffset, velocity } = info;
              if (dragOffset.x < -swipeThreshold || velocity.x < -300) {
                handleManualNext();
              } else if (dragOffset.x > swipeThreshold || velocity.x > 300) {
                handleManualPrev();
              }
            }}
            className="absolute w-full max-w-[800px] h-full flex items-center justify-center cursor-grab active:cursor-grabbing z-10"
          >
            {facultyMembers.map((faculty, index) => {
              let offset = index - activeIndex;

              const length = facultyMembers.length;
              if (offset < -length / 2) offset += length;
              if (offset > length / 2) offset -= length;

              return (
                <FacultyCard
                  key={faculty.id}
                  faculty={faculty}
                  isActive={index === activeIndex}
                  offset={offset}
                  isMobile={isMobile}
                  onClick={() => handleManualSelect(index)}
                />
              );
            })}
          </motion.div>
        </div>

        <div className="flex flex-col items-center gap-6 mt-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleManualPrev}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-card/65 backdrop-blur-md text-navy-deep transition-all duration-300 hover:bg-gold hover:text-white hover:border-gold hover:shadow-[0_8px_20px_-6px_oklch(0.78_0.14_85/0.4)] cursor-pointer"
              aria-label="Previous faculty member"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {facultyMembers.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleManualSelect(index)}
                  className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                    index === activeIndex ? "w-8 bg-gold" : "w-2 bg-gold/30 hover:bg-gold/60"
                  }`}
                  aria-label={`Go to faculty slide ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleManualNext}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-card/65 backdrop-blur-md text-navy-deep transition-all duration-300 hover:bg-gold hover:text-white hover:border-gold hover:shadow-[0_8px_20px_-6px_oklch(0.78_0.14_85/0.4)] cursor-pointer"
              aria-label="Next faculty member"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="w-full max-w-2xl mt-2 px-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                variants={detailContainerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="relative overflow-hidden rounded-3xl border border-gold/15 bg-card/60 backdrop-blur-md p-6 md:p-8 text-center shadow-[0_20px_50px_-20px_oklch(0.18_0.05_265/0.08)] min-h-[290px] sm:min-h-[240px] md:min-h-[220px]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-gold/8 via-transparent to-transparent pointer-events-none" />

                <motion.h4
                  variants={detailItemVariants}
                  className="font-display text-2xl md:text-3xl font-medium text-navy-deep tracking-wide"
                >
                  {activeFaculty.name}
                </motion.h4>

                <motion.p
                  variants={detailItemVariants}
                  className="text-gold font-semibold uppercase tracking-widest text-[11px] md:text-xs mt-2"
                >
                  {activeFaculty.designation}
                </motion.p>

                <motion.div
                  variants={detailItemVariants}
                  className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-5 text-[11px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  <span className="flex items-center gap-1.5 bg-secondary/80 px-3 py-1 rounded-full border border-border/50">
                    <GraduationCap className="h-4 w-4 text-gold" />
                    {activeFaculty.qualification}
                  </span>
                  <span className="flex items-center gap-1.5 bg-secondary/80 px-3 py-1 rounded-full border border-border/50">
                    <Briefcase className="h-4 w-4 text-gold" />
                    {activeFaculty.experience}
                  </span>
                </motion.div>

                <motion.div
                  variants={detailItemVariants}
                  className="w-16 h-0.5 bg-gold/30 mx-auto my-5"
                />

                <motion.p
                  variants={detailItemVariants}
                  className="text-sm md:text-base leading-relaxed text-muted-foreground max-w-xl mx-auto italic font-sans"
                >
                  "{activeFaculty.bio}"
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
