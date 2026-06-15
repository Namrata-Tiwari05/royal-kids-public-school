import { motion } from "framer-motion";
import {
  Sparkles,
  Activity,
  Palette,
  Flame,
  Music,
  Wind,
  Droplets,
  Utensils,
  Bus,
} from "lucide-react";

import facilitySports from "@/assets/images/facility-sports.jpg";
import gallery1 from "@/assets/images/gallery-1.jpg";
import facilityLab from "@/assets/images/facility-lab.jpg";
import gallery3 from "@/assets/images/gallery-3.jpg";
import gallery4 from "@/assets/images/gallery-4.jpg";
import gallery2 from "@/assets/images/gallery-2.jpg";
import facilityLibrary from "@/assets/images/facility-library.jpg";
import facilityCanteen from "@/assets/images/facility-canteen.png";
import facilityTransport from "@/assets/images/facility-transport.png";
import facilityWater from "@/assets/images/facility-water.png";
import { SafeImage } from "@/components/ui/SafeImage";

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
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export function StudentLifeSection() {
  const cards = [
    {
      img: facilityLab,
      title: "STEM Learning",
      desc: "Nurturing innovation and scientific inquiry through hands-on lab experiments and robotics.",
      icon: Activity,
    },
    {
      img: facilitySports,
      title: "Sports & Athletics",
      desc: "Instilling team spirit, resilience, and healthy lifestyle habits through varied track and field sports.",
      icon: Flame,
    },
    {
      img: gallery1,
      title: "Art & Creativity",
      desc: "Exploring personal expression through painting, clay sculpture, craft, and visual media design.",
      icon: Palette,
    },
    {
      img: gallery3,
      title: "Celebrations",
      desc: "Fostering cultural unity and joy through festival celebrations, annual events, and national days.",
      icon: Sparkles,
    },
    {
      img: gallery4,
      title: "Music & Dance",
      desc: "Developing rhythm and performance confidence through classical and modern dance and vocals.",
      icon: Music,
    },
    {
      img: facilityLibrary,
      title: "Air-Conditioned Classrooms",
      desc: "Enjoying year-round learning comfort with central air-conditioning, smart boards, and digital systems.",
      icon: Wind,
    },
    {
      img: facilityWater,
      title: "Purified Water Coolers",
      desc: "Ensuring student health with multi-stage RO purified cold drinking water stations across campus.",
      icon: Droplets,
    },
    {
      img: facilityCanteen,
      title: "Hygienic Canteen",
      desc: "Serving nutritious meals and snacks prepared under strict quality and hygiene guidelines.",
      icon: Utensils,
    },
    {
      img: facilityTransport,
      title: "Safe Transport Facilities",
      desc: "Providing safe door-to-door transit with GPS-tracked, CCTV-enabled modern school buses.",
      icon: Bus,
    },
  ];

  return (
    <section
      id="student-life"
      className="relative bg-ivory py-12 md:py-24 lg:py-28 overflow-hidden"
    >
      {/* Background soft gold glow */}
      <div className="absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.03),transparent_50%)] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="flex flex-col items-start text-left max-w-3xl mb-12"
        >
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            <span className="h-px w-8 bg-gold" />
            Experiential Growth
          </div>
          <h2 className="mt-4 font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl">
            Life at <span className="italic text-navy/70">Royal Kids</span>
          </h2>
          <p className="mt-4 text-sm md:text-base leading-relaxed text-muted-foreground">
            Learning goes beyond the classroom. From robotics to classical dance, our campus is
            alive with sports, arts, and creative expressions designed to nurture every child's
            unique talents.
          </p>
        </motion.div>

        {/* 6-Card Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-55px" }}
          variants={staggerContainer}
          className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        >
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -8, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
              className="group relative block aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-md border border-white/20 bg-card hover:shadow-xl transition-shadow duration-500"
            >
              {/* Card Image Wrapper for zoom effect */}
              <div className="h-full w-full overflow-hidden absolute inset-0">
                <SafeImage
                  src={c.img}
                  alt={c.title}
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.1]"
                  aspectRatio="aspect-[4/3]"
                />
              </div>

              {/* Shading Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/45 to-transparent transition-opacity duration-500 group-hover:via-navy-deep/55" />

              {/* Content Panel (Left-aligned) */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 text-left">
                {/* Floating Icon */}
                <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-gold text-navy-deep transition-all duration-500 group-hover:scale-105 group-hover:shadow-[0_8px_20px_-6px_oklch(0.78_0.14_85/0.45)]">
                  <c.icon className="h-5 w-5" />
                </div>

                {/* Text */}
                <h3 className="font-display text-xl sm:text-2xl font-medium text-white">
                  {c.title}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-white/70 leading-relaxed font-sans max-h-0 opacity-0 overflow-hidden group-hover:max-h-[80px] group-hover:opacity-100 transition-all duration-500 ease-in-out">
                  {c.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
