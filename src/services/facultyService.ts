import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { INITIAL_FACULTY } from "@/data/facultyData";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";
import { Faculty } from "@/types/faculty.types";

export const facultyService = {
  getFaculty: async (): Promise<Faculty[]> => {
    if (db) {
      const snapshot = await getDocs(collection(db, "faculty"));
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Faculty[];
    }
    return getLocalStorage<Faculty[]>("rk_db_faculty", INITIAL_FACULTY as Faculty[]);
  },

  addFaculty: async (data: any): Promise<Faculty> => {
    if (db) {
      const docRef = await addDoc(collection(db, "faculty"), data);
      return { id: docRef.id, ...data } as Faculty;
    }
    const faculty = getLocalStorage<Faculty[]>("rk_db_faculty", INITIAL_FACULTY as Faculty[]);
    const newDoc = { id: `fac_${Date.now()}`, ...data } as Faculty;
    faculty.push(newDoc);
    setLocalStorage("rk_db_faculty", faculty);
    return newDoc;
  },

  updateFaculty: async (id: string, data: any): Promise<void> => {
    if (db) {
      await updateDoc(doc(db, "faculty", id), data);
      return;
    }
    let faculty = getLocalStorage<Faculty[]>("rk_db_faculty", INITIAL_FACULTY as Faculty[]);
    faculty = faculty.map((f: any) => (f.id === id ? { ...f, ...data } : f));
    setLocalStorage("rk_db_faculty", faculty);
  },

  deleteFaculty: async (id: string): Promise<void> => {
    if (db) {
      await deleteDoc(doc(db, "faculty", id));
      return;
    }
    let faculty = getLocalStorage<Faculty[]>("rk_db_faculty", INITIAL_FACULTY as Faculty[]);
    faculty = faculty.filter((f: any) => f.id !== id);
    setLocalStorage("rk_db_faculty", faculty);
  },
};
