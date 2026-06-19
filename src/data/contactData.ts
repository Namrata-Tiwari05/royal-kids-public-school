export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: "pending" | "replied";
  createdAt: string;
  replyText?: string;
  repliedAt?: string;
  repliedBy?: string;
}

export const INITIAL_CONTACTS: ContactMessage[] = [
  {
    id: "msg1",
    name: "Rajesh Singhal",
    email: "rajesh.s@example.com",
    subject: "Uniform vendor details",
    message:
      "Could you please share the contact details of the official uniform vendor? My son is a new admission.",
    status: "pending",
    createdAt: "2026-06-04T08:30:00Z",
  },
  {
    id: "msg2",
    name: "Dr. Sunita Rao",
    email: "sunita.rao@example.com",
    subject: "Parent Teacher Meeting date",
    message:
      "Is there a PTM scheduled for coming Saturday? We wanted to meet the class teacher of Grade 5.",
    status: "pending",
    createdAt: "2026-06-07T12:00:00Z",
  },
  {
    id: "msg3",
    name: "Vikram Gill",
    email: "vikram.g@example.com",
    subject: "Robotics club schedule",
    message:
      "My daughter wants to join the Robotics club. Can you please mail me the timings and fees details?",
    status: "pending",
    createdAt: "2026-06-09T15:10:00Z",
  },
];
