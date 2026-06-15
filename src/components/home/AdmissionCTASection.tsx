import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

export function AdmissionCTASection() {
  return (
    <section id="admissions" className="relative overflow-hidden py-12 md:py-24 lg:py-28">
      <div className="absolute inset-0 bg-gradient-to-br from-navy-deep via-navy to-navy-deep" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,oklch(0.78_0.14_85/0.18),transparent_60%)]" />

      <div className="relative mx-auto max-w-6xl px-6 text-center lg:px-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
        >
          {/* Badge */}
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-gold-soft backdrop-blur"
          >
            <Sparkles className="h-3 w-3" />
            Admissions 2026–27 · Now Open
          </motion.div>

          {/* Heading */}
          <motion.h2
            variants={fadeUp}
            className="mt-6 font-display text-3xl font-medium text-white sm:text-4xl md:text-5xl lg:text-6xl"
          >
            Your child's <span className="italic text-gradient-gold">future</span>
            <br /> begins with a single step.
          </motion.h2>

          {/* Subheading Description */}
          <motion.p
            variants={fadeUp}
            className="mx-auto mt-4 max-w-2xl text-sm md:text-base leading-relaxed text-white/70"
          >
            Limited seats across Pre-Nursery through Grade 8. Follow our simple, parent-friendly
            admission process to secure a bright future.
          </motion.p>

          {/* 3-Step Timeline Grid */}
          <motion.div
            variants={staggerContainer}
            className="mt-12 mb-12 grid gap-6 md:grid-cols-3 max-w-5xl mx-auto"
          >
            {[
              {
                step: "01",
                title: "Online Inquiry / Campus Visit",
                desc: "Fill our simple online form or walk in to experience our vibrant campus and classrooms.",
              },
              {
                step: "02",
                title: "Registration & Interaction",
                desc: "Complete registration followed by a warm, friendly discussion session with our teachers.",
              },
              {
                step: "03",
                title: "Offer & Enrollment",
                desc: "Receive your admission offer letter, submit required documents, and secure your child's seat.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                variants={fadeUp}
                custom={i}
                className="relative flex flex-col items-center md:items-start text-center md:text-left p-6 md:p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm group hover:bg-white/10 hover:border-gold/30 transition-all duration-300"
              >
                {/* Step Badge */}
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/20 border border-gold/40 text-gold text-sm font-bold font-display group-hover:bg-gold group-hover:text-navy-deep transition-all duration-300">
                  {item.step}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-white/60 leading-relaxed font-sans">
                  {item.desc}
                </p>

                {/* Connector Arrow/Line (Desktop only) */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-[52px] -right-4 w-8 h-px bg-white/10 z-20 pointer-events-none" />
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Call-to-actions */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              to="/admissions"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-9 py-4 text-sm font-semibold uppercase tracking-wider text-navy-deep btn-glow active:scale-[0.97] hover:shadow-[0_25px_70px_-15px_oklch(0.78_0.14_85/0.6)] font-sans"
            >
              Begin Application
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/admissions"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-9 py-4 text-sm font-medium text-white backdrop-blur transition-all duration-500 hover:bg-white/10 hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.3)] active:scale-[0.97] font-sans"
            >
              Download Prospectus
            </Link>
          </motion.div>

          {/* Bottom stats details */}
          <motion.div
            variants={staggerContainer}
            className="mx-auto mt-12 md:mt-16 grid max-w-3xl grid-cols-3 gap-8 border-t border-white/10 pt-8 text-left sm:text-center"
          >
            {[
              { k: "Pre-Nursery – KG", v: "Foundation Years" },
              { k: "Grades 1 – 5", v: "Primary School" },
              { k: "Grades 6 – 8", v: "Middle School" },
            ].map((p, i) => (
              <motion.div
                key={p.k}
                variants={fadeUp}
                custom={i}
                className="group transition-transform duration-500 hover:scale-[1.03]"
              >
                <div className="text-xs uppercase tracking-[0.2em] text-gold transition-colors duration-300 group-hover:text-gold-soft font-semibold">
                  {p.v}
                </div>
                <div className="mt-2 font-display text-base sm:text-lg text-white">{p.k}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
