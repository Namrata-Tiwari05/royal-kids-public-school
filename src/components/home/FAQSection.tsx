import React from "react";
import { motion } from "framer-motion";
import { HelpCircle, ArrowRight, MessageSquare, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export function FAQSection() {
  const faqs = [
    {
      id: "faq-1",
      question: "What is the admission procedure at Royal Kids?",
      answer:
        "Admissions begin by submitting an online inquiry. Next, our admissions coordinator will arrange a campus tour, followed by document verification and a short interaction with the Principal. Once verified, an admission offer is sent, and parents can finalize enrollment by paying the admission fees.",
    },
    {
      id: "faq-2",
      question: "Which educational board does the school follow?",
      answer:
        "Royal Kids Public School is affiliated with CBSE (Central Board of Secondary Education). We follow a modern CBSE curriculum enriched with STEM-focused learning, hands-on scientific experiments, and immersive artistic expressions from early schooling levels through secondary classes.",
    },
    {
      id: "faq-3",
      question: "What safety measures are present on school transport?",
      answer:
        "Our transport vehicles are fully air-conditioned, modern school buses equipped with real-time GPS tracking systems, security CCTV cameras, and speed limiters. A trained female conductor is present on every route, and parents receive SMS notifications when students board or alight.",
    },
    {
      id: "faq-4",
      question: "What are the school timings and hours?",
      answer:
        "Standard school hours for Pre-Nursery to KG are 8:30 AM to 12:30 PM. For Grades 1 through 8, timings are 8:00 AM to 2:30 PM (Monday through Friday). Co-curricular clubs, robotics classes, and sports coaching sessions run until 4:00 PM on select weekdays.",
    },
    {
      id: "faq-5",
      question: "Is the school campus fully air-conditioned?",
      answer:
        "Yes, our entire campus is fully centrally air-conditioned. This includes all academic classrooms, smart learning laboratories, the central library, arts studios, computer labs, and indoor student rest and cafeteria areas.",
    },
    {
      id: "faq-6",
      question: "What extra-curricular activities are available?",
      answer:
        "We offer a wide range of co-curricular pathways, including a dedicated Robotics & STEM Club, visual arts and clay modelling, classical/contemporary dance, vocal/instrumental music lessons, theatre classes, and training in multiple sports like soccer, track-and-field athletics, and chess.",
    },
  ];

  return (
    <section
      id="faqs"
      className="relative bg-white py-12 md:py-24 overflow-hidden border-b border-border/40 text-left"
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_left_bottom,rgba(251,191,36,0.04),transparent_40%)] pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-navy-deep/5 blur-3xl rounded-full pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10 relative z-10">
        <div className="grid gap-16 lg:grid-cols-12 items-start">
          {/* Left Column: Title & CTA Card */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUp}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                <HelpCircle className="h-4 w-4 text-gold animate-bounce" />
                <span>Parent Helpdesk</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-navy-deep sm:text-4xl md:text-5xl leading-tight">
                Frequently Asked <span className="italic text-navy/70">Questions</span>
              </h2>
              <p className="text-sm md:text-base leading-relaxed text-muted-foreground">
                Find answers to common questions regarding admissions, transport, safety, academics,
                and school life.
              </p>
            </motion.div>

            {/* CTA Card Box */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUp}
              custom={1}
              className="relative rounded-3xl border border-navy-deep/10 bg-white p-8 shadow-xl overflow-hidden group"
            >
              {/* Gold border sweep */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-gold/50 via-gold to-gold/50" />

              <div className="space-y-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold group-hover:scale-105 transition-transform duration-300">
                  <MessageSquare className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-navy-deep">
                    Still have questions?
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Our admissions committee and parent relations officers are always ready to
                    assist you. Drop us a line or visit the campus office.
                  </p>
                </div>

                <div className="flex flex-col gap-3.5 pt-2">
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-deep px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-navy transition-all duration-300 active:scale-98"
                  >
                    <span>Contact Support</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex items-center justify-center gap-2.5 text-xs font-semibold text-navy-deep/80 pt-1">
                    <PhoneCall className="h-4 w-4 text-gold" />
                    <span>+91 98765 43210</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Interactive Accordion */}
          <div className="lg:col-span-7">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              <Accordion type="single" collapsible className="w-full space-y-4">
                {faqs.map((faq, i) => (
                  <motion.div
                    key={faq.id}
                    variants={fadeUp}
                    custom={i}
                    className="rounded-2xl border border-navy-deep/5 bg-white px-5 sm:px-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                  >
                    <AccordionItem value={faq.id} className="border-none">
                      <AccordionTrigger className="font-display text-sm sm:text-base font-bold text-navy-deep hover:text-gold hover:no-underline py-5 focus:outline-none">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans pt-1 pb-5 border-t border-border/20 mt-1">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
