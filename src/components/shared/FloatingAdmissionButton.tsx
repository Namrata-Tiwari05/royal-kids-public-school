import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { ROUTES } from "@/constants/routes";

export function FloatingAdmissionButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 right-6 z-50 pointer-events-auto"
        >
          <Link
            to={ROUTES.ADMISSIONS}
            className="flex items-center gap-2 rounded-full bg-navy-deep px-5 py-3 border border-gold text-white shadow-xl hover:scale-105 active:scale-95 transition-transform duration-300 group"
            style={{
              boxShadow: "0 0 15px rgba(251, 191, 36, 0.25), 0 4px 20px rgba(0, 0, 0, 0.15)",
            }}
          >
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>
            </div>
            <GraduationCap className="h-4 w-4 text-gold group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-soft font-sans">
              Apply Now
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
