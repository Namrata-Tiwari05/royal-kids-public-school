import { Navbar } from "@/components/layout/Navbar";
import { FacilitiesPreviewSection } from "@/components/home/FacilitiesPreviewSection";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";

export function FacilitiesPage() {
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
              Infrastructure
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Our <span className="italic text-gradient-gold">Facilities</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg">
              Royal Kids boasts a sprawling, modern 12-acre campus designed to support physical
              vitality, scientific inquiry, and collaborative creativity.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Facilities Cards Section */}
      <FacilitiesPreviewSection />

      <Footer />
    </main>
  );
}
