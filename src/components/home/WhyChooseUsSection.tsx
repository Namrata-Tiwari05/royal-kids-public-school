import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Users, BookOpen, Trophy, Palette, GraduationCap } from "lucide-react";

export function WhyChooseUsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  const features = [
    {
      icon: Sparkles,
      title: "Learning Beyond Books",
      desc: "A balanced blend of academic excellence, interactive arts, and moral values that shapes well-rounded individuals.",
      keyword: "HOLISTIC",
      quote: "Nurturing the whole child: intellect, character, and spirit.",
      color: "from-gold/25 via-gold/5 to-transparent",
      borderColor: "border-gold/30",
      textColor: "text-gold",
    },
    {
      icon: Users,
      title: "Caring Educators",
      desc: "Passionate teachers who understand your child's unique learning pace and nurture their strengths.",
      keyword: "MENTORS",
      quote: "Guiding with empathy, teaching with passion.",
      color: "from-blue-500/25 via-blue-500/5 to-transparent",
      borderColor: "border-blue-500/30",
      textColor: "text-blue-400",
    },
    {
      icon: BookOpen,
      title: "Practical STEM Learning",
      desc: "Encouraging curiosity and logical thinking through hands-on science experiments, basic coding, and labs.",
      keyword: "INNOVATE",
      quote: "Igniting curiosity through direct experimentation and logical coding.",
      color: "from-emerald-500/25 via-emerald-500/5 to-transparent",
      borderColor: "border-emerald-500/30",
      textColor: "text-emerald-400",
    },
    {
      icon: Trophy,
      title: "Consistent Success",
      desc: "A proud legacy of top school board exam results, active sports participation, and successful alumni.",
      keyword: "EXCELLENCE",
      quote: "Building a proud legacy of achievement, leadership, and character.",
      color: "from-amber-500/25 via-amber-500/5 to-transparent",
      borderColor: "border-amber-500/30",
      textColor: "text-amber-400",
    },
    {
      icon: Palette,
      title: "Creative Expression",
      desc: "Inspiring self-expression through dedicated painting, music, crafts, and theatre activities for all ages.",
      keyword: "CREATIVE",
      quote: "Unlocking imagination and self-discovery through visual and performance arts.",
      color: "from-rose-500/25 via-rose-500/5 to-transparent",
      borderColor: "border-rose-500/30",
      textColor: "text-rose-400",
    },
    {
      icon: GraduationCap,
      title: "Strong Foundation for the Future",
      desc: "Guiding students step-by-step from early schooling to top higher secondary choices and career paths.",
      keyword: "DESTINY",
      quote: "Forming the pioneers and leaders of tomorrow, starting today.",
      color: "from-navy/25 via-navy/5 to-transparent",
      borderColor: "border-navy/30",
      textColor: "text-navy/90",
    },
  ];

  const activeFeature = features[activeIdx];
  const ActiveIcon = activeFeature.icon;

  return (
    <section id="about" className="relative bg-ivory py-10 md:py-12 overflow-hidden">
      {/* Background soft grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Radial soft background orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10 relative z-10">
        {/* Section Header (Compact) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 0.99, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center mb-6"
        >
          <div className="inline-flex items-center gap-3 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-gold justify-center">
            <span className="h-px w-6 bg-gold" />
            Why Royal Kids
            <span className="h-px w-6 bg-gold" />
          </div>
          <h2 className="mt-3 font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl leading-tight">
            An education designed <span className="italic text-navy/70">to last a lifetime.</span>
          </h2>
        </motion.div>

        {/* Tab Navigation Menu (Compact) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-wrap justify-center gap-2 md:gap-2.5 max-w-5xl mx-auto mb-6"
        >
          {features.map((f, i) => {
            const isActive = i === activeIdx;
            const Icon = f.icon;
            return (
              <button
                key={f.title}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer border ${
                  isActive
                    ? "bg-navy-deep text-white border-gold shadow-md scale-105"
                    : "bg-white text-navy-deep/75 border-navy-deep/5 hover:border-navy-deep/20 hover:bg-white/90"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-gold" : "text-navy-deep/60"}`} />
                <span>
                  {f.title.split(" ")[0]} {f.title.split(" ")[1] || ""}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* Centered Premium Interactive Display Card (Compact) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto rounded-3xl border border-navy-deep/10 bg-white overflow-hidden shadow-2xl relative grid grid-cols-1 md:grid-cols-12 min-h-[300px]"
          style={{
            boxShadow: "0 25px 60px -15px rgba(28,25,56,0.06)",
          }}
        >
          {/* Left Column: Holo-Showcase Word Reveal (Compact) */}
          <div className="md:col-span-5 relative overflow-hidden flex flex-col justify-between p-6 sm:p-7 border-b md:border-b-0 md:border-r border-navy-deep/5">
            {/* Color Gradient Backdrop */}
            <motion.div
              key={`bg-${activeIdx}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className={`absolute inset-0 bg-gradient-to-br ${activeFeature.color} z-0 pointer-events-none`}
            />

            {/* Rotating Background SVG Geometry */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden opacity-30 z-0">
              <motion.svg
                width="130%"
                height="130%"
                viewBox="0 0 100 100"
                animate={{ rotate: 360 }}
                transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                className="text-navy-deep/5"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  strokeDasharray="6 6"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.4"
                />
                <polygon
                  points="50,10 90,50 50,90 10,50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.3"
                />
                <polygon
                  points="50,20 80,50 50,80 20,50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.1"
                />
              </motion.svg>
            </div>

            {/* Info Badge */}
            <div className="relative z-10 flex justify-between items-center w-full">
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-navy-deep/40">
                Guiding Value
              </span>
              <span className="text-[9px] font-bold tracking-wider text-gold-soft border border-gold/25 rounded-full px-2.5 py-0.5 bg-gold/5">
                0{activeIdx + 1} / 06
              </span>
            </div>

            {/* Keyword Reveal */}
            <div className="relative z-10 my-auto py-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`keyword-${activeIdx}`}
                  initial={{ opacity: 0, y: 15, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -15, filter: "blur(6px)" }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-start text-left"
                >
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-wider uppercase text-shimmer-gold">
                    {activeFeature.keyword}
                  </span>
                  <p className="mt-3 text-xs sm:text-sm italic text-navy-deep/80 leading-relaxed font-serif">
                    "{activeFeature.quote}"
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Indicator Dots */}
            <div className="relative z-10 flex gap-1 justify-start">
              {features.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    i === activeIdx ? "w-5 bg-gold" : "w-1 bg-navy-deep/15"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Centered Details & Description (Compact) */}
          <div className="md:col-span-7 flex flex-col justify-center p-6 sm:p-7 text-left bg-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={`desc-${activeIdx}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-start"
              >
                {/* Large Glowing Icon */}
                <div
                  className={`mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border ${activeFeature.borderColor} bg-gold/5 text-gold shadow-[0_8px_24px_-6px_oklch(0.78_0.14_85/0.15)]`}
                >
                  <ActiveIcon className="h-5 w-5" />
                </div>

                {/* Title */}
                <h3 className="font-display text-xl sm:text-2xl font-medium text-navy-deep">
                  {activeFeature.title}
                </h3>

                {/* Description */}
                <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-muted-foreground font-sans">
                  {activeFeature.desc}
                </p>

                {/* Floating micro-decor line */}
                <div className="mt-5 w-10 h-0.5 bg-gold/40 rounded" />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
