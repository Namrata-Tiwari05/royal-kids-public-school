import { motion } from "framer-motion";
import {
  Activity,
  Flame,
  Palette,
  Laptop,
  FlaskConical,
  Wind,
  Droplets,
  Utensils,
  Bus,
} from "lucide-react";
import facilityLibrary from "@/assets/images/facility-library.jpg";
import facilityLab from "@/assets/images/facility-lab.jpg";
import facilitySports from "@/assets/images/facility-sports.jpg";
import gallery1 from "@/assets/images/gallery-1.jpg";
import gallery4 from "@/assets/images/gallery-4.jpg";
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

export function FacilitiesPreviewSection() {
  const items = [
    {
      img: facilityLibrary,
      title: "Air-Conditioned Classrooms",
      subtitle: "Climate Controlled • Smart Boards • Digital Education",
      icon: Wind,
    },
    {
      img: facilityWater,
      title: "Purified Water Cooler",
      subtitle: "Multi-stage RO • Clean Cold Water • Smart Dispenser",
      icon: Droplets,
    },
    {
      img: facilityCanteen,
      title: "Hygienic Canteen",
      subtitle: "Nutritious Food • Fresh Snacks • Strict Standards",
      icon: Utensils,
    },
    {
      img: facilityTransport,
      title: "Safe Transport Facilities",
      subtitle: "GPS Tracking • Professional Drivers • CCTV Monitored",
      icon: Bus,
    },
    {
      img: facilityLab,
      title: "STEM & Robotics Lab",
      subtitle: "Robotics Kits • Fun Experiments • Discovery Learning",
      icon: Activity,
    },
    {
      img: gallery4,
      title: "Computer & Coding Lab",
      subtitle: "Coding Basics • Digital Skills • Technology Learning",
      icon: Laptop,
    },
    {
      img: facilityLab,
      title: "Junior Science Lab",
      subtitle: "Fun Experiments • STEM Activities • Discovery Learning",
      icon: FlaskConical,
    },
    {
      img: facilitySports,
      title: "Sports & Athletics Arena",
      subtitle: "Track & Field • Indoor Sports • Fitness Programs",
      icon: Flame,
    },
    {
      img: gallery1,
      title: "Art & Creativity Studio",
      subtitle: "Painting & Drawing • Clay Modeling • Creative Crafts",
      icon: Palette,
    },
  ];

  return (
    <section
      id="facilities"
      className="relative overflow-hidden bg-navy-deep pb-24 pt-0 md:pb-28 lg:pb-32 text-white"
    >
      {/* Background Radial Highlight */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,oklch(0.78_0.14_85/0.12),transparent_50%)] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* Facilities Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -8, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
              className="group relative block overflow-hidden rounded-xl border border-white/5 hover:border-gold/30 hover:shadow-[0_20px_50px_rgba(251,191,36,0.12)] transition-all duration-500 cursor-pointer bg-navy aspect-[16/10]"
            >
              <div className="absolute inset-0 overflow-hidden">
                <SafeImage
                  src={f.img}
                  alt={f.title}
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
                  aspectRatio="aspect-[16/10]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/60 to-transparent transition-opacity duration-500 group-hover:via-navy-deep/70" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-left">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-navy-deep transition-all duration-500 group-hover:scale-110 group-hover:bg-gold/90">
                  <f.icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="font-display text-lg font-medium text-white group-hover:text-gold transition-colors duration-300">
                  {f.title}
                </h3>
                <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-white/65 font-sans leading-relaxed">
                  {f.subtitle}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
