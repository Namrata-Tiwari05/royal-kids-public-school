import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SITE_CONFIG } from "@/constants/siteConfig";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";

export const settingsService = {
  getSettings: async () => {
    if (db) {
      const docRef = doc(db, "site_settings", "general");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        await setDoc(docRef, SITE_CONFIG);
        return SITE_CONFIG;
      }
    }
    return getLocalStorage("rk_db_settings", SITE_CONFIG);
  },

  updateSettings: async (data: any) => {
    if (db) {
      const docRef = doc(db, "site_settings", "general");
      await setDoc(docRef, data, { merge: true });
      return;
    }
    const current = getLocalStorage("rk_db_settings", {});
    setLocalStorage("rk_db_settings", { ...current, ...data });
  },
};
