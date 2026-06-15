import facultyPlaceholder1 from "@/assets/images/faculty-placeholder-1.jpg";
import facultyPlaceholder2 from "@/assets/images/faculty-placeholder-2.jpg";
import facultyPlaceholder3 from "@/assets/images/faculty-placeholder-3.jpg";
import facultyPlaceholder4 from "@/assets/images/faculty-placeholder-4.jpg";

import newsPlaceholder1 from "@/assets/images/news-placeholder-1.jpg";
import newsPlaceholder2 from "@/assets/images/news-placeholder-2.jpg";
import newsPlaceholder3 from "@/assets/images/news-placeholder-3.jpg";
import newsPlaceholder4 from "@/assets/images/news-placeholder-4.jpg";
import newsPlaceholder5 from "@/assets/images/news-placeholder-5.jpg";
import newsPlaceholder6 from "@/assets/images/news-placeholder-6.jpg";

import galleryPreview1 from "@/assets/images/gallery-preview-1.jpg";
import galleryPreview2 from "@/assets/images/gallery-preview-2.jpg";
import galleryPreview3 from "@/assets/images/gallery-preview-3.jpg";
import galleryPreview4 from "@/assets/images/gallery-preview-4.jpg";
import galleryPreview5 from "@/assets/images/gallery-preview-5.jpg";

import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";

// Centralized mock/dummy data for developer and UI testing purposes

export const INITIAL_FACULTY = [
  {
    id: "fac1",
    name: "Dr. Arvind Shastri",
    designation: "Principal",
    qualification: "Ph.D. in Education, M.Sc. Physics",
    experience: "22 years",
    img: facultyPlaceholder1,
  },
  {
    id: "fac2",
    name: "Ms. Shalini Sen",
    designation: "Vice Principal & Head of English",
    qualification: "M.A. English, B.Ed.",
    experience: "18 years",
    img: facultyPlaceholder2,
  },
  {
    id: "fac3",
    name: "Mr. Rajeev Mehta",
    designation: "Head of Robotics & Science Coordinator",
    qualification: "M.Tech in CSE, B.Ed.",
    experience: "12 years",
    img: facultyPlaceholder3,
  },
  {
    id: "fac4",
    name: "Mrs. Anjali Roy",
    designation: "Primary Wing Coordinator",
    qualification: "B.A. Psychology, M.Ed.",
    experience: "15 years",
    img: facultyPlaceholder4,
  },
];

export const INITIAL_NEWS = [
  {
    id: "news1",
    title: "National Robotics Olympiad Winners",
    description:
      "Our school Robotics Team 'Techno-Kings' secured 1st place in the National Robotics Olympiad 2026 held in New Delhi, beating over 150 participating schools.",
    image: newsPlaceholder1,
    date: "2026-05-15",
  },
  {
    id: "news2",
    title: "Annual Day Celebrations Announced",
    description:
      "Royal Kids Public School announces its Annual Cultural Fest 'Vibrance 2026' to be held on November 24th at the state auditorium. Auditions for plays and dances start next week.",
    image: newsPlaceholder2,
    date: "2026-06-01",
  },
  {
    id: "news3",
    title: "Inter-School Sports Gala 2026",
    description:
      "Royal Kids students clinched the overall champions trophy at the Greenfield Athletics meet, securing 12 Gold, 8 Silver, and 5 Bronze medals across events.",
    image: newsPlaceholder3,
    date: "2026-06-08",
  },
  {
    id: "news4",
    title: "Science & Innovation Fair 2026",
    description:
      "Royal Kids hosted its annual Science & Innovation Fair where students from grades 6-12 showcased over 80 working models on renewable energy, IoT-based automation, and sustainable farming. Dr. Shastri praised the creative depth shown by the participants.",
    image: newsPlaceholder4,
    date: "2026-06-09",
  },
  {
    id: "news5",
    title: "Investiture Ceremony 2026-27",
    description:
      "The school held its solemn Investiture Ceremony for the new academic year. The newly elected student council took their oath of office, promising to uphold the values of leadership, integrity, and service to the school community.",
    image: newsPlaceholder5,
    date: "2026-06-10",
  },
  {
    id: "news6",
    title: "Green School Initiative Launch",
    description:
      "In celebration of Environment Month, the Eco-Club launched a zero-plastic campus drive along with a tree plantation campaign. Over 200 saplings were planted in and around the campus by students and staff members.",
    image: newsPlaceholder6,
    date: "2026-06-11",
  },
];

export const INITIAL_GALLERY = [
  {
    id: "gal1",
    img: galleryPreview1,
    title: "Art Studios",
    tag: "Creativity",
  },
  {
    id: "gal2",
    img: galleryPreview2,
    title: "Class of 2025",
    tag: "Milestones",
  },
  {
    id: "gal3",
    img: galleryPreview3,
    title: "Annual Day",
    tag: "Performance",
  },
  {
    id: "gal4",
    img: galleryPreview4,
    title: "Robotics Club",
    tag: "Innovation",
  },
  {
    id: "gal5",
    img: galleryPreview5,
    title: "Modern Library",
    tag: "Knowledge",
  },
];

