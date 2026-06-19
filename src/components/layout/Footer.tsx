import { GraduationCap, Instagram, Facebook, Youtube, MapPin, Phone, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

export function Footer() {
  const { currentUser } = useAuth();
  const exploreLinks = [
    { name: "Home", path: ROUTES.HOME },
    { name: "About Us", path: ROUTES.ABOUT },
    { name: "Academics", path: ROUTES.ACADEMICS },
    { name: "Facilities", path: ROUTES.FACILITIES },
    { name: "Gallery", path: ROUTES.GALLERY },
    { name: "Faculty", path: ROUTES.FACULTY },
    { name: "News", path: ROUTES.NEWS },
    { name: "Admissions", path: ROUTES.ADMISSIONS },
    { name: "Contact", path: ROUTES.CONTACT },
  ];

  return (
    <footer
      id="contact"
      className="bg-navy-deep pt-12 md:pt-20 pb-10 text-white/80 border-t border-white/5"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-4 text-left">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-white/5 text-gold transition-all duration-500 hover:border-gold hover:bg-gold/10 hover:scale-105">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-xl text-white">Royal Kids</div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">
                  Public School
                </div>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60">
              An institution where heritage and innovation meet — shaping the next generation of
              thinkers, makers, and leaders since 1992.
            </p>
            <div className="mt-6 flex gap-3">
              {[Instagram, Facebook, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition-all duration-500 hover:border-gold hover:text-gold hover:scale-110 hover:shadow-[0_8px_24px_-6px_oklch(0.78_0.14_85/0.35)]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              Explore
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {exploreLinks.map((l) => (
                <li key={l.name}>
                  <Link
                    to={l.path}
                    className="relative inline-block text-white/65 transition-colors duration-300 hover:text-white after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all after:duration-500 hover:after:w-full"
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              Contact
            </div>
            <ul className="mt-5 space-y-4 text-sm text-white/65">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> 12 Heritage Avenue,
                <br />
                Greenfield Hills, 110 045
              </li>
              <li className="flex gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold" /> +91 98765 43210
              </li>
              <li className="flex gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold" /> admissions@royalkids.edu
              </li>
            </ul>
            <div className="mt-6 pt-4 border-t border-white/5 text-xs text-white/60">
              <div className="font-semibold uppercase tracking-wider text-gold">Working Hours</div>
              <p className="mt-1.5 font-sans">Mon – Sat: 8:00 AM – 2:00 PM</p>
            </div>
          </div>
        </div>

        <div className="gold-divider mt-16" />
        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-white/45 sm:flex-row">
          <div className="text-center sm:text-left leading-relaxed">
            <div>© 2026 Royal Kids Public School. All Rights Reserved.</div>
            <div className="mt-1 text-white/35">
              Designed & Developed by{" "}
              <a
                href="https://www.codewebx.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/45 hover:text-gold transition-colors duration-300 font-medium"
              >
                CodeWebX
              </a>
            </div>
          </div>
          <div className="flex gap-6 items-center flex-wrap justify-center sm:justify-end">
            <a href="#" className="transition-colors duration-300 hover:text-white">
              Privacy
            </a>
            <a href="#" className="transition-colors duration-300 hover:text-white">
              Terms
            </a>
            <a href="#" className="transition-colors duration-300 hover:text-white">
              Anti-Ragging Policy
            </a>
            <span className="text-white/20 hidden sm:inline">|</span>
            {currentUser && currentUser.role === "user" ? (
              <span
                className="text-white/30 cursor-not-allowed font-semibold opacity-50 select-none"
                title="Please log out of your parent/student account first to login as admin"
              >
                Admin Login
              </span>
            ) : (
              <Link
                to={ROUTES.ADMIN.LOGIN}
                className="text-gold hover:text-gold-soft hover:underline font-semibold transition-colors duration-300"
              >
                Admin Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
