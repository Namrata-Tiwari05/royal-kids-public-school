import { useState, useMemo } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { GraduationCap, Trophy, BookOpen, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroNew from "@/assets/images/hero_new.png";
import { SafeImage } from "../ui/SafeImage";
import { ROUTES } from "@/constants/routes";

export function HeroSection() {
  const { scrollY } = useScroll();

  // Parallax transitions on scroll
  const yParallax = useTransform(scrollY, [0, 600], [0, 80]);

  // Magnetic button coordinates & state
  const [btnCoords, setBtnCoords] = useState({ x: 0, y: 0 });
  const [isHoveredBtn, setIsHoveredBtn] = useState(false);

  const handleBtnMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.3; // magnetic pull strength
    const y = (clientY - (top + height / 2)) * 0.3;
    setBtnCoords({ x, y });
  };

  const handleBtnMouseLeave = () => {
    setIsHoveredBtn(false);
    setBtnCoords({ x: 0, y: 0 });
  };

  // Generate stable particle configuration to prevent jumping on re-renders
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.random() * 4 + 2, // 2px to 6px
      x: Math.random() * 100, // percentage x-coordinate
      y: Math.random() * 100, // percentage y-coordinate
      xOffset: Math.random() * 40 - 20, // lateral drift
      duration: Math.random() * 8 + 12, // slower cinematic motion (12s to 20s)
      delay: Math.random() * -10, // pre-animated offset
      blur: Math.random() > 0.5 ? "blur-[1.5px]" : "blur-[0.5px]",
      opacity: Math.random() * 0.12 + 0.08, // subtle opacities
    }));
  }, []);

  const stats = [
    {
      icon: Trophy,
      value: "15+ Years",
      label: "Educational Excellence",
    },
    {
      icon: GraduationCap,
      value: "Experienced Faculty",
      label: "Dedicated Mentors",
    },
    {
      icon: BookOpen,
      value: "Holistic Learning",
      label: "Academics + Activities",
    },
    {
      icon: Users,
      value: "500+",
      label: "Happy Families",
    },
  ];

  // Animation variants
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const badgeVariants = {
    hidden: { opacity: 0, y: -12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay: i * 0.1 + 0.3,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  const wordVariantsLine2 = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 1.0,
        delay: i * 0.15 + 0.8,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    }),
  };

  const ornamentVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.7,
        delay: 1.3,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const descriptionVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay: 1.5,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const buttonContainerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay: 1.7,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const cardsContainerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 1.9,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const line1Words = ["Inspiring", "Young", "Minds,"];
  const line2Words = ["Building", "Bright", "Futures."];

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full bg-ivory flex flex-col justify-between overflow-hidden"
    >
      {/* Desktop Background Image (Left Side) */}
      <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-[45vw] overflow-hidden z-0 pointer-events-none">
        <motion.div
          initial={{ scale: 1.06, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] as const }}
          className="h-full w-full relative"
          style={{ y: yParallax }}
        >
          <SafeImage
            src={heroNew}
            className="h-full w-full object-cover object-center"
            alt="Students Learning"
            loading="eager"
            aspectRatio="h-full w-full"
          />
          {/* Subtle gradient to blend image with right cream background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-ivory" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.1),transparent_40%)]" />
        </motion.div>
      </div>

      {/* Decorative patterns on the Right Side (Cream Background) */}
      <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[55vw] overflow-hidden pointer-events-none z-0">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute right-10 bottom-24 h-72 w-72 rounded-full bg-gold/5 blur-3xl" />

        {/* Dotted pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.12] bg-[radial-gradient(#d6af54_1.2px,transparent_1.2px)] [background-size:24px_24px] mix-blend-multiply"
          style={{
            maskImage: "radial-gradient(ellipse_at_center,black,transparent_75%)",
            WebkitMaskImage: "radial-gradient(ellipse_at_center,black,transparent_75%)",
          }}
        />

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className={`absolute rounded-full bg-gold/20 ${p.blur}`}
              style={{
                width: p.size,
                height: p.size,
                left: `${p.x}%`,
                top: `${p.y}%`,
                opacity: p.opacity,
              }}
              animate={{
                y: [0, -80, 0],
                x: [0, p.xOffset, 0],
                opacity: [p.opacity * 0.5, p.opacity * 2.5, p.opacity * 0.5],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content Container */}
      <motion.div className="relative z-20 mx-auto flex w-full max-w-7xl flex-grow flex-col justify-between px-6 lg:px-10 pt-24 lg:pt-28 pb-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-grow"
        >
          {/* Mobile Image Container */}
          <div className="block lg:hidden w-full h-[250px] sm:h-[350px] rounded-2xl overflow-hidden shadow-md relative mt-4">
            <img
              src={heroNew}
              className="w-full h-full object-cover object-center"
              alt="Students Learning"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ivory via-transparent to-transparent" />
          </div>

          {/* Right Column Content */}
          <div className="lg:col-span-7 lg:col-start-6 flex flex-col justify-center text-left">
            {/* Welcome Badge */}
            <motion.div
              variants={badgeVariants}
              className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold"
            >
              <span className="text-base leading-none">👑</span>
              <span>Welcome to Royal Kids Public School</span>
              <span className="h-[1.5px] w-12 bg-gold/40" />
            </motion.div>

            {/* Heading */}
            <h1 className="mt-4 lg:mt-6 font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.15] text-navy-deep tracking-tight">
              <span className="block overflow-hidden py-1">
                {line1Words.map((word, idx) => (
                  <motion.span
                    key={idx}
                    custom={idx}
                    variants={wordVariants}
                    className="inline-block mr-[0.25em]"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
              <span className="block overflow-hidden py-1">
                {line2Words.map((word, idx) => {
                  const isHighlight = idx === 1 || idx === 2; // "Bright" & "Futures."
                  return (
                    <motion.span
                      key={idx}
                      custom={idx}
                      variants={wordVariantsLine2}
                      className={`inline-block mr-[0.25em] ${
                        isHighlight
                          ? "text-shimmer-gold font-bold italic font-display"
                          : "text-navy-deep font-semibold"
                      }`}
                    >
                      {word}
                    </motion.span>
                  );
                })}
              </span>
            </h1>

            {/* Subheading below the main heading */}
            <motion.p
              variants={descriptionVariants}
              className="mt-3 font-semibold text-gold-soft text-base md:text-lg tracking-wide"
            >
              From 1st to 8th – We shape today for a better tomorrow.
            </motion.p>

            {/* Custom calligraphic flourish divider */}
            <motion.div
              variants={ornamentVariants}
              className="my-3.5 flex items-center gap-4 text-gold/50"
            >
              <span className="h-[1px] w-6 bg-gold/30" />
              <svg
                className="h-3 w-8 text-gold/70"
                viewBox="0 0 32 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="M2,6 C8,2 12,10 16,6 C20,2 24,10 30,6" />
                <circle cx="16" cy="6" r="1.5" fill="currentColor" />
              </svg>
              <span className="h-[1px] w-6 bg-gold/30" />
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              variants={buttonContainerVariants}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              {/* Magnetic Apply Now Button */}
              <motion.div
                onMouseMove={handleBtnMouseMove}
                onMouseEnter={() => setIsHoveredBtn(true)}
                onMouseLeave={handleBtnMouseLeave}
                animate={{ x: btnCoords.x, y: btnCoords.y }}
                transition={
                  isHoveredBtn
                    ? { type: "tween", ease: "linear", duration: 0.1 }
                    : { type: "spring", stiffness: 300, damping: 15 }
                }
                whileTap={{ scale: 0.98 }}
                className="relative cursor-pointer w-full sm:w-auto flex justify-start z-10"
              >
                <Link
                  to={ROUTES.ADMISSIONS}
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-navy-deep px-8 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_4px_20px_rgba(28,25,56,0.25)] hover:bg-navy hover:shadow-[0_8px_30px_rgba(28,25,56,0.4)] transition-all duration-300 w-full sm:w-auto justify-center"
                >
                  Apply for Admission
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.div>

              {/* Secondary Explore Button */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="w-full sm:w-auto z-10"
              >
                <Link
                  to={ROUTES.ABOUT}
                  className="group inline-flex items-center gap-3 rounded-full border border-navy-deep/20 bg-white/40 px-8 py-4 text-sm font-semibold uppercase tracking-wider text-navy-deep hover:bg-navy-deep/5 transition-all duration-300 backdrop-blur-sm w-full sm:w-auto justify-center"
                >
                  Explore Our School
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-navy-deep text-white group-hover:scale-110 transition-transform duration-300">
                    <svg className="h-2 w-2 fill-current ml-0.5" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Cards Section */}
        <motion.div
          variants={cardsContainerVariants}
          initial="hidden"
          animate="visible"
          className="w-full mt-8 lg:mt-10 mb-4 z-20 relative"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                whileHover={{ y: -5, transition: { duration: 0.3 } }}
                className="group flex items-center gap-4 rounded-2xl border border-white/60 bg-white/70 p-4 sm:p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] backdrop-blur-md transition-all duration-300"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold group-hover:bg-gold group-hover:text-navy-deep transition-all duration-300">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="text-left leading-tight">
                  <div className="font-display text-lg font-bold text-navy-deep">{s.value}</div>
                  <div className="text-xs text-navy-deep/65 mt-0.5">{s.label}</div>
                  <div className="w-8 h-[2px] bg-gold/60 mt-2 transition-all duration-300 group-hover:w-12" />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Scroll Down Indicator */}
        <div className="flex justify-center w-full z-20 relative pt-2">
          <div className="flex items-center gap-2 text-navy-deep/60 text-xs font-semibold tracking-wider">
            <div className="w-5 h-8 rounded-full border border-navy-deep/30 flex justify-center p-1 bg-white/5">
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-1 h-2 rounded-full bg-gold"
              />
            </div>
            <span>Scroll Down</span>
            <span className="text-[10px]">▼</span>
          </div>
        </div>
      </motion.div>

      {/* Bottom Wavy Divider matching mockup curve */}
      <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-10 pointer-events-none">
        <svg
          className="w-full h-16 min-h-[40px] md:h-24 fill-ivory stroke-gold/25 stroke-[1.5px]"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M0,60 C240,120 480,120 720,60 C960,0 1200,0 1440,60 L1440,120 L0,120 Z" />
        </svg>
      </div>
    </section>
  );
}
