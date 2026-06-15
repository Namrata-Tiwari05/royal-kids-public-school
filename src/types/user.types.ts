export interface UserProfile {
  name: string;
  parentName: string;
  email: string;
  phone: string;
  grade: string;
  address: string;
  img?: string;
}

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  category: "admissions" | "news" | "event" | string;
}

export interface ActiveUserSession {
  fullName?: string;
  displayName: string;
  email: string;
  role: "admin" | "user";
  uid: string;
  phone?: string;
}
