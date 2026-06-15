import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { INITIAL_NEWS } from "@/data/newsData";
import { getLocalStorage, setLocalStorage } from "@/utils/helpers";

export const newsService = {
  getNews: async () => {
    if (db) {
      const snapshot = await getDocs(collection(db, "news"));
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    const localNews = getLocalStorage<any[]>("rk_db_news", INITIAL_NEWS);
    // Auto-merge new additions from INITIAL_NEWS
    const merged = [...localNews];
    INITIAL_NEWS.forEach((initItem: any) => {
      if (!merged.some((m: any) => m.id === initItem.id)) {
        merged.push(initItem);
      }
    });
    setLocalStorage("rk_db_news", merged);
    return merged.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  addNews: async (data: any) => {
    if (db) {
      const docRef = await addDoc(collection(db, "news"), data);
      return { id: docRef.id, ...data };
    }
    const news = getLocalStorage<any[]>("rk_db_news", INITIAL_NEWS);
    const newDoc = { id: `news_${Date.now()}`, ...data };
    news.push(newDoc);
    setLocalStorage("rk_db_news", news);
    return newDoc;
  },

  updateNews: async (id: string, data: any) => {
    if (db) {
      await updateDoc(doc(db, "news", id), data);
      return;
    }
    let news = getLocalStorage<any[]>("rk_db_news", INITIAL_NEWS);
    news = news.map((n: any) => (n.id === id ? { ...n, ...data } : n));
    setLocalStorage("rk_db_news", news);
  },

  deleteNews: async (id: string) => {
    if (db) {
      await deleteDoc(doc(db, "news", id));
      return;
    }
    let news = getLocalStorage<any[]>("rk_db_news", INITIAL_NEWS);
    news = news.filter((n: any) => n.id !== id);
    setLocalStorage("rk_db_news", news);
  },
};
