import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, BookOpen, MapPin, Save, Camera, Loader2 } from "lucide-react";
import { authService } from "@/services/authService";
import { admissionService } from "@/services/admissionService";
import { storageService } from "@/services/storageService";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const { refreshUser } = useAuth();

  // Profile field states
  const [name, setName] = useState("");
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user) {
          setCurrentUser(user);
          const profile = await admissionService.getUserProfile(user.uid);
          if (profile) {
            setName(profile.name || user.displayName || "");
            setParentName(profile.parentName || "");
            setEmail(profile.email || user.email || "");
            setPhone(profile.phone || "");
            setGrade(profile.grade || "");
            setAddress(profile.address || "");
            setAvatar(profile.img || "");
          }
        }
      } catch (error) {
        console.error("Failed to load profile", error);
        toast.error("Failed to load profile details");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type and size
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    setUploading(true);
    try {
      const res = await storageService.uploadImage(file, "avatars");
      setAvatar(res.imageUrl);
      toast.success("Avatar uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload avatar image");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSaving(true);
    try {
      const updatedProfile = {
        name,
        parentName,
        email,
        phone,
        grade,
        address,
        img: avatar,
      };

      await admissionService.updateUserProfile(currentUser.uid, updatedProfile);

      // Update displayName in local session if changed
      const activeSession = sessionStorage.getItem("rk_active_user");
      if (activeSession) {
        const sessionObj = JSON.parse(activeSession);
        // Set display name to Parent/Guardian Name
        sessionObj.displayName = parentName || name;
        sessionObj.phone = phone;
        sessionStorage.setItem("rk_active_user", JSON.stringify(sessionObj));
        
        // Refresh Auth Context to update layout sidebar and header immediately
        refreshUser();
      }

      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to save profile changes");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-navy-deep/60">Fetching profile details...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Side: Avatar Panel */}
        <div className="w-full md:w-1/3 bg-white border border-border rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="relative group">
            <div className="h-32 w-32 rounded-full overflow-hidden border-2 border-gold bg-ivory flex items-center justify-center text-gold shadow-md">
              {avatar ? (
                <img src={avatar} alt="Student avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-14 w-14" />
              )}
            </div>

            {/* Upload Hover Indicator */}
            <label className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center text-white text-[10px] uppercase font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-gold" />
              ) : (
                <>
                  <Camera className="h-5 w-5 mb-1 text-gold" />
                  Upload Photo
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          <h3 className="font-display font-bold text-lg text-navy-deep mt-4">
            {name || "Student Name"}
          </h3>
          <p className="text-xs text-gold font-semibold uppercase tracking-wider">{grade}</p>
          <div className="w-full border-t border-border mt-4 pt-4 text-left space-y-3">
            <div>
              <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                Parent Login E-mail
              </span>
              <p className="text-xs text-navy-deep font-semibold truncate">{email}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                Registered Mobile
              </span>
              <p className="text-xs text-navy-deep font-semibold">{phone || "Not Configured"}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Editable Details Form */}
        <div className="flex-1 bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-6">
            Parent & Student Information
          </h2>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
              {/* Student Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                  Student Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Student's official name"
                    className="w-full rounded-xl border border-border bg-ivory/10 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Parent Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                  Parent/Guardian Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Father/Mother/Guardian name"
                    className="w-full rounded-xl border border-border bg-ivory/10 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Email (Read Only) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                  Contact Email (Sign In)
                </label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full rounded-xl border border-border bg-ivory/30 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                  Contact Mobile
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full rounded-xl border border-border bg-ivory/10 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Grade Class */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                  Grade/Class Level
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full rounded-xl border border-border bg-ivory/10 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none appearance-none"
                  >
                    <option value="" disabled>Select Grade Level</option>
                    <option value="Pre-Primary">Pre-Primary (Nursery/KG)</option>
                    <option value="Grade 1">Grade 1</option>
                    <option value="Grade 2">Grade 2</option>
                    <option value="Grade 3">Grade 3</option>
                    <option value="Grade 4">Grade 4</option>
                    <option value="Grade 5">Grade 5</option>
                    <option value="Grade 6">Grade 6</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider">
                Residential Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-navy/40" />
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Complete postal address for verification"
                  className="w-full rounded-xl border border-border bg-ivory/10 pl-10 pr-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Submit Actions */}
            <div className="flex justify-end pt-4 border-t border-border">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-navy-deep text-white hover:bg-navy hover:shadow-lg hover:shadow-navy/15 text-xs font-bold uppercase tracking-wider px-6 py-3 transition-all duration-300 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-gold" />
                    Saving changes...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 text-gold" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
