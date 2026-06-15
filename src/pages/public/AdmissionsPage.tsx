import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AdmissionCTASection } from "@/components/home/AdmissionCTASection";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { admissionService } from "@/services/admissionService";

export function AdmissionsPage() {
  const [formData, setFormData] = useState({
    parentName: "",
    childName: "",
    grade: "Pre-Nursery",
    phone: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.parentName || !formData.childName || !formData.phone || !formData.email) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await admissionService.addAdmission(formData);
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast.success("Application enquiry submitted successfully!");
    } catch (error) {
      setIsSubmitting(false);
      toast.error("Failed to submit inquiry. Please check connection.");
    }
  };

  const grades = [
    "Pre-Nursery",
    "Nursery",
    "LKG",
    "UKG",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Grade 4",
    "Grade 5",
    "Grade 6",
    "Grade 7",
    "Grade 8",
    "Grade 9",
    "Grade 10",
    "Grade 11 - Science",
    "Grade 11 - Commerce",
    "Grade 11 - Humanities",
    "Grade 12 - Science",
    "Grade 12 - Commerce",
    "Grade 12 - Humanities",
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
              Enrollment
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Admissions <span className="italic text-gradient-gold">2026–27</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg">
              Begin your child's journey of discovery and leadership. Submit an online inquiry, and
              our admissions counsellors will guide you through the process.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Admissions Process & Inquiry Form */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-5 items-start">
            {/* Steps & Guidance */}
            <div className="lg:col-span-2 text-left">
              <h2 className="font-display text-3xl font-semibold text-navy-deep">
                Admission Process
              </h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                We make our admission process as simple, welcoming, and transparent as possible.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  {
                    num: "01",
                    title: "Submit Inquiry",
                    desc: "Fill out the online application inquiry form on the right.",
                  },
                  {
                    num: "02",
                    title: "Campus Visit & Interaction",
                    desc: "Visit our campus for an interaction and meeting with the academic coordinator.",
                  },
                  {
                    num: "03",
                    title: "Assessment & Admission",
                    desc: "Complete basic aptitude assessment followed by document verification.",
                  },
                ].map((step) => (
                  <div key={step.num} className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold font-display text-lg font-bold">
                      {step.num}
                    </div>
                    <div>
                      <h4 className="font-semibold text-navy-deep">{step.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Inquiry Form */}
            <div className="lg:col-span-3">
              <div className="overflow-hidden rounded-3xl border border-border bg-white p-8 md:p-10 shadow-lg text-left">
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold mb-6 animate-pulse">
                      <CheckCircle2 className="h-10 w-10" />
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-navy-deep">
                      Thank You!
                    </h3>
                    <p className="mt-3 text-sm text-muted-foreground max-w-md">
                      Your inquiry for{" "}
                      <strong className="text-navy-deep">{formData.childName}</strong>'s admission
                      has been received. Our admissions team will reach out to you at{" "}
                      <strong className="text-navy-deep">{formData.email}</strong> shortly.
                    </p>
                    <button
                      onClick={() => {
                        setIsSubmitted(false);
                        setFormData({
                          parentName: "",
                          childName: "",
                          grade: "Pre-Nursery",
                          phone: "",
                          email: "",
                          message: "",
                        });
                      }}
                      className="mt-8 rounded-full border border-navy/20 hover:border-navy bg-transparent text-navy-deep hover:bg-navy-deep hover:text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300"
                    >
                      Enquire for another student
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
                      <Sparkles className="h-4 w-4" />
                      Admission Enquiry Form
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label
                          htmlFor="parentName"
                          className="text-xs font-semibold text-navy-deep"
                        >
                          Parent's Full Name *
                        </label>
                        <input
                          type="text"
                          id="parentName"
                          name="parentName"
                          required
                          value={formData.parentName}
                          onChange={handleChange}
                          placeholder="e.g. John Doe"
                          className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="childName" className="text-xs font-semibold text-navy-deep">
                          Child's Full Name *
                        </label>
                        <input
                          type="text"
                          id="childName"
                          name="childName"
                          required
                          value={formData.childName}
                          onChange={handleChange}
                          placeholder="e.g. Robin Doe"
                          className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="grade" className="text-xs font-semibold text-navy-deep">
                          Grade Seeking Admission *
                        </label>
                        <select
                          id="grade"
                          name="grade"
                          value={formData.grade}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                        >
                          {grades.map((gr) => (
                            <option key={gr} value={gr}>
                              {gr}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="phone" className="text-xs font-semibold text-navy-deep">
                          Contact Number *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="e.g. +91 98765 43210"
                          className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-xs font-semibold text-navy-deep">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="parent@example.com"
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="text-xs font-semibold text-navy-deep">
                        Message / Queries
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us about your child's interests, previous school, or any questions you have..."
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full rounded-full bg-gold py-4 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-lg transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? "Submitting Inquiry..." : "Submit Inquiry"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdmissionCTASection />

      <Footer />
    </main>
  );
}
