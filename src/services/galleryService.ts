import { collection, addDoc, getDocs, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { INITIAL_GALLERY } from "@/data/galleryData";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";

export const galleryService = {
  getImages: async () => {
    if (db) {
      const snapshot = await getDocs(collection(db, "gallery"));
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    return getLocalStorage("rk_db_gallery", INITIAL_GALLERY);
  },

  addImage: async (data: { img: string; title: string; tag: string }) => {
    if (db) {
      const docRef = await addDoc(collection(db, "gallery"), data);
      return { id: docRef.id, ...data };
    }
    const items = getLocalStorage<any[]>("rk_db_gallery", INITIAL_GALLERY);
    const newDoc = { id: `gal_${Date.now()}`, ...data };
    items.push(newDoc);
    setLocalStorage("rk_db_gallery", items);
    return newDoc;
  },

  deleteImage: async (id: string) => {
    if (db) {
      await deleteDoc(doc(db, "gallery", id));
      return;
    }
    let items = getLocalStorage<any[]>("rk_db_gallery", INITIAL_GALLERY);
    items = items.filter((g: any) => g.id !== id);
    setLocalStorage("rk_db_gallery", items);
  },
};
