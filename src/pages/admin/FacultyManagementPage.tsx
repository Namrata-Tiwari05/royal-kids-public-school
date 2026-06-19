import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  X,
  Upload,
  Briefcase,
  Award,
  GraduationCap,
  Eye,
  EyeOff,
} from "lucide-react";
import { facultyService } from "@/services/facultyService";
import { storageService } from "@/services/storageService";
import { toast } from "sonner";
import facultyFallback from "@/assets/images/admin-faculty-fallback.jpg";
import { SafeImage } from "@/components/ui/SafeImage";

export function FacultyManagementPage() {
  const [faculty, setFaculty] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadFaculty();
  }, []);

  async function loadFaculty() {
    try {
      // Include hidden faculty for admin management panel
      const data = await facultyService.getFaculty(true);
      setFaculty(data);
    } catch (error) {
      console.error("Error loading faculty", error);
      toast.error("Failed to load faculty members");
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName("");
    setDesignation("");
    setQualification("");
    setExperience("");
    setFile(null);
    setFilePreview(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setName(item.name);
    setDesignation(item.designation);
    setQualification(item.qualification);
    setExperience(item.experience);
    setFile(null);
    setFilePreview(item.thumbnailUrl || item.imageUrl || item.img || facultyFallback);
    setModalOpen(true);
  };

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !designation || !qualification || !experience) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading(editingItem ? "Saving faculty changes..." : "Adding new faculty member...");

    try {
      let imageUrl = editingItem ? editingItem.imageUrl || editingItem.img || editingItem.image || facultyFallback : facultyFallback;
      let img = editingItem ? editingItem.img || editingItem.imageUrl || editingItem.image || facultyFallback : facultyFallback;
      let image = editingItem ? editingItem.image || editingItem.imageUrl || editingItem.img || facultyFallback : facultyFallback;
      let thumbnailUrl = editingItem ? editingItem.thumbnailUrl || editingItem.img || editingItem.imageUrl || editingItem.image || facultyFallback : facultyFallback;
      let publicId = editingItem ? editingItem.publicId || "static_seed" : "static_seed";

      if (file) {
        // Upload to Cloudinary under organized teachers folder
        const uploadResult = await storageService.uploadImage(file, "faculty/teachers");
        imageUrl = uploadResult.imageUrl;
        img = uploadResult.img;
        image = uploadResult.image;
        thumbnailUrl = uploadResult.thumbnailUrl;
        publicId = uploadResult.publicId;

        // Clean up old image if applicable
        if (editingItem && editingItem.img && !editingItem.img.includes("static_seed")) {
          await storageService.deleteImage(editingItem.img);
        }
      }

      const memberData = {
        name,
        designation,
        qualification,
        experience,
        img, // backward compatibility
        imageUrl,
        image,
        thumbnailUrl,
        publicId,
        bio: editingItem ? editingItem.bio || "" : "",
      };

      if (editingItem) {
        await facultyService.updateFaculty(editingItem.id, memberData);
        setFaculty((prev) =>
          prev.map((f) => (f.id === editingItem.id ? { ...f, ...memberData } : f)),
        );
        toast.success("Faculty member details updated!", { id: toastId });
      } else {
        const created = await facultyService.addFaculty(memberData);
        setFaculty((prev) => [...prev, created]);
        toast.success("Faculty member registered successfully!", { id: toastId });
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
      await facultyService.updateFaculty(item.id, { status: newStatus });
      setFaculty((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: newStatus } : f))
      );
      toast.success(
        newStatus === "hidden" ? "Faculty member hidden from website" : "Faculty member restored to website",
        { id: toastId }
      );
    } catch (error) {
      console.error("Visibility toggle failed", error);
      toast.error("Failed to update faculty visibility", { id: toastId });
    }
  };

  const handleDelete = async (item: any) => {
    if (
      !window.confirm(
        `WARNING: Are you sure you want to PERMANENTLY delete ${item.name} from the registry? This action is irreversible.`
      )
    ) {
      return;
    }

    const toastId = toast.loading("Deleting faculty record permanently...");

    try {
      // 1. Delete image from Storage if applicable
      if (item.img && !item.img.includes("static_seed")) {
        await storageService.deleteImage(item.img);
      }

      // 2. Delete document from Firestore
      await facultyService.deleteFaculty(item.id);

      setFaculty((prev) => prev.filter((f) => f.id !== item.id));
      toast.success("Faculty member removed from registry", { id: toastId });
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete member", { id: toastId });
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
          <Users className="h-5 w-5 text-gold" />
          Faculty Registry ({faculty.length})
        </h3>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Faculty
        </button>
      </div>

      {/* Faculty grid */}
      {loading ? (
        <div className="flex h-60 items-center justify-center bg-white border rounded-2xl">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : faculty.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
          No faculty members found. Click "Add Faculty" to register staff.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {faculty.map((member) => (
            <div
              key={member.id}
              className="group bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between"
            >
              {/* Profile Top Details */}
              <div className="p-6 text-left flex gap-5">
                {/* Photo */}
                <div className="h-20 w-20 rounded-2xl overflow-hidden shrink-0 border bg-ivory shadow-sm relative">
                  <SafeImage
                    src={member.thumbnailUrl || member.imageUrl || member.img || facultyFallback}
                    alt={member.name}
                    className="h-full w-full object-cover"
                    aspectRatio="w-full h-full"
                  />
                  {member.status === "hidden" && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-[10px] text-rose-400 font-bold uppercase tracking-wider">
                      <EyeOff className="h-4 w-4 mr-0.5" /> Hidden
                    </div>
                  )}
                </div>
                {/* Titles */}
                <div className="overflow-hidden">
                  <h4 className="font-display text-base font-bold text-navy-deep truncate">
                    {member.name}
                  </h4>
                  <div className="text-xs text-gold font-semibold uppercase tracking-wider mt-1 flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 shrink-0" />
                    {member.designation}
                  </div>
                </div>
              </div>

              {/* Qualifications & Experience Panel */}
              <div className="px-6 pb-6 pt-0 space-y-2.5 border-b border-border/50 text-xs">
                <div className="flex items-start gap-2.5 text-muted-foreground">
                  <GraduationCap className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span className="leading-relaxed truncate" title={member.qualification}>
                    {member.qualification}
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-muted-foreground">
                  <Award className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span>Experience: {member.experience}</span>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="px-6 py-4 bg-ivory/30 flex justify-between items-center gap-3.5">
                <span className={`text-[10px] uppercase font-bold tracking-wider ${
                  member.status === "hidden" ? "text-rose-500" : "text-emerald-600"
                }`}>
                  {member.status === "hidden" ? "Hidden Status" : "Active / Live"}
                </span>

                <div className="flex items-center gap-3.5">
                  <button
                    onClick={() => handleToggleVisibility(member)}
                    className="inline-flex items-center gap-1 text-xs text-navy hover:text-gold font-semibold cursor-pointer"
                    title={member.status === "hidden" ? "Restore Visibility" : "Hide Visibility"}
                  >
                    {member.status === "hidden" ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Restore
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleOpenEdit(member)}
                    className="inline-flex items-center gap-1 text-xs text-navy hover:text-gold font-semibold cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(member)}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal dialog */}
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
              className="fixed inset-0 m-auto max-w-lg h-fit max-h-[90vh] bg-white border rounded-3xl p-6 md:p-8 z-50 overflow-y-auto shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4 mb-5">
                <h3 className="font-display text-lg font-bold text-navy-deep">
                  {editingItem ? "Edit Faculty Member" : "Add New Faculty"}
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
                {/* Photo Dropzone Input */}
                <div className="flex flex-col sm:flex-row items-center gap-5 bg-ivory/40 p-4 rounded-2xl border">
                  {/* Photo Preview */}
                  <div className="h-20 w-20 rounded-2xl overflow-hidden border shrink-0 bg-white">
                    {filePreview ? (
                      <img src={filePreview} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground/50">
                        <Users className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  {/* File Selector */}
                  <div className="text-center sm:text-left space-y-1">
                    <span className="text-xs font-semibold text-navy-deep block">
                      Profile Picture
                    </span>
                    <label className="relative inline-flex items-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-xs font-bold text-navy-deep hover:bg-ivory cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      Choose Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[10px] text-muted-foreground block">
                      PNG, JPG up to 2MB
                    </span>
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="facName" className="text-xs font-semibold text-navy-deep">
                    Teacher's Name *
                  </label>
                  <input
                    type="text"
                    id="facName"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Ramesh Kumar"
                    className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                {/* Designation */}
                <div className="space-y-1.5">
                  <label htmlFor="facDesig" className="text-xs font-semibold text-navy-deep">
                    Designation *
                  </label>
                  <input
                    type="text"
                    id="facDesig"
                    required
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Senior Maths Teacher"
                    className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                {/* Qualification */}
                <div className="space-y-1.5">
                  <label htmlFor="facQual" className="text-xs font-semibold text-navy-deep">
                    Qualifications *
                  </label>
                  <input
                    type="text"
                    id="facQual"
                    required
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. M.Sc Mathematics, B.Ed"
                    className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                {/* Experience */}
                <div className="space-y-1.5">
                  <label htmlFor="facExp" className="text-xs font-semibold text-navy-deep">
                    Experience *
                  </label>
                  <input
                    type="text"
                    id="facExp"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 10 years"
                    className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none"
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
                    "Save Faculty Details"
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
