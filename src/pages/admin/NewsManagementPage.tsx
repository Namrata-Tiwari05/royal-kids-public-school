import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  X,
  Upload,
  Calendar,
  Image as ImageIcon,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";
import { newsService } from "@/services/newsService";
import { storageService } from "@/services/storageService";
import { toast } from "sonner";
import newsFallback from "@/assets/images/admin-news-fallback.jpg";
import { SafeImage } from "@/components/ui/SafeImage";

export function NewsManagementPage() {
  const [newsList, setNewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadNews(true);
  }, []);

  async function loadNews(reset = false) {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const pageSize = 10;
      const res = await newsService.getNewsPaginated(pageSize, reset ? null : lastDoc, true);

      if (reset) {
        setNewsList(res.items);
      } else {
        setNewsList((prev) => [...prev, ...res.items]);
      }

      setLastDoc(res.lastDoc);
      setHasMore(res.items.length === pageSize);
    } catch (error) {
      console.error("Error loading news", error);
      toast.error("Failed to load news posts");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const handleOpenAdd = () => {
    setEditingItem(null);
    setTitle("");
    setDescription("");
    setDate(new Date().toISOString().split("T")[0]); // Default to today
    setFile(null);
    setFilePreview(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description);
    setDate(item.date);
    setFile(null);
    setFilePreview(item.thumbnailUrl || item.imageUrl || item.image); // Load current image as preview
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !date) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading(editingItem ? "Updating announcement..." : "Publishing announcement...");
    try {
      let coverImg = editingItem?.img || editingItem?.imageUrl || editingItem?.image || "";
      let coverImageUrl = editingItem?.imageUrl || editingItem?.image || editingItem?.img || "";
      let coverImage = editingItem?.image || editingItem?.imageUrl || editingItem?.img || "";
      let coverThumbnailUrl = editingItem?.thumbnailUrl || editingItem?.image || editingItem?.imageUrl || editingItem?.img || "";
      let coverPublicId = editingItem?.publicId || "static_seed";

      if (file) {
        // Upload new cover
        const uploadResult = await storageService.uploadImage(file, "news");
        coverImg = uploadResult.img;
        coverImageUrl = uploadResult.imageUrl;
        coverImage = uploadResult.image;
        coverThumbnailUrl = uploadResult.thumbnailUrl;
        coverPublicId = uploadResult.publicId;

        // Cleanup old image if applicable
        if (editingItem && editingItem.image && !editingItem.image.includes("static_seed")) {
          try {
            await storageService.deleteImage(editingItem.image);
          } catch (err) {
            console.error("Failed to clean up old image", err);
          }
        }
      }

      if (!coverImg && !file) {
        // Fallback default placeholder
        coverImg = newsFallback;
        coverImageUrl = newsFallback;
        coverImage = newsFallback;
        coverThumbnailUrl = newsFallback;
        coverPublicId = "static_seed";
      }

      const newsData = {
        title,
        description,
        date,
        img: coverImg,
        imageUrl: coverImageUrl,
        image: coverImage,
        thumbnailUrl: coverThumbnailUrl,
        publicId: coverPublicId,
        status: editingItem?.status || "active",
      };

      if (editingItem) {
        // Edit existing
        await newsService.updateNews(editingItem.id, newsData);
        setNewsList((prev) =>
          prev.map((n) => (n.id === editingItem.id ? { ...n, ...newsData } : n)),
        );
        toast.success("News post updated successfully!", { id: toastId });
      } else {
        // Add new
        const created = await newsService.addNews(newsData);
        setNewsList((prev) => [created, ...prev]);
        toast.success("News article published successfully!", { id: toastId });
      }
      setModalOpen(false);
    } catch (error: any) {
      console.error("Save failed", error);
      toast.error(error.message || "Failed to save details", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisibility = async (item: any) => {
    const newStatus = item.status === "hidden" ? "active" : "hidden";
    const toastId = toast.loading("Updating visibility status...");

    try {
      await newsService.updateNews(item.id, { status: newStatus });
      setNewsList((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, status: newStatus } : n))
      );
      toast.success(
        newStatus === "hidden" ? "News post hidden from website" : "News post restored to website",
        { id: toastId }
      );
    } catch (error) {
      console.error("Visibility toggle failed", error);
      toast.error("Failed to update news visibility", { id: toastId });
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

    const toastId = toast.loading("Deleting news article permanently...");

    try {
      // 1. Delete image from Storage
      if (item.image && !item.image.includes("static_seed")) {
        try {
          await storageService.deleteImage(item.image);
        } catch (err) {
          console.error("Failed to delete image from storage", err);
        }
      }

      // 2. Delete document from Firestore
      await newsService.deleteNews(item.id);

      setNewsList((prev) => prev.filter((n) => n.id !== item.id));
      toast.success("News article permanently deleted from registry", { id: toastId });
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete news article", { id: toastId });
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
          <FileText className="h-5 w-5 text-gold" />
          News & Announcements ({newsList.length})
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadNews(true)}
            className="p-2 border hover:bg-ivory rounded-xl text-navy-deep cursor-pointer"
            title="Refresh Registry"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Post
          </button>
        </div>
      </div>

      {/* News list */}
      {loading ? (
        <div className="flex h-60 items-center justify-center bg-white border rounded-2xl">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : newsList.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
          No news articles found. Click "Create Post" to publish announcements.
        </div>
      ) : (
        <div className="space-y-4">
          {newsList.map((item) => (
            <div
              key={item.id}
              className="group bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-stretch justify-between relative"
            >
              {/* Cover Image */}
              <div className="md:w-56 shrink-0 aspect-[16/10] md:aspect-auto overflow-hidden bg-ivory border-r relative">
                <SafeImage
                  src={item.thumbnailUrl || item.imageUrl || item.image || newsFallback}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  aspectRatio="w-full h-full"
                />

                {/* Visibility status badge */}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[9px] uppercase tracking-wider font-bold text-white z-10">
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
              </div>

              {/* Text Info */}
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-gold font-semibold uppercase tracking-wider">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(item.date).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  <h4 className="font-display text-lg font-bold text-navy-deep mt-2 leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Edit & Delete Action Panel */}
                <div className="flex justify-end gap-5 mt-6 border-t pt-4 border-border/50">
                  {/* Hide/Show Toggle */}
                  <button
                    onClick={() => handleToggleVisibility(item)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                      item.status === "hidden" ? "text-emerald-600 hover:text-emerald-700" : "text-amber-600 hover:text-amber-700"
                    }`}
                  >
                    {item.status === "hidden" ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Show
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="inline-flex items-center gap-1.5 text-xs text-navy hover:text-gold font-semibold cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleHardDelete(item)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                    aria-label="Delete news post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                onClick={() => loadNews(false)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-navy/15 bg-white px-5 py-2.5 text-xs font-bold text-navy-deep hover:bg-ivory hover:shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-gold" />
                    Loading...
                  </>
                ) : (
                  "Load More Articles"
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="fixed inset-0 m-auto max-w-2xl h-fit max-h-[90vh] bg-white border rounded-3xl p-6 md:p-8 z-50 overflow-y-auto shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4 mb-5">
                <h3 className="font-display text-lg font-bold text-navy-deep">
                  {editingItem ? "Edit News Post" : "Publish Announcement"}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg border hover:bg-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSave} className="space-y-4">
                {/* Cover Photo Dropzone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-navy-deep">Cover Image</label>
                  <div className="relative group border border-dashed border-border hover:border-gold rounded-2xl p-4 transition-colors flex flex-col sm:flex-row items-center gap-5 min-h-[120px]">
                    {filePreview ? (
                      <div className="h-20 w-36 rounded-xl overflow-hidden border bg-white shrink-0">
                        <img
                          src={filePreview}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-20 w-36 rounded-xl border border-dashed flex items-center justify-center text-muted-foreground/30 bg-ivory shrink-0">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}

                    <div className="text-center sm:text-left space-y-1">
                      <label className="relative inline-flex items-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-xs font-bold text-navy-deep hover:bg-ivory cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        Choose Cover Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-[10px] text-muted-foreground block">
                        PNG, JPG, WebP up to 4MB
                      </span>
                    </div>
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label htmlFor="newsTitle" className="text-xs font-semibold text-navy-deep">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    id="newsTitle"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Science Exhibition 2026 Results"
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                {/* Publish Date */}
                <div className="space-y-1.5">
                  <label htmlFor="newsDate" className="text-xs font-semibold text-navy-deep">
                    Publish Date *
                  </label>
                  <input
                    type="date"
                    id="newsDate"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label htmlFor="newsDesc" className="text-xs font-semibold text-navy-deep">
                    Article Content *
                  </label>
                  <textarea
                    id="newsDesc"
                    required
                    rows={6}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write the complete announcement content here..."
                    className="w-full rounded-xl border border-border px-4 py-3 text-sm focus:border-gold focus:outline-none resize-none"
                  />
                </div>

                {/* Actions */}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving changes...
                    </>
                  ) : (
                    "Publish Announcement"
                  )}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
