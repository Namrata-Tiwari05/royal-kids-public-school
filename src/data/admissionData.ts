import avatarPlaceholder from "@/assets/images/avatar-placeholder.jpg";
import { AdmissionInquiry, AdmissionStatusData } from "@/types/admission.types";
import { UserProfile, UserNotification } from "@/types/user.types";

export const INITIAL_ADMISSIONS: AdmissionInquiry[] = [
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

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: "Kabir Malhotra",
  parentName: "Rohan Malhotra",
  email: "rohan.mal@example.com",
  phone: "+91 98123 45678",
  grade: "Grade 9",
  address: "House 45, Sector 4, Greenfield Hills, 110 045",
  img: avatarPlaceholder,
};

export const DEFAULT_ADMISSION_STATUS: AdmissionStatusData = {
  status: "Under Review",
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

export const DEFAULT_USER_NOTIFICATIONS: UserNotification[] = [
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
