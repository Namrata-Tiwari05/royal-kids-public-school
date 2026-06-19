import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { authService } from "./authService";

export const galleryService = {
  getImages: async () => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "gallery"));
    const snapshot = await getDocs(q);
    const dbItems = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Deduplicate duplicate records (same title and image URL)
    const unique: any[] = [];
    dbItems.forEach((item: any) => {
      const itemImg = item.thumbnailUrl || item.imageUrl || item.image || item.img || "";
      if (!unique.some((u) => {
        const uImg = u.thumbnailUrl || u.imageUrl || u.image || u.img || "";
        return u.title.toLowerCase() === item.title.toLowerCase() && uImg === itemImg;
      })) {
        unique.push(item);
      }
    });

    const filtered = unique.filter((item: any) => item.status === "active");

    return filtered.sort((a: any, b: any) => {
      const isASeeded = typeof a.id === "string" && a.id.startsWith("gal_seed_");
      const isBSeeded = typeof b.id === "string" && b.id.startsWith("gal_seed_");
      if (isASeeded && isBSeeded) {
        const numA = parseInt(a.id.split("_")[2]);
        const numB = parseInt(b.id.split("_")[2]);
        return numA - numB;
      }
      if (isASeeded) return 1;
      if (isBSeeded) return -1;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  },

  getImagesPaginated: async (pageSize: number, lastVisibleDoc: any = null, includeHidden = false) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "gallery"));
    const snapshot = await getDocs(q);
    const dbItems = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Deduplicate duplicate records (same title and image URL)
    const unique: any[] = [];
    dbItems.forEach((item: any) => {
      const itemImg = item.thumbnailUrl || item.imageUrl || item.image || item.img || "";
      if (!unique.some((u) => {
        const uImg = u.thumbnailUrl || u.imageUrl || u.image || u.img || "";
        return u.title.toLowerCase() === item.title.toLowerCase() && uImg === itemImg;
      })) {
        unique.push(item);
      }
    });

    const filtered = includeHidden ? unique : unique.filter((item: any) => item.status === "active");

    const sorted = filtered.sort((a: any, b: any) => {
      const isASeeded = typeof a.id === "string" && a.id.startsWith("gal_seed_");
      const isBSeeded = typeof b.id === "string" && b.id.startsWith("gal_seed_");
      if (isASeeded && isBSeeded) {
        const numA = parseInt(a.id.split("_")[2]);
        const numB = parseInt(b.id.split("_")[2]);
        return numA - numB;
      }
      if (isASeeded) return 1;
      if (isBSeeded) return -1;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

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

  addImage: async (data: {
    img: string;
    imageUrl: string;
    thumbnailUrl: string;
    publicId: string;
    title: string;
    tag: string;
  }) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const adminUser = authService.getCurrentUser();
    const adminEmail = adminUser ? adminUser.email || adminUser.uid : "system";

    const docData = {
      ...data,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: adminEmail,
      updatedBy: adminEmail,
    };

    const docRef = await addDoc(collection(db, "gallery"), docData);
    return { id: docRef.id, ...docData };
  },

  updateImage: async (id: string, data: any) => {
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

    await updateDoc(doc(db, "gallery", id), updatedData);
  },

  deleteImage: async (id: string) => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await deleteDoc(doc(db, "gallery", id));
  },
};
