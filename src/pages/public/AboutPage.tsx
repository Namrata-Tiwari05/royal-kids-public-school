import { Navbar } from "@/components/layout/Navbar";
import { WhyChooseUsSection } from "@/components/home/WhyChooseUsSection";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Compass,
  Eye,
  Building2,
  Users,
  Handshake,
  Award,
  FileText,
  Download,
} from "lucide-react";

export function AboutPage() {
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
              Our Legacy
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              About <span className="italic text-gradient-gold">Royal Kids</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg">
              Established in 1992, Royal Kids Public School is committed to academic brilliance,
              holistic development, and character building. We nurture children into global citizens
              grounded in values.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Narrative Section (Mission, Vision, Values) */}
      <section className="py-20 bg-white border-y border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 md:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-ivory/50 p-8 rounded-2xl border border-border text-left"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold mb-6">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-navy-deep">Our Mission</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                To provide an environment that fosters curiosity, critical thinking, academic
                excellence, and social responsibility in every student.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-ivory/50 p-8 rounded-2xl border border-border text-left"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold mb-6">
                <Eye className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-navy-deep">Our Vision</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                To be a leading educational community that shapes compassionate, innovative, and
                resilient leaders prepared for future challenges.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-ivory/50 p-8 rounded-2xl border border-border text-left"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-navy-deep">Core Values</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Integrity, Respect, Excellence, Empathy, and Collaboration form the foundation of
                our daily school life and community interactions.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Cards Component */}
      <WhyChooseUsSection />

      {/* Governing Board & Investors Section */}
      <section className="py-20 bg-ivory border-y border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 text-left">
          <div className="max-w-3xl mb-12">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <span className="h-px w-8 bg-gold" />
              Governance & Support
            </div>
            <h2 className="mt-4 font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl">
              Our <span className="italic text-navy/70">Founders & Patrons</span>
            </h2>
            <p className="mt-4 text-sm md:text-base leading-relaxed text-muted-foreground">
              Royal Kids is backed by the Royal Educational & Charitable Trust, along with visionary
              investors and philanthropic partners who believe in shaping the future of education.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Royal Educational Trust",
                role: "Parent Governing Body",
                desc: "A non-profit trust dedicated to establishing world-class educational institutions across the country.",
                icon: Building2,
              },
              {
                title: "Dr. Rajesh Sharma",
                role: "Founder Trustee",
                desc: "An eminent educationist with over 25 years of experience in leading primary and secondary schools.",
                icon: Users,
              },
              {
                title: "Mrs. Ananya Patel",
                role: "Principal Investor & Patron",
                desc: "A visionary philanthropist who spearheaded the capital funding for our 12-acre campus and labs.",
                icon: Handshake,
              },
              {
                title: "Vanguard Tech Corp",
                role: "CSR Partner / Tech Sponsor",
                desc: "Supported the complete integration of our smart classroom boards and modern coding laboratory.",
                icon: Award,
              },
            ].map((member, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-deep/5 text-navy-deep mb-5">
                    <member.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-deep">{member.title}</h3>
                  <p className="text-xs text-gold font-semibold uppercase tracking-wider mt-1">
                    {member.role}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {member.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mandatory Disclosures & Official Info Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 text-left">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            {/* Left Column: Official School Stats */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                  <span className="h-px w-8 bg-gold" />
                  Official Accreditation
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-navy-deep sm:text-3xl">
                  Accreditation & <span className="italic text-navy/70">Campus Stats</span>
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  {
                    label: "Board Affiliation",
                    value: "CBSE (Central Board of Secondary Education)",
                  },
                  { label: "Affiliation Number", value: "213084" },
                  { label: "School Code", value: "60384" },
                  { label: "Student-Teacher Ratio", value: "20:1" },
                  { label: "Total Land Area", value: "12.5 Acres" },
                  { label: "Languages Offered", value: "English, Hindi, Sanskrit" },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between border-b border-border/80 pb-2 text-sm"
                  >
                    <span className="text-muted-foreground font-medium">{stat.label}</span>
                    <span className="text-navy-deep font-bold text-right">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Public Disclosure Downloads */}
            <div className="lg:col-span-7 bg-ivory/30 border border-border rounded-2xl p-6 md:p-8">
              <h4 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-gold" />
                Mandatory Public Disclosures
              </h4>
              <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
                Under CBSE and state education bylaws, we maintain full public compliance. Click to
                view or download the certified safety and regulatory documents below.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { name: "Building Safety Certificate", file: "building_safety.pdf" },
                  { name: "Fire Safety Certificate", file: "fire_safety.pdf" },
                  { name: "Sanitation & Water Health Cert", file: "water_sanitation.pdf" },
                  { name: "School Managing Committee (SMC)", file: "smc_list.pdf" },
                  { name: "Academic Calendar 2026-27", file: "academic_calendar.pdf" },
                  { name: "Mandatory Public Disclosures Link", file: "cbse_disclosure.pdf" },
                ].map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 bg-white border border-border rounded-xl shadow-xs group hover:border-gold/30 hover:shadow-sm transition-all duration-300"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-gold/10 text-gold shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-semibold text-navy-deep truncate pr-2">
                        {doc.name}
                      </span>
                    </div>
                    <a
                      href={`/disclosures/${doc.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg hover:bg-navy-deep hover:text-white text-navy-deep/60 bg-navy-deep/5 transition-all duration-300 cursor-pointer shrink-0"
                      title={`View ${doc.name}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
