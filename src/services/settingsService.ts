import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SITE_CONFIG } from "@/constants/siteConfig";

export const settingsService = {
  getSettings: async () => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const docRef = doc(db, "site_settings", "general");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      await setDoc(docRef, SITE_CONFIG);
      return SITE_CONFIG;
    }
  },

  updateSettings: async (data: any) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const docRef = doc(db, "site_settings", "general");
    await setDoc(docRef, data, { merge: true });
  },
};
