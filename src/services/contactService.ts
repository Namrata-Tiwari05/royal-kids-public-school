import { collection, addDoc, getDocs, doc, deleteDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { INITIAL_CONTACTS, ContactMessage } from "@/data/contactData";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";

export const contactService = {
  getMessages: async (): Promise<ContactMessage[]> => {
    if (db) {
      const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as ContactMessage[];
    }
    return getLocalStorage<ContactMessage[]>("rk_db_contact_messages", INITIAL_CONTACTS).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  addMessage: async (data: any): Promise<ContactMessage> => {
    const message = {
      ...data,
      createdAt: new Date().toISOString(),
    };
    if (db) {
      const docRef = await addDoc(collection(db, "contact_messages"), message);
      return { id: docRef.id, ...message } as ContactMessage;
    }
    const messages = getLocalStorage<ContactMessage[]>("rk_db_contact_messages", INITIAL_CONTACTS);
    const newDoc = { id: `msg_${Date.now()}`, ...message } as ContactMessage;
    messages.push(newDoc);
    setLocalStorage("rk_db_contact_messages", messages);
    return newDoc;
  },

  deleteMessage: async (id: string): Promise<void> => {
    if (db) {
      await deleteDoc(doc(db, "contact_messages", id));
      return;
    }
    let messages = getLocalStorage<ContactMessage[]>("rk_db_contact_messages", INITIAL_CONTACTS);
    messages = messages.filter((m) => m.id !== id);
    setLocalStorage("rk_db_contact_messages", messages);
  },
};
