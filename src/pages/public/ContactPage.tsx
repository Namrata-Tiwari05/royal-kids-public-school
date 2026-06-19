import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { contactService } from "@/services/contactService";

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await contactService.addMessage(formData);
      setIsSubmitting(false);
      setIsSubmitted(true);
      toast.success("Message sent successfully!");
    } catch (error) {
      setIsSubmitting(false);
      toast.error("Failed to send message. Please check connection.");
    }
  };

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
              Get in Touch
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium sm:text-5xl md:text-6xl">
              Contact <span className="italic text-gradient-gold">Us</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/75 md:text-lg">
              Have questions? We are here to help. Reach out to our administrative or admissions
              offices, or drop us a message using the form below.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-5 items-start">
            {/* Contact Information Cards */}
            <div className="lg:col-span-2 text-left space-y-6">
              <h2 className="font-display text-3xl font-semibold text-navy-deep">
                Contact Details
              </h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Feel free to contact us via phone, email, or visit our school campus.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  {
                    icon: Phone,
                    title: "Phone",
                    desc: "+91 98765 43210",
                    detail: "Mon-Sat, 8:00 AM – 3:00 PM",
                  },
                  {
                    icon: Mail,
                    title: "Email",
                    desc: "admissions@royalkids.edu",
                    detail: "For general queries: info@royalkids.edu",
                  },
                  {
                    icon: MapPin,
                    title: "Campus Address",
                    desc: "12 Heritage Avenue",
                    detail: "Greenfield Hills, 110 045",
                  },
                  {
                    icon: Clock,
                    title: "Office Hours",
                    desc: "8:00 AM – 3:30 PM",
                    detail: "Visitor appointments recommended",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-navy-deep">{item.title}</h4>
                      <p className="mt-1 text-sm text-navy-deep font-medium">{item.desc}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="overflow-hidden rounded-3xl border border-border bg-white p-8 md:p-10 shadow-lg text-left">
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold mb-6 animate-pulse">
                      <Sparkles className="h-8 w-8" />
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-navy-deep">
                      Message Sent!
                    </h3>
                    <p className="mt-3 text-sm text-muted-foreground max-w-md">
                      Thank you for contacting us. We have received your message and will respond to
                      you within 24–48 hours.
                    </p>
                    <button
                      onClick={() => {
                        setIsSubmitted(false);
                        setFormData({
                          name: "",
                          email: "",
                          phone: "",
                          subject: "",
                          message: "",
                        });
                      }}
                      className="mt-8 rounded-full border border-navy/20 hover:border-navy bg-transparent text-navy-deep hover:bg-navy-deep hover:text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
                      <Sparkles className="h-4 w-4" />
                      Write to Us
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="name" className="text-xs font-semibold text-navy-deep">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                      />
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
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="phone" className="text-xs font-semibold text-navy-deep">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subject" className="text-xs font-semibold text-navy-deep">
                        Subject
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="e.g. Admission Query, General Feedback"
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="text-xs font-semibold text-navy-deep">
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm transition-all focus:border-gold focus:outline-none bg-ivory/20 focus:bg-white resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full rounded-full bg-gold py-4 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-lg transition-all duration-300 active:scale-[0.98] disabled:opacity-50"
                    >
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
