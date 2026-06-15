import { collection, addDoc, getDocs, doc, deleteDoc, query, orderBy, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  INITIAL_ADMISSIONS,
  DEFAULT_USER_PROFILE,
  DEFAULT_ADMISSION_STATUS,
  DEFAULT_USER_NOTIFICATIONS,
} from "@/data/admissionData";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";
import { AdmissionInquiry } from "@/types/admission.types";

export const admissionService = {
  getAdmissions: async (): Promise<AdmissionInquiry[]> => {
    if (db) {
      const q = query(collection(db, "admissions"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AdmissionInquiry[];
    }
    return getLocalStorage<AdmissionInquiry[]>("rk_db_admissions", INITIAL_ADMISSIONS).sort(
      (a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime(),
    );
  },

  addAdmission: async (data: any): Promise<AdmissionInquiry> => {
    const admission = {
      ...data,
      createdAt: new Date().toISOString(),
    };
    if (db) {
      const docRef = await addDoc(collection(db, "admissions"), admission);
      return { id: docRef.id, ...admission };
    }
    const admissions = getLocalStorage<AdmissionInquiry[]>("rk_db_admissions", INITIAL_ADMISSIONS);
    const newDoc = { id: `adm_${Date.now()}`, ...admission };
    admissions.push(newDoc);
    setLocalStorage("rk_db_admissions", admissions);
    return newDoc;
  },

  deleteAdmission: async (id: string): Promise<void> => {
    if (db) {
      await deleteDoc(doc(db, "admissions", id));
      return;
    }
    let admissions = getLocalStorage<AdmissionInquiry[]>("rk_db_admissions", INITIAL_ADMISSIONS);
    admissions = admissions.filter((a) => a.id !== id);
    setLocalStorage("rk_db_admissions", admissions);
  },

  getUserProfile: async (uid: string) => {
    if (db) {
      const docSnap = await getDoc(doc(db, "user_profiles", uid));
      return docSnap.exists() ? docSnap.data() : null;
    }
    const profiles = getLocalStorage<any>("rk_db_user_profiles", {
      "mock-user-uid-default": DEFAULT_USER_PROFILE,
    });
    return profiles[uid] || DEFAULT_USER_PROFILE;
  },

  updateUserProfile: async (uid: string, data: any) => {
    if (db) {
      await setDoc(doc(db, "user_profiles", uid), data, { merge: true });
      return;
    }
    const profiles = getLocalStorage<any>("rk_db_user_profiles", {
      "mock-user-uid-default": DEFAULT_USER_PROFILE,
    });
    profiles[uid] = { ...profiles[uid], ...data };
    setLocalStorage("rk_db_user_profiles", profiles);
  },

  getUserAdmissionStatus: async (uid: string) => {
    if (db) {
      const docSnap = await getDoc(doc(db, "user_admission_statuses", uid));
      return docSnap.exists() ? docSnap.data() : null;
    }
    const statuses = getLocalStorage<any>("rk_db_user_admission_statuses", {
      "mock-user-uid-default": DEFAULT_ADMISSION_STATUS,
    });
    return statuses[uid] || DEFAULT_ADMISSION_STATUS;
  },

  getUserNotifications: async (uid: string) => {
    if (db) {
      const snapshot = await getDocs(collection(db, "user_notifications"));
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    const notifications = getLocalStorage<any>("rk_db_user_notifications", {
      "mock-user-uid-default": DEFAULT_USER_NOTIFICATIONS,
    });
    return notifications[uid] || DEFAULT_USER_NOTIFICATIONS;
  },

  markNotificationAsRead: async (uid: string, notifId: string) => {
    if (db) {
      await updateDoc(doc(db, "user_notifications", notifId), { read: true });
      return;
    }
    const notifications = getLocalStorage<any>("rk_db_user_notifications", {
      "mock-user-uid-default": DEFAULT_USER_NOTIFICATIONS,
    });
    if (notifications[uid]) {
      notifications[uid] = notifications[uid].map((n: any) =>
        n.id === notifId ? { ...n, read: true } : n,
      );
      setLocalStorage("rk_db_user_notifications", notifications);
    }
  },
};
