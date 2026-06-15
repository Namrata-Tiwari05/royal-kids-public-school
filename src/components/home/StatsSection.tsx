import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Users, UserCheck, Calendar, Award } from "lucide-react";

// Count Up Animation Component
function CountUpNumber({ value, duration = 1.8 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = value;
    const totalMiliseconds = duration * 1000;
    const stepTime = Math.max(Math.floor(totalMiliseconds / end), 20);

    const timer = setInterval(() => {
      start += 1;
      const progress = start * stepTime;
      const currentCount = Math.floor((progress / totalMiliseconds) * end);
      if (currentCount >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(currentCount);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, value, duration]);

  return <span ref={ref}>{count}</span>;
}

export function StatsSection() {
  const stats = [
    {
      icon: Users,
      value: 500,
      suffix: "+",
      label: "Happy Students",
    },
    {
      icon: UserCheck,
      value: 40,
      suffix: "+",
      label: "Faculty Members",
    },
    {
      icon: Calendar,
      value: 20,
      suffix: "+",
      label: "Activities & Events",
    },
    {
      icon: Award,
      value: 15,
      suffix: "+",
      label: "Years of Excellence",
    },
  ];

  return (
    <section
      id="statistics-banner"
      className="relative overflow-hidden bg-navy-deep py-12 md:py-16 text-white border-t border-b border-white/5"
    >
      {/* Background soft highlights */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_right_bottom,rgba(251,191,36,0.06),transparent_40%)] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center group"
            >
              {/* Icon */}
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 text-gold group-hover:bg-gold group-hover:text-navy-deep group-hover:scale-105 transition-all duration-500">
                <s.icon className="h-5 w-5" />
              </div>

              {/* Counter Value */}
              <div className="mt-4 font-display text-4xl sm:text-5xl font-bold text-gold tracking-tight">
                <CountUpNumber value={s.value} />
                {s.suffix}
              </div>

              {/* Label */}
              <div className="mt-2 text-xs uppercase tracking-[0.2em] text-white/60 group-hover:text-white transition-colors duration-300 font-semibold">
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
