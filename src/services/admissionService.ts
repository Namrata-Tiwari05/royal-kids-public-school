import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  orderBy,
  getDoc,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { AdmissionInquiry } from "@/types/admission.types";

export const admissionService = {
  getAdmissions: async (): Promise<AdmissionInquiry[]> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "admissions"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AdmissionInquiry[];
  },

  addAdmission: async (data: any): Promise<AdmissionInquiry> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const admission = {
      ...data,
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(collection(db, "admissions"), admission);
    return { id: docRef.id, ...admission };
  },

  getUserAdmissions: async (uid: string): Promise<any[]> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    try {
      const q = query(
        collection(db, "admissions"),
        where("userId", "==", uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.warn("Falling back to client-side sorting for getUserAdmissions:", err);
      const fallbackQuery = query(
        collection(db, "admissions"),
        where("userId", "==", uid)
      );
      const snapshot = await getDocs(fallbackQuery);
      const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      docs.sort((a: any, b: any) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
      return docs;
    }
  },

  deleteAdmission: async (id: string): Promise<void> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await deleteDoc(doc(db, "admissions", id));
  },

  getUserProfile: async (uid: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const docSnap = await getDoc(doc(db, "user_profiles", uid));
    return docSnap.exists() ? docSnap.data() : null;
  },

  updateUserProfile: async (uid: string, data: any) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await setDoc(doc(db, "user_profiles", uid), data, { merge: true });
    
    // Synchronize parent's name and phone back to primary 'users' collection to keep Auth details in sync
    await setDoc(
      doc(db, "users", uid),
      { name: data.parentName || data.name, phone: data.phone || "" },
      { merge: true }
    );
  },

  getUserAdmissionStatus: async (uid: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const docSnap = await getDoc(doc(db, "user_admission_statuses", uid));
    return docSnap.exists() ? docSnap.data() : null;
  },

  findUserByEmail: async (email: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "users"), where("email", "==", email));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { uid: doc.id, ...doc.data() };
    }
    return null;
  },

  updateAdmissionStatusForUser: async (uid: string, statusData: any) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const adminUser = auth?.currentUser;
    const adminEmail = adminUser ? adminUser.email || adminUser.uid : "system";

    let currentNotifications: any[] = [];
    try {
      const docSnap = await getDoc(doc(db, "user_admission_statuses", uid));
      if (docSnap.exists()) {
        const d = docSnap.data();
        if (d && Array.isArray(d.notifications)) {
          currentNotifications = d.notifications;
        }
      }
    } catch (e) {
      console.warn("Could not load current notifications:", e);
    }

    const newNotif = {
      id: `notif_${Date.now()}`,
      title: "Admission Progress Update",
      body: `Your child's admission status has been updated to "${statusData.status}".`,
      date: new Date().toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      read: false,
      category: "admissions",
      createdAt: new Date().toISOString(),
    };

    const updatedData = {
      ...statusData,
      notifications: [...currentNotifications, newNotif],
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
    };

    // Update status document containing status timeline and notifications
    await setDoc(doc(db, "user_admission_statuses", uid), updatedData, { merge: true });
  },

  getUserNotifications: async (uid: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    try {
      const docSnap = await getDoc(doc(db, "user_admission_statuses", uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && Array.isArray(data.notifications)) {
          const list = [...data.notifications];
          list.sort((a, b) => {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return timeB - timeA;
          });
          return list;
        }
      }
      return [];
    } catch (error) {
      console.warn("Failed to load notifications from Firestore, falling back to empty:", error);
      return [];
    }
  },

  markNotificationAsRead: async (uid: string, notifId: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    try {
      const docRef = doc(db, "user_admission_statuses", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && Array.isArray(data.notifications)) {
          const updatedNotifs = data.notifications.map((n: any) =>
            n.id === notifId ? { ...n, read: true } : n
          );
          await setDoc(docRef, { notifications: updatedNotifs }, { merge: true });
        }
      }
    } catch (error) {
      console.warn("Failed to mark notification as read:", error);
    }
  },
};
