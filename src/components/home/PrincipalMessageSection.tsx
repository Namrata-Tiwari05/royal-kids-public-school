import React, { useState, useRef } from "react";
import { motion, useMotionValue, useTransform, useInView } from "framer-motion";
import { GraduationCap } from "lucide-react";
import principalImg from "@/assets/images/faculty-1.png";
import { SafeImage } from "../ui/SafeImage";

// Text reveal split animation variants
const wordRevealContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

const wordRevealItem = {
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

export function PrincipalMessageSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });

  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Motion values for 3D card tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Map mouse movement to rotations for 3D Tilt
  const rotateX = useTransform(mouseY, [-200, 200], [10, -10]);
  const rotateY = useTransform(mouseX, [-200, 200], [-10, 10]);

  // Map mouse movement to child elements for multi-layered parallax
  const frameX = useTransform(mouseX, [-200, 200], [15, -15]);
  const frameY = useTransform(mouseY, [-200, 200], [15, -15]);
  const glowX = useTransform(mouseX, [-200, 200], ["-20%", "20%"]);
  const glowY = useTransform(mouseY, [-200, 200], ["-20%", "20%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return;
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const x = e.clientX - rect.left - width / 2;
    const y = e.clientY - rect.top - height / 2;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    if (window.innerWidth < 768) return;
    setIsHovered(true);
  };

  // Heading text words split
  const titleWords1 = "Message from the".split(" ");
  const titleWords2 = "Principal".split(" ");

  return (
    <section
      ref={containerRef}
      id="principal-message"
      className="relative bg-white py-12 md:py-24 lg:py-28 overflow-hidden border-b border-border/40"
    >
      {/* Dynamic ambient background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_left_bottom,rgba(251,191,36,0.05),transparent_40%)] pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-gradient-to-tr from-gold/5 to-transparent blur-3xl rounded-full pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-16 lg:grid-cols-12 items-center">
          {/* Left Column: Interactive 3D Parallax Image Frame */}
          <div className="lg:col-span-5 flex justify-center relative">
            {/* Animated Rotating Aura (Background behind card) */}
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.05, 0.98, 1.05, 1],
              }}
              transition={{
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute -inset-10 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12),transparent_65%)] pointer-events-none z-0"
            />

            {/* Main Interactive 3D Card Container */}
            <motion.div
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
              className="relative z-10 w-full max-w-[340px] sm:max-w-[385px] aspect-[4/5] cursor-pointer rounded-2xl"
            >
              {/* Layer 1: Floating Offset Gold Frame (Moves opposite to mouse for depth) */}
              <motion.div
                style={{
                  x: frameX,
                  y: frameY,
                  translateZ: -30,
                }}
                animate={{
                  borderColor: isHovered ? "rgba(251, 191, 36, 0.6)" : "rgba(251, 191, 36, 0.25)",
                  scale: isHovered ? 1.02 : 1,
                }}
                transition={{ type: "spring", stiffness: 150, damping: 20 }}
                className="absolute -inset-4 rounded-3xl border border-gold/25 pointer-events-none z-0"
              />

              {/* Layer 2: Self-Drawing SVG Corner Highlights */}
              <svg className="absolute -inset-4 w-[calc(100%+32px)] h-[calc(100%+32px)] pointer-events-none z-20 overflow-visible">
                <motion.rect
                  width="100%"
                  height="100%"
                  rx="24"
                  fill="none"
                  stroke="url(#goldGradient)"
                  strokeWidth="1.5"
                  initial={{ pathLength: 0, strokeDasharray: "100 200" }}
                  animate={isInView ? { pathLength: 1 } : {}}
                  transition={{ duration: 2.2, ease: "easeInOut" }}
                />
                <defs>
                  <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#F5E298" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#AA7C11" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Layer 3: Image Wrapper (Pops forward with 3D shadow) */}
              <motion.div
                style={{
                  translateZ: 30,
                }}
                animate={{
                  boxShadow: isHovered
                    ? "0 30px 60px -15px rgba(10, 25, 47, 0.35), 0 0 30px rgba(251, 191, 36, 0.15)"
                    : "0 20px 40px -20px rgba(10, 25, 47, 0.25)",
                  scale: isHovered ? 1.03 : 1,
                }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="relative z-10 w-full h-full rounded-2xl overflow-hidden border border-navy-deep/10 bg-card"
              >
                <SafeImage
                  src={principalImg}
                  alt="Dr. Rajesh Sharma, Principal"
                  className="w-full h-full object-cover object-top hover:scale-[1.05] transition-transform duration-[1200ms] ease-out"
                  aspectRatio="aspect-[4/5]"
                />

                {/* Overlay shading */}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/50 via-transparent to-transparent pointer-events-none" />

                {/* Layer 4: Dynamic Highlight Torch Shine (Glow runs on mouse hover) */}
                <motion.div
                  style={{
                    x: glowX,
                    y: glowY,
                  }}
                  className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15)_0%,transparent_60%)] pointer-events-none mix-blend-overlay"
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Right Column: Welcoming Text & Staggered Cinematic Revels */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Leadership Badge with Swipe Animation */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold"
            >
              <GraduationCap className="h-4 w-4 text-gold animate-bounce" />
              <span>Leadership Message</span>
            </motion.div>

            {/* Mind Blowing Word-by-Word Title Reveal */}
            <motion.h2
              variants={wordRevealContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-6 font-display text-4xl font-medium text-navy-deep sm:text-5xl md:text-6xl leading-none flex flex-wrap gap-x-3 gap-y-1 overflow-hidden"
            >
              {titleWords1.map((word, i) => (
                <span key={i} className="inline-block overflow-hidden py-1">
                  <motion.span variants={wordRevealItem} className="inline-block">
                    {word}
                  </motion.span>
                </span>
              ))}
              {/* Secondary block with italics */}
              <span className="w-full h-0" /> {/* Line break */}
              {titleWords2.map((word, i) => (
                <span key={i} className="inline-block overflow-hidden py-1">
                  <motion.span
                    variants={wordRevealItem}
                    className="inline-block italic text-navy/70 font-serif"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </motion.h2>

            {/* Message Body with Staggered Parabolic Reveals */}
            <div className="mt-8 space-y-5 text-sm sm:text-base leading-relaxed text-muted-foreground font-sans">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="font-semibold text-navy-deep/90 text-lg"
              >
                Dear Parents, Guardians, and Friends,
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                Welcome to Royal Kids Public School. For over 15 years, we have been committed to
                providing an environment where academic excellence goes hand-in-hand with character
                development. We believe that every child is unique, and our goal is to nurture their
                curiosity, confidence, and compassion.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                Education is not merely about classroom learning; it is about building a foundation
                of values that will guide our children through life. Together with our dedicated
                faculty, we work daily to create a nurturing, secure space where students feel
                encouraged to explore new ideas, solve problems, and collaborate.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                We look forward to partnering with you on this wonderful journey of learning and
                discovery, shaping today's curious minds into tomorrow's future leaders.
              </motion.p>
            </div>

            {/* Signature Block with Writing SVG Stroke Effect */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { delay: 0.8, duration: 0.6 },
                },
              }}
              className="mt-8 pt-6 border-t border-gold/25 w-full max-w-xs sm:max-w-sm relative"
            >
              {/* Handwriting Display */}
              <div className="relative h-12 flex items-center">
                <span className="font-display italic text-2xl sm:text-3xl text-gold font-medium tracking-wider select-none relative z-10">
                  Dr. Rajesh Sharma
                </span>
              </div>

              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 1.3, duration: 0.6 }}
                className="text-xs uppercase tracking-widest text-navy-deep/60 mt-2 font-semibold"
              >
                Principal, M.Ed, PhD
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
