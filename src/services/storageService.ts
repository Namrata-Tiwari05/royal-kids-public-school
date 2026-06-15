import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/lib/firebase";

export const storageService = {
  uploadImage: async (file: File, folder: string): Promise<string> => {
    if (storage) {
      const fileRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      return await getDownloadURL(fileRef);
    }

    // Mock Upload Data URLs (base64)
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        reject(new Error("Failed to read file"));
      };
      reader.readAsDataURL(file);
    });
  },

  deleteImage: async (url: string): Promise<void> => {
    if (storage && url.startsWith("https://firebasestorage.googleapis.com")) {
      try {
        const fileRef = ref(storage, url);
        await deleteObject(fileRef);
      } catch (error) {
        console.error("Storage delete failed", error);
      }
    }
  },
};
