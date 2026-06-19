import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { authService } from "./authService";

export const newsService = {
  getNews: async (includeHidden = false) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "news"), orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    const dbNews = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Deduplicate duplicate records (same title and image URL)
    const unique: any[] = [];
    dbNews.forEach((item: any) => {
      const itemImg = item.thumbnailUrl || item.imageUrl || item.image || item.img || "";
      if (!unique.some((u) => {
        const uImg = u.thumbnailUrl || u.imageUrl || u.image || u.img || "";
        return u.title.toLowerCase() === item.title.toLowerCase() && uImg === itemImg;
      })) {
        unique.push(item);
      }
    });

    const filtered = includeHidden ? unique : unique.filter((item: any) => item.status === "active");
    return filtered.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getNewsPaginated: async (pageSize: number, lastVisibleDoc: any = null, includeHidden = false) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "news"), orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    const dbNews = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Deduplicate duplicate records (same title and image URL)
    const unique: any[] = [];
    dbNews.forEach((item: any) => {
      const itemImg = item.thumbnailUrl || item.imageUrl || item.image || item.img || "";
      if (!unique.some((u) => {
        const uImg = u.thumbnailUrl || u.imageUrl || u.image || u.img || "";
        return u.title.toLowerCase() === item.title.toLowerCase() && uImg === itemImg;
      })) {
        unique.push(item);
      }
    });

    const filtered = includeHidden ? unique : unique.filter((item: any) => item.status === "active");
    const sorted = filtered.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let startIndex = 0;
    if (lastVisibleDoc) {
      const targetId = typeof lastVisibleDoc === "string" ? lastVisibleDoc : lastVisibleDoc.id;
      const idx = sorted.findIndex((item) => item.id === targetId);
      if (idx !== -1) {
        startIndex = idx + 1;
      }
    }

    const sliced = sorted.slice(startIndex, startIndex + pageSize);
    const lastDoc = sliced.length > 0 ? sliced[sliced.length - 1].id : null;

    return {
      items: sliced,
      lastDoc,
    };
  },

  addNews: async (data: any) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const adminUser = authService.getCurrentUser();
    const adminEmail = adminUser ? adminUser.email || adminUser.uid : "system";

    const docData = {
      ...data,
      status: data.status || "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: adminEmail,
      updatedBy: adminEmail,
    };

    const docRef = await addDoc(collection(db, "news"), docData);
    return { id: docRef.id, ...docData };
  },

  updateNews: async (id: string, data: any) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const adminUser = authService.getCurrentUser();
    const adminEmail = adminUser ? adminUser.email || adminUser.uid : "system";

    const updatedData = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
    };

    await updateDoc(doc(db, "news", id), updatedData);
  },

  deleteNews: async (id: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await deleteDoc(doc(db, "news", id));
  },
};
