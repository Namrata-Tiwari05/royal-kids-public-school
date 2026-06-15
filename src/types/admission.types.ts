export interface AdmissionInquiry {
  id?: string;
  parentName: string;
  childName: string;
  grade: string;
  phone: string;
  email: string;
  message?: string;
  createdAt?: string;
}

export interface AdmissionStep {
  name: string;
  status: "completed" | "current" | "pending";
  date: string;
}

export interface AdmissionStatusData {
  status: "Submitted" | "Under Review" | "Approved" | string;
  submittedDate: string;
  notes: string;
  steps: AdmissionStep[];
}
