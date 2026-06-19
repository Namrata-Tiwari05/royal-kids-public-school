import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  setDoc,
  query,
  orderBy,
  limit,
  startAfter,
  getDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { authService } from "./authService";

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
  updatedAt?: string;
  updatedBy?: string;
}

export const contactService = {
  getMessages: async (): Promise<ContactMessage[]> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as ContactMessage[];
  },

  getMessagesPaginated: async (pageSize: number, lastVisibleDoc: any = null) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = lastVisibleDoc
      ? query(
          collection(db, "contact_messages"),
          orderBy("createdAt", "desc"),
          startAfter(lastVisibleDoc),
          limit(pageSize)
        )
      : query(
          collection(db, "contact_messages"),
          orderBy("createdAt", "desc"),
          limit(pageSize)
        );

    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const lastDoc = snapshot.docs[snapshot.docs.length - 1] || null;

    return {
      items,
      lastDoc,
    };
  },

  addMessage: async (data: any): Promise<ContactMessage> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const message = {
      ...data,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(collection(db, "contact_messages"), message);
    return { id: docRef.id, ...message } as ContactMessage;
  },

  replyToMessage: async (id: string, replyText: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const adminUser = authService.getCurrentUser();
    const adminEmail = adminUser ? adminUser.email || adminUser.uid : "admin";

    const replyData = {
      status: "replied" as const,
      replyText,
      repliedAt: new Date().toISOString(),
      repliedBy: adminEmail,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
    };

    await updateDoc(doc(db, "contact_messages", id), replyData);

    // Create notification alert for user
    try {
      const messageSnap = await getDoc(doc(db, "contact_messages", id));
      if (messageSnap.exists()) {
        const msgData = messageSnap.data();
        const userEmail = msgData.email;
        if (userEmail) {
          const q = query(collection(db, "users"), where("email", "==", userEmail));
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            const userDoc = snapshot.docs[0];
            const userId = userDoc.id;

            const newNotif = {
              id: `notif_${Date.now()}`,
              title: "New Message Reply",
              body: `Administration replied to your message: "${msgData.subject || "General Inquiry"}".`,
              date: new Date().toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
              read: false,
              category: "general" as const,
              createdAt: new Date().toISOString(),
            };

            // Get existing notifications
            let currentNotifications: any[] = [];
            const statusDocRef = doc(db, "user_admission_statuses", userId);
            try {
              const statusDoc = await getDoc(statusDocRef);
              if (statusDoc.exists()) {
                const d = statusDoc.data();
                if (d && Array.isArray(d.notifications)) {
                  currentNotifications = d.notifications;
                }
              }
            } catch (err) {
              console.warn("Failed to load user admission status for message notification:", err);
            }

            await setDoc(
              statusDocRef,
              { notifications: [...currentNotifications, newNotif] },
              { merge: true }
            );
          }
        }
      }
    } catch (err) {
      console.warn("Failed to generate notification for reply:", err);
    }

    return replyData;
  },

  deleteMessage: async (id: string): Promise<void> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await deleteDoc(doc(db, "contact_messages", id));
  },
};
