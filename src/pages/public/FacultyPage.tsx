import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { GraduationCap, Briefcase, Loader2 } from "lucide-react";
import { facultyService } from "@/services/facultyService";
import { SafeImage } from "@/components/ui/SafeImage";

export function FacultyPage() {
  const [faculty, setFaculty] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFaculty() {
      try {
        const data = await facultyService.getFaculty(false);
        setFaculty(data);
      } catch (error) {
        console.error("Failed to load faculty details", error);
      } finally {
        setLoading(false);
      }
    }
    loadFaculty();
  }, []);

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
              Our Educators
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Meet Our <span className="italic text-gradient-gold">Faculty</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg font-sans">
              Our teachers represent leading minds with a passion for inspiration, holding
              credentials from elite global institutions and possessing a deep dedication to student growth.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid of Faculty Cards */}
      <section className="py-20 bg-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {loading ? (
            <div className="flex h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gold" />
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 justify-items-center">
              {faculty.map((member) => (
                <motion.div
                  key={member.id}
                  whileHover={{ scale: 1.04, boxShadow: "var(--shadow-luxury)" }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="w-[260px] h-[370px] rounded-2xl cursor-pointer overflow-hidden border border-gold/20 bg-card/90 shadow-md flex flex-col justify-end p-5 relative group"
                >
                  <div className="absolute inset-0 w-full h-full">
                    <SafeImage
                      src={member.thumbnailUrl || member.imageUrl || member.image || member.img || ""}
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      aspectRatio="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/30 to-transparent" />
                  </div>

                  <div className="relative z-10 text-center w-full">
                    <h3 className="font-display text-lg font-semibold text-white tracking-wide leading-tight drop-shadow-md">
                      {member.name}
                    </h3>
                    <p className="text-gold/90 text-[10px] uppercase tracking-widest mt-1.5 font-semibold">
                      {member.designation}
                    </p>
                    <div className="flex flex-col gap-1 mt-3 text-[10px] text-white/70">
                      <span className="flex items-center justify-center gap-1">
                        <GraduationCap className="h-3.5 w-3.5 text-gold" />
                        {member.qualification}
                      </span>
                      <span className="flex items-center justify-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-gold" />
                        {member.experience}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
