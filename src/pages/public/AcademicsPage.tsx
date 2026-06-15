import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { BookOpen, Award, CheckCircle, BrainCircuit } from "lucide-react";
import academicsHero from "@/assets/images/academics-hero.jpg";
import { SafeImage } from "@/components/ui/SafeImage";

export function AcademicsPage() {
  const levels = [
    {
      title: "Foundation Years",
      grades: "Pre-Nursery – KG",
      desc: "Focuses on play-based learning, cognitive development, motor skills, and social interaction in a nurturing environment.",
      points: [
        "Sensory-based learning",
        "Phonics and language foundation",
        "Basic numbers & counting",
        "Arts and social habits",
      ],
    },
    {
      title: "Exploration Years",
      grades: "Grades 1 – 5",
      desc: "Focuses on conceptual understanding, foundational literacy & numeracy, and active creative and analytical thinking.",
      points: [
        "Language fluency & expression",
        "Conceptual math foundations",
        "Environmental studies (EVS)",
        "Early computer skills & crafts",
      ],
    },
    {
      title: "Discovery Years",
      grades: "Grades 6 – 8",
      desc: "Develops critical thinking, independent inquiry, computer coding labs, and project-based STEAM activities.",
      points: [
        "STEAM-integrated curriculum",
        "Science & computer coding labs",
        "Second language options",
        "Leadership & cooperative projects",
      ],
    },
  ];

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
              Academic Excellence
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Our <span className="italic text-gradient-gold">Curriculum</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg">
              We offer a globally-inspired, comprehensive curriculum designed to kindle intellectual
              curiosity, develop problem-solving skills, and encourage deep academic inquiry.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Curriculum Levels */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-3">
            {levels.map((lvl, index) => (
              <motion.div
                key={lvl.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.015 }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-white p-8 text-left transition-all duration-500 hover:border-gold/30 hover:shadow-[0_20px_50px_rgba(251,191,36,0.08)] cursor-pointer"
              >
                {/* Golden top accent bar on hover */}
                <div className="absolute top-0 left-0 h-[4px] bg-gradient-to-r from-gold-soft to-gold w-0 group-hover:w-full transition-all duration-500" />

                <div className="flex justify-between items-start">
                  <div className="text-xs uppercase tracking-[0.15em] text-gold font-semibold">
                    {lvl.grades}
                  </div>
                  <BookOpen className="h-5 w-5 text-navy-deep/40 group-hover:text-gold group-hover:scale-110 group-hover:rotate-6 transition-all duration-300" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-navy-deep group-hover:text-gold transition-colors duration-300">
                  {lvl.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{lvl.desc}</p>
                <ul className="mt-6 space-y-3">
                  {lvl.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex gap-2.5 items-start text-xs text-navy-deep/80 font-medium"
                    >
                      <CheckCircle className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STEAM and Pedagogy Highlights */}
      <section className="bg-navy-deep py-24 text-white text-left relative overflow-hidden border-t border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,oklch(0.78_0.14_85/0.08),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                <span className="h-px w-10 bg-gold" />
                Modern Pedagogy
              </div>
              <h2 className="mt-6 font-display text-3xl font-medium sm:text-4xl md:text-5xl">
                STEAM-centered <span className="italic text-gradient-gold">Learning</span>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-white/70">
                Science, Technology, Engineering, Arts, and Mathematics (STEAM) are embedded into
                our classrooms from the foundation years. Rather than learning subjects in
                isolation, students engage in hands-on, interdisciplinary projects.
              </p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
                    <BrainCircuit className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Robotics Lab</h4>
                    <p className="mt-1 text-xs text-white/60">
                      Programming, electronics, and design thinking.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Talent Excellence</h4>
                    <p className="mt-1 text-xs text-white/60">
                      Outstanding performance in math olympiads and regional events.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl aspect-[4/3] border border-white/10 shadow-2xl">
              <SafeImage
                src={academicsHero}
                alt="Classroom education"
                className="h-full w-full object-cover"
                aspectRatio="aspect-[4/3]"
              />
              <div className="absolute inset-0 bg-navy-deep/20" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