export const INITIAL_ADMISSIONS = [
  {
    id: "adm1",
    childName: "Vihaan Sharma",
    parentName: "Sanjay Sharma",
    grade: "Grade 1",
    phone: "+91 98765 01234",
    email: "sanjay.sharma@example.com",
    message: "Seeking admission for my son Vihaan. We are moving from Pune to Greenfield Hills.",
    createdAt: "2026-06-05T10:30:00Z",
  },
  {
    id: "adm2",
    childName: "Aaradhya Kapoor",
    parentName: "Meera Kapoor",
    grade: "Pre-Nursery",
    phone: "+91 99887 76655",
    email: "meera.kapoor@example.com",
    message: "Would like to enquire about transport facilities for pre-nursery students.",
    createdAt: "2026-06-06T14:15:00Z",
  },
  {
    id: "adm3",
    childName: "Kabir Malhotra",
    parentName: "Rohan Malhotra",
    grade: "Grade 9",
    phone: "+91 98123 45678",
    email: "rohan.mal@example.com",
    message: "Enquiring about subject choices in Grade 9 and board registrations.",
    createdAt: "2026-06-08T09:00:00Z",
  },
  {
    id: "adm4",
    childName: "Sneha Patel",
    parentName: "Amit Patel",
    grade: "Grade 11 - Science",
    phone: "+91 91234 56789",
    email: "amit.patel@example.com",
    message: "Transferred due to parent posting. Completed Grade 10 CBSE with 94%.",
    createdAt: "2026-06-09T11:45:00Z",
  },
];

export const INITIAL_CONTACTS = [
  {
    id: "msg1",
    name: "Rajesh Singhal",
    email: "rajesh.s@example.com",
    subject: "Uniform vendor details",
    message:
      "Could you please share the contact details of the official uniform vendor? My son is a new admission.",
    createdAt: "2026-06-04T08:30:00Z",
  },
  {
    id: "msg2",
    name: "Dr. Sunita Rao",
    email: "sunita.rao@example.com",
    subject: "Parent Teacher Meeting date",
    message:
      "Is there a PTM scheduled for coming Saturday? We wanted to meet the class teacher of Grade 5.",
    createdAt: "2026-06-07T12:00:00Z",
  },
  {
    id: "msg3",
    name: "Vikram Gill",
    email: "vikram.g@example.com",
    subject: "Robotics club schedule",
    message:
      "My daughter wants to join the Robotics club. Can you please mail me the timings and fees details?",
    createdAt: "2026-06-09T15:10:00Z",
  },
];

// USER/PARENT DASHBOARD DUMMY DATA

export const DEFAULT_USER_PROFILE = {
  name: "Kabir Malhotra",
  parentName: "Rohan Malhotra",
  email: "rohan.mal@example.com",
  phone: "+91 98123 45678",
  grade: "Grade 9",
  address: "House 45, Sector 4, Greenfield Hills, 110 045",
  img: avatarPlaceholder,
};

export const DEFAULT_ADMISSION_STATUS = {
  status: "Under Review", // Submitted, Under Review, Approved
  submittedDate: "2026-06-08T09:00:00Z",
  notes:
    "Your inquiry is under review. The admissions office will contact you for a campus interaction soon.",
  steps: [
    { name: "Inquiry Submitted", status: "completed", date: "June 8, 2026" },
    { name: "Document Verification", status: "current", date: "In Progress" },
    { name: "Principal Interaction", status: "pending", date: "Pending Schedule" },
    { name: "Fee Payment & Enrollment", status: "pending", date: "Pending Assessment" },
  ],
};

export const DEFAULT_USER_NOTIFICATIONS = [
  {
    id: "notif1",
    title: "Admission Enquiry Received",
    body: "Your online admission enquiry form for student Kabir Malhotra (Grade 9) has been successfully received by our office.",
    date: "June 8, 2026 · 09:05 AM",
    read: true,
    category: "admissions",
  },
  {
    id: "notif2",
    title: "National Robotics Olympiad Winners",
    body: "Royal Kids Robotics Team clinched the 1st prize at the National Robotics Olympiad 2026. Read details in School News.",
    date: "June 5, 2026 · 02:30 PM",
    read: false,
    category: "news",
  },
  {
    id: "notif3",
    title: "Upcoming Parent Orientation Meet",
    body: "New parents orientation session is scheduled for this coming Saturday, June 13th, at 10:00 AM in the school hall.",
    date: "June 9, 2026 · 11:00 AM",
    read: false,
    category: "event",
  },
];
