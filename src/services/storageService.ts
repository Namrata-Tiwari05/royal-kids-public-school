import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/lib/firebase";

export interface UploadResult {
  imageUrl: string;
  image: string;
  img: string;
  thumbnailUrl: string;
  publicId: string;
}

export const storageService = {
  uploadImage: async (file: File, folder: string): Promise<UploadResult> => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error("Cloudinary configuration error: VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET is not set.");
    }

    console.log("Uploading to Cloudinary...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      // Ensure folder path has a clean structure under royal-kids/
      formData.append("folder", `royal-kids/${folder}`);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      const data = await response.json();
      const secureUrl = data.secure_url;
      const publicId = data.public_id;

      if (!secureUrl || !secureUrl.includes("https://res.cloudinary.com/")) {
        throw new Error("Upload failed: The returned URL is not a valid Cloudinary URL.");
      }

      console.log("Cloudinary upload success");
      console.log(`secure_url: ${secureUrl}`);
      console.log(`public_id: ${publicId}`);

      // Apply dynamic thumbnail transformation: width 500, auto format, auto quality
      let thumbnailUrl = secureUrl;
      if (secureUrl.includes("/upload/")) {
        thumbnailUrl = secureUrl.replace("/upload/", "/upload/c_scale,w_500,f_auto,q_auto/");
      }

      return {
        imageUrl: secureUrl,
        image: secureUrl,
        img: secureUrl,
        thumbnailUrl,
        publicId,
      };
    } catch (error) {
      console.error("Cloudinary upload failed:", error);
      throw error;
    }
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
