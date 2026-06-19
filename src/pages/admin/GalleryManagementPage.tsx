import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  Trash2,
  Image as ImageIcon,
  Loader2,
  PlusCircle,
  Tag,
  Eye,
  EyeOff,
  Edit2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { galleryService } from "@/services/galleryService";
import { storageService } from "@/services/storageService";
import { toast } from "sonner";

export function GalleryManagementPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Creativity");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Edit states
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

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
    loadGallery(true);
  }, []);

  async function loadGallery(reset = false) {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const pageSize = 12;
      const res = await galleryService.getImagesPaginated(pageSize, reset ? null : lastDoc, true);

      if (reset) {
        setItems(res.items);
      } else {
        setItems((prev) => [...prev, ...res.items]);
      }

      setLastDoc(res.lastDoc);
      setHasMore(res.items.length === pageSize);
    } catch (error) {
      console.error("Error loading gallery", error);
      toast.error("Failed to load gallery images");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);

      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUploadOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !tag) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading(editingItem ? "Updating photo details..." : "Uploading image...");

    try {
      if (editingItem) {
        let updateData: any = { title, tag };

        if (file) {
          // If a new file is selected, upload it
          const uploadResult = await storageService.uploadImage(file, `gallery/${tag.toLowerCase()}`);
          updateData.img = uploadResult.img;
          updateData.imageUrl = uploadResult.imageUrl;
          updateData.image = uploadResult.image;
          updateData.thumbnailUrl = uploadResult.thumbnailUrl;
          updateData.publicId = uploadResult.publicId;

          // Attempt to delete old image in storage if publicId is set
          if (editingItem.img && !editingItem.img.includes("static_seed")) {
            await storageService.deleteImage(editingItem.img);
          }
        }

        await galleryService.updateImage(editingItem.id, updateData);

        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? { ...i, ...updateData } : i))
        );

        toast.success("Photo updated successfully!", { id: toastId });
        cancelEdit();
      } else {
        if (!file) {
          toast.error("Please select an image first", { id: toastId });
          setIsUploading(false);
          return;
        }

        const uploadResult = await storageService.uploadImage(file, `gallery/${tag.toLowerCase()}`);

        const newImage = {
          img: uploadResult.img,
          imageUrl: uploadResult.imageUrl,
          image: uploadResult.image,
          thumbnailUrl: uploadResult.thumbnailUrl,
          publicId: uploadResult.publicId,
          title,
          tag,
        };

        const createdItem = await galleryService.addImage(newImage);

        setItems((prev) => [createdItem, ...prev]);
        toast.success("Image uploaded successfully!", { id: toastId });

        // Reset form
        setTitle("");
        setFile(null);
        setFilePreview(null);
      }
    } catch (error: any) {
      console.error("Operation failed", error);
      toast.error(error.message || "Failed to process photo upload", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleVisibility = async (item: any) => {
    const newStatus = item.status === "hidden" ? "active" : "hidden";
    const toastId = toast.loading("Updating visibility status...");

    try {
      await galleryService.updateImage(item.id, { status: newStatus });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: newStatus } : i))
      );
      toast.success(
        newStatus === "hidden" ? "Photo hidden from website" : "Photo restored to website",
        { id: toastId }
      );
    } catch (error) {
      console.error("Visibility toggle failed", error);
      toast.error("Failed to update photo visibility", { id: toastId });
    }
  };

  const handleHardDelete = async (item: any) => {
    if (
      !window.confirm(
        `WARNING: Are you sure you want to PERMANENTLY delete "${item.title}"? This will erase it from database storage. This action is irreversible.`
      )
    ) {
      return;
    }

    const toastId = toast.loading("Deleting image permanently...");

    try {
      // 1. Delete image from Storage
      if (item.img && !item.img.includes("static_seed")) {
        await storageService.deleteImage(item.img);
      }

      // 2. Delete document from Firestore
      await galleryService.deleteImage(item.id);

      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success("Image permanently deleted from registry", { id: toastId });
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete image", { id: toastId });
    }
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setTitle(item.title);
    setTag(item.tag);
    setFilePreview(item.imageUrl || item.img);
    setFile(null);

    // Scroll smoothly to the form container
    if (formRef.current) {
      const offset = 100; // Offset to avoid overlapping sticky header/navbar
      const elementPosition = formRef.current.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setTitle("");
    setTag("Creativity");
    setFilePreview(null);
    setFile(null);
  };

  return (
    <div className="space-y-8 text-left">
      <div className="grid gap-8 lg:grid-cols-5 items-start">
        {/* Form Panel */}
        <div ref={formRef} className="lg:col-span-2 bg-white border border-border rounded-2xl p-6 shadow-sm sticky top-20">
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2 mb-6">
            <PlusCircle className="h-5 w-5 text-gold" />
            {editingItem ? "Edit Photo Details" : "Upload New Photo"}
          </h3>

          <form onSubmit={handleUploadOrUpdate} className="space-y-5">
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
                Category Tag *
              </label>
              <select
                id="imgTag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm transition-all focus:border-gold focus:outline-none bg-white"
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
              <label className="text-xs font-semibold text-navy-deep">
                {editingItem ? "Replace Image (Optional)" : "Select Image *"}
              </label>
              <div className="relative group border-2 border-dashed border-border hover:border-gold rounded-2xl p-4 transition-colors flex flex-col items-center justify-center cursor-pointer min-h-[160px]">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />

                {filePreview ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden bg-ivory">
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

            {/* Action Buttons */}
            <div className="flex gap-3 mt-4">
              {editingItem && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex-1 rounded-full border border-border py-3 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-ivory transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isUploading || (!editingItem && !file)}
                className="flex-1 rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : editingItem ? (
                  "Update Photo"
                ) : (
                  "Upload Photo"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Uploaded Gallery Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-gold" />
              Uploaded Images ({items.length})
            </h3>
            <button
              onClick={() => loadGallery(true)}
              className="p-2 border hover:bg-ivory rounded-xl text-navy-deep cursor-pointer"
              title="Refresh Registry"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {loading ? (
            <div className="flex h-40 items-center justify-center bg-white border rounded-2xl">
              <Loader2 className="h-6 w-6 animate-spin text-gold" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
              No gallery images found. Use the upload panel to add photos.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="group relative bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    {/* Photo */}
                    <div className="aspect-[4/3] w-full overflow-hidden bg-ivory">
                      <img
                        src={item.thumbnailUrl || item.imageUrl || item.img}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Visibility status badge */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[9px] uppercase tracking-wider font-bold text-white">
                      {item.status === "hidden" ? (
                        <span className="text-rose-400 flex items-center gap-1">
                          <EyeOff className="h-3 w-3" /> Hidden
                        </span>
                      ) : (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <Eye className="h-3 w-3" /> Active
                        </span>
                      )}
                    </div>

                    {/* Hover Actions Panel */}
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {/* Hide/Show Toggle */}
                      <button
                        onClick={() => handleToggleVisibility(item)}
                        className={`p-2 rounded-xl shadow-lg cursor-pointer text-white transition-colors ${
                          item.status === "hidden"
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-amber-600 hover:bg-amber-700"
                        }`}
                        title={item.status === "hidden" ? "Restore to website" : "Hide from website"}
                      >
                        {item.status === "hidden" ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>

                      {/* Edit Details */}
                      <button
                        onClick={() => startEdit(item)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg cursor-pointer"
                        title="Edit Details"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>

                      {/* Hard Delete */}
                      <button
                        onClick={() => handleHardDelete(item)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg cursor-pointer"
                        title="Delete Permanently"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Details bottom bar */}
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

              {/* Load More Button */}
              {hasMore && (
                <div className="text-center pt-2">
                  <button
                    onClick={() => loadGallery(false)}
                    disabled={loadingMore}
                    className="px-6 py-3 border border-navy/15 rounded-full text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-white hover:shadow-sm transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center gap-2 mx-auto"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      "Load More Images"
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
