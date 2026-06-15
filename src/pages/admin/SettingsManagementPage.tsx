import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Settings, Lock, School, Loader2, Save, UserCheck } from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { authService } from "@/services/authService";
import { toast } from "sonner";

export function SettingsManagementPage() {
  const [loading, setLoading] = useState(true);

  // Site settings state
  const [schoolName, setSchoolName] = useState("");
  const [address, setAddress] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [admissionsEmail, setAdmissionsEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [officeHours, setOfficeHours] = useState("");
  const [admissionsOpen, setAdmissionsOpen] = useState(true);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Profile / Security state
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      // Load general settings
      const settings = await settingsService.getSettings();
      setSchoolName(settings.name || "");
      setAddress(settings.address || "");
      setContactEmail(settings.contactEmail || "");
      setAdmissionsEmail(settings.admissionsEmail || "");
      setContactPhone(settings.contactPhone || "");
      setOfficeHours(settings.officeHours || "");
      setAdmissionsOpen(settings.admissionsOpen !== false);

      // Load admin details
      const user = authService.getCurrentUser();
      if (user) {
        setDisplayName(user.displayName || "Administrator");
      }
    } catch (error) {
      console.error("Failed to load settings", error);
      toast.error("Failed to load configurations");
    } finally {
      setLoading(false);
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const data = {
        name: schoolName,
        address,
        contactEmail,
        admissionsEmail,
        contactPhone,
        officeHours,
        admissionsOpen,
      };
      await settingsService.updateSettings(data);
      toast.success("School configuration saved successfully!");
    } catch (error) {
      console.error("Failed to save site settings", error);
      toast.error("Failed to update general settings");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if password change is requested
    if (password) {
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
      if (password.length < 6) {
        toast.error("Password must be at least 6 characters long");
        return;
      }
    }

    setIsSavingSecurity(true);
    try {
      // 1. Update password if provided
      if (password) {
        await authService.updatePassword(password);
        toast.success("Security credentials updated!");
        setPassword("");
        setConfirmPassword("");
      } else {
        toast.info("Please enter a new password to make changes.");
      }
    } catch (error: any) {
      console.error("Failed to save security details", error);
      toast.error(error.message || "Failed to update security credentials");
    } finally {
      setIsSavingSecurity(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-muted-foreground">Loading settings configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      <div className="grid gap-8 lg:grid-cols-5 items-start">
        {/* School settings form (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-white border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2 border-b pb-4 mb-6">
            <School className="h-5 w-5 text-gold" />
            General School Information
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-5">
            {/* School Name */}
            <div className="space-y-1.5">
              <label htmlFor="schName" className="text-xs font-semibold text-navy-deep">
                Institution Name *
              </label>
              <input
                type="text"
                id="schName"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Royal Kids Public School"
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            {/* School Address */}
            <div className="space-y-1.5">
              <label htmlFor="schAddress" className="text-xs font-semibold text-navy-deep">
                Campus Address *
              </label>
              <input
                type="text"
                id="schAddress"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Campus address location"
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            {/* Emails */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="contEmail" className="text-xs font-semibold text-navy-deep">
                  General Contact Email *
                </label>
                <input
                  type="email"
                  id="contEmail"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="info@royalkids.edu"
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="admEmail" className="text-xs font-semibold text-navy-deep">
                  Admissions Office Email *
                </label>
                <input
                  type="email"
                  id="admEmail"
                  required
                  value={admissionsEmail}
                  onChange={(e) => setAdmissionsEmail(e.target.value)}
                  placeholder="admissions@royalkids.edu"
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {/* Phone & Hours */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="contPhone" className="text-xs font-semibold text-navy-deep">
                  Contact Phone Number *
                </label>
                <input
                  type="text"
                  id="contPhone"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="offHours" className="text-xs font-semibold text-navy-deep">
                  Office Hours *
                </label>
                <input
                  type="text"
                  id="offHours"
                  required
                  value={officeHours}
                  onChange={(e) => setOfficeHours(e.target.value)}
                  placeholder="8:00 AM – 3:30 PM"
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {/* Admissions Open / Closed Toggle Switch */}
            <div className="bg-ivory/40 border p-4 rounded-2xl flex items-center justify-between">
              <div className="text-left">
                <span className="text-xs font-semibold text-navy-deep block">
                  Admissions Portal Toggle
                </span>
                <span className="text-[10px] text-muted-foreground block mt-0.5">
                  Allows parents to fill out the online admission enquiry form on the website.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={admissionsOpen}
                  onChange={(e) => setAdmissionsOpen(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSavingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-deep px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-navy hover:shadow-md transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isSavingSettings ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Configurations
                </>
              )}
            </button>
          </form>
        </div>

        {/* Admin credential / security (lg:col-span-2) */}
        <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2 border-b pb-4 mb-2">
            <Lock className="h-5 w-5 text-gold" />
            Security & Profile
          </h3>

          <form onSubmit={handleSaveSecurity} className="space-y-4">
            {/* Display Name */}
            <div className="space-y-1.5">
              <label htmlFor="dispName" className="text-xs font-semibold text-navy-deep">
                Profile Name
              </label>
              <input
                type="text"
                id="dispName"
                disabled // read-only in simulation/fallback for mock display
                value={displayName}
                className="w-full rounded-xl border border-border bg-gray-50 px-4 py-2 text-sm focus:outline-none cursor-not-allowed text-muted-foreground"
              />
            </div>

            {/* Change Password */}
            <div className="space-y-1.5 pt-2 border-t">
              <label htmlFor="newPass" className="text-xs font-semibold text-navy-deep block">
                Update Administrator Password
              </label>
              <span className="text-[10px] text-muted-foreground block mb-2">
                Leave blank if you do not wish to change the login credentials.
              </span>
              <input
                type="password"
                id="newPass"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none mb-3"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full rounded-xl border border-border px-4 py-2 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSavingSecurity || !password}
              className="w-full rounded-xl bg-gold py-2.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSavingSecurity ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4" />
                  Update Credentials
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
