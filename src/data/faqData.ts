export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQs: FAQItem[] = [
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
