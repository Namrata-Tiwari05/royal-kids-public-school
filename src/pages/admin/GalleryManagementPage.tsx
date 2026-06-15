import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, Trash2, Image as ImageIcon, Loader2, PlusCircle, Tag } from "lucide-react";
import { galleryService } from "@/services/galleryService";
import { storageService } from "@/services/storageService";
import { toast } from "sonner";

export function GalleryManagementPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Creativity");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const categories = [
    "Creativity",
    "Milestones",
    "Performance",
    "Innovation",
    "Academics",
    "Athletics",
    "Arts",
  ];

  useEffect(() => {
    loadGallery();
  }, []);

  async function loadGallery() {
    try {
      const galleryItems = await galleryService.getImages();
      setItems(galleryItems);
    } catch (error) {
      console.error("Error loading gallery", error);
      toast.error("Failed to load gallery images");
    } finally {
      setLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !tag) {
      toast.error("Please fill in all fields and select an image");
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload to Firebase Storage or Mock
      const downloadUrl = await storageService.uploadImage(file, "gallery");

      // 2. Add document to Firestore
      const newImage = {
        img: downloadUrl,
        title,
        tag,
      };

      const createdItem = await galleryService.addImage(newImage);

      setItems((prev) => [...prev, createdItem]);
      toast.success("Image uploaded successfully!");

      // Reset form
      setTitle("");
      setFile(null);
      setFilePreview(null);
    } catch (error: any) {
      console.error("Upload failed", error);
      toast.error(error.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (item: any) => {
    if (!window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
      return;
    }

    try {
      // 1. Delete image from Storage (if applicable)
      await storageService.deleteImage(item.img);

      // 2. Delete document from Firestore
      await galleryService.deleteImage(item.id);

      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success("Image deleted successfully");
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete image");
    }
  };

  return (
    <div className="space-y-8 text-left">
      <div className="grid gap-8 lg:grid-cols-5 items-start">
        {/* Upload Form (visible on lg:col-span-2) */}
        <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-6 shadow-sm sticky top-20">
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2 mb-6">
            <PlusCircle className="h-5 w-5 text-gold" />
            Upload New Photo
          </h3>

          <form onSubmit={handleUpload} className="space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <label htmlFor="imgTitle" className="text-xs font-semibold text-navy-deep">
                Photo Title *
              </label>
              <input
                type="text"
                id="imgTitle"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Science Fair Presentation"
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm transition-all focus:border-gold focus:outline-none"
              />
            </div>

            {/* Category Tag */}
            <div className="space-y-1.5">
              <label htmlFor="imgTag" className="text-xs font-semibold text-navy-deep">
                Category *
              </label>
              <select
                id="imgTag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm transition-all focus:border-gold focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Image Selector Dropzone */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-navy-deep">Select Image *</label>
              <div className="relative group border-2 border-dashed border-border hover:border-gold rounded-2xl p-4 transition-colors flex flex-col items-center justify-center cursor-pointer min-h-[160px]">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />

                {filePreview ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden">
                    <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="h-6 w-6 text-white" />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-gold transition-colors">
                    <div className="p-3 bg-ivory rounded-full">
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold">Choose photo to upload</span>
                    <span className="text-[10px] text-muted-foreground/80">
                      PNG, JPG, WebP up to 5MB
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isUploading || !file}
              className="w-full rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Photo"
              )}
            </button>
          </form>
        </div>

        {/* Uploaded Gallery Grid (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-gold" />
            Uploaded Images ({items.length})
          </h3>

          {loading ? (
            <div className="flex h-40 items-center justify-center bg-white border rounded-2xl">
              <Loader2 className="h-6 w-6 animate-spin text-gold" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
              No gallery images found. Use the upload panel to add photos.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group relative bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* Photo */}
                  <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Hover Delete Action Button */}
                  <button
                    onClick={() => handleDelete(item)}
                    className="absolute top-3 right-3 p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
                    title="Delete image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* Details Overlay bottom */}
                  <div className="p-4 flex items-center justify-between border-t bg-white">
                    <div className="truncate pr-2">
                      <h4 className="text-sm font-semibold text-navy-deep truncate">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-muted-foreground uppercase tracking-wider">
                        <Tag className="h-3 w-3 text-gold" />
                        {item.tag}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
