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
import { Faculty } from "@/types/faculty.types";

export const facultyService = {
  getFaculty: async (includeHidden = false): Promise<Faculty[]> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    const q = query(collection(db, "faculty"));
    const snapshot = await getDocs(q);
    const dbFaculty = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Deduplicate duplicate records (same name and image URL)
    const unique: any[] = [];
    dbFaculty.forEach((item: any) => {
      const itemImg = item.thumbnailUrl || item.imageUrl || item.image || item.img || "";
      if (!unique.some((u) => {
        const uImg = u.thumbnailUrl || u.imageUrl || u.image || u.img || "";
        return u.name.toLowerCase() === item.name.toLowerCase() && uImg === itemImg;
      })) {
        unique.push(item);
      }
    });

    const filtered = includeHidden ? unique : unique.filter((item: any) => item.status === "active");

    // Custom sorting: principal and seeded items in order, custom items on top/sorted by date
    const sorted = filtered.sort((a: any, b: any) => {
      const isASeeded = typeof a.id === "string" && a.id.startsWith("fac_seed_");
      const isBSeeded = typeof b.id === "string" && b.id.startsWith("fac_seed_");
      if (isASeeded && isBSeeded) {
        const numA = parseInt(a.id.split("_")[2]);
        const numB = parseInt(b.id.split("_")[2]);
        return numA - numB;
      }
      if (isASeeded) return 1;
      if (isBSeeded) return -1;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return sorted as Faculty[];
  },

  addFaculty: async (data: any): Promise<Faculty> => {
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

    const docRef = await addDoc(collection(db, "faculty"), docData);
    return { id: docRef.id, ...docData } as Faculty;
  },

  updateFaculty: async (id: string, data: any): Promise<void> => {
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

    await updateDoc(doc(db, "faculty", id), updatedData);
  },

  deleteFaculty: async (id: string): Promise<void> => {
    if (!db) {
      throw new Error("Firestore is not initialized.");
    }

    await deleteDoc(doc(db, "faculty", id));
  },
};
