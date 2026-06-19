import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Search,
  Trash2,
  Eye,
  Loader2,
  X,
  Calendar,
  User,
  Mail,
  Phone,
  MessageSquare,
  SlidersHorizontal,
} from "lucide-react";
import { admissionService } from "@/services/admissionService";
import { toast } from "sonner";

export function AdmissionsManagementPage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("All");
  const [sortOrder, setSortOrder] = useState("desc"); // desc = newest, asc = oldest

  // Modal state
  const [viewItem, setViewItem] = useState<any | null>(null);

  // Parent Portal lookup states
  const [parentUser, setParentUser] = useState<any | null>(null);
  const [checkingPortal, setCheckingPortal] = useState(false);
  const [admissionStatus, setAdmissionStatus] = useState<any | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const grades = [
    "All",
    "Pre-Nursery",
    "Nursery",
    "LKG",
    "UKG",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Grade 4",
    "Grade 5",
    "Grade 6",
    "Grade 7",
    "Grade 8",
  ];

  useEffect(() => {
    loadAdmissions();
  }, []);

  useEffect(() => {
    if (viewItem) {
      checkParentPortal(viewItem.email);
    } else {
      setParentUser(null);
      setAdmissionStatus(null);
    }
  }, [viewItem]);

  async function checkParentPortal(email: string) {
    setCheckingPortal(true);
    try {
      const userObj = await admissionService.findUserByEmail(email);
      if (userObj) {
        setParentUser(userObj);
        const statusObj = await admissionService.getUserAdmissionStatus(userObj.uid);
        setAdmissionStatus(
          statusObj || {
            status: "Submitted",
            submittedDate: new Date().toISOString(),
            notes: "Your inquiry is submitted. The admissions coordinator will verify documents next.",
            steps: [
              {
                name: "Inquiry Submitted",
                status: "completed",
                date: new Date().toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }),
              },
              { name: "Document Verification", status: "current", date: "In Progress" },
              { name: "Principal Interaction", status: "pending", date: "Pending Schedule" },
              { name: "Fee Payment & Enrollment", status: "pending", date: "Pending Assessment" },
            ],
          }
        );
      } else {
        setParentUser(null);
        setAdmissionStatus(null);
      }
    } catch (error) {
      console.error("Error checking parent portal", error);
    } finally {
      setCheckingPortal(false);
    }
  }

  const handleSaveAdmissionStatus = async () => {
    if (!parentUser || !admissionStatus) return;

    setSavingStatus(true);
    const toastId = toast.loading("Updating parent portal timeline...");
    try {
      await admissionService.updateAdmissionStatusForUser(parentUser.uid, admissionStatus);
      toast.success("Progress timeline updated successfully!", { id: toastId });
    } catch (error: any) {
      console.error("Failed to update status", error);
      toast.error(`Failed to update status timeline: ${error.message || error}`, { id: toastId });
    } finally {
      setSavingStatus(false);
    }
  };

  async function loadAdmissions() {
    try {
      const data = await admissionService.getAdmissions();
      setAdmissions(data);
    } catch (error) {
      console.error("Error loading admissions", error);
      toast.error("Failed to load admissions enquiries");
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) {
      return;
    }

    try {
      await admissionService.deleteAdmission(id);
      setAdmissions((prev) => prev.filter((a) => a.id !== id));
      toast.success("Enquiry deleted successfully");
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete enquiry");
    }
  };

  // Filter and sort the admissions list
  const filteredAdmissions = admissions
    .filter((a) => {
      const matchSearch =
        a.childName?.toLowerCase().includes(search.toLowerCase()) ||
        a.parentName?.toLowerCase().includes(search.toLowerCase()) ||
        a.email?.toLowerCase().includes(search.toLowerCase()) ||
        a.phone?.includes(search);

      const matchGrade = selectedGrade === "All" || a.grade === selectedGrade;

      return matchSearch && matchGrade;
    })
    .sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
    });

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-gold" />
          Admissions Enquiries Registry ({filteredAdmissions.length})
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Review and manage submitted online admission enquiry applications.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by student, parent, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border pl-10 pr-4 py-2.5 text-xs transition-all focus:border-gold focus:outline-none"
          />
        </div>

        {/* Filters dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <SlidersHorizontal className="h-4.5 w-4.5 text-gold shrink-0" />
            Filters:
          </div>

          {/* Grade Seeking */}
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none"
          >
            {grades.map((gr) => (
              <option key={gr} value={gr}>
                {gr === "All" ? "All Grades" : gr}
              </option>
            ))}
          </select>

          {/* Date Sort */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Table Data */}
      {loading ? (
        <div className="flex h-60 items-center justify-center bg-white border rounded-2xl">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : filteredAdmissions.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
          No admission enquiries matched the query filters.
        </div>
      ) : (
        <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-ivory/50 border-b border-border font-semibold text-navy-deep uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Parent</th>
                  <th className="px-6 py-4">Grade</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Submission Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-navy-deep/80">
                {filteredAdmissions.map((adm) => (
                  <tr key={adm.id} className="hover:bg-ivory/15 transition-colors">
                    <td className="px-6 py-4 font-semibold text-navy-deep">{adm.childName}</td>
                    <td className="px-6 py-4">{adm.parentName}</td>
                    <td className="px-6 py-4">
                      <span className="bg-gold/10 text-gold px-2.5 py-0.5 rounded-full font-semibold">
                        {adm.grade}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">{adm.phone}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(adm.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-right space-x-3.5">
                      <button
                        onClick={() => setViewItem(adm)}
                        className="inline-flex items-center gap-1 text-navy hover:text-gold font-semibold cursor-pointer"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(adm.id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                        title="Delete application"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details View Modal */}
      <AnimatePresence>
        {viewItem && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewItem(null)}
              className="fixed inset-0 bg-black z-40"
            />
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="fixed inset-0 m-auto max-w-xl h-fit max-h-[90vh] bg-white border rounded-3xl p-6 md:p-8 z-50 overflow-y-auto shadow-2xl space-y-6"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-gold" />
                  <h3 className="font-display text-lg font-bold text-navy-deep">Enquiry Details</h3>
                </div>
                <button
                  onClick={() => setViewItem(null)}
                  className="p-1.5 rounded-lg border hover:bg-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Data Cards grid */}
              <div className="space-y-4 text-xs">
                {/* Child Name & Grade */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <User className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Student Info
                    </span>
                    <strong className="text-sm font-semibold text-navy-deep block mt-0.5">
                      {viewItem.childName}
                    </strong>
                    <span className="mt-1 inline-block bg-gold/15 text-gold px-2.5 py-0.5 rounded-full font-semibold">
                      Applying for: {viewItem.grade}
                    </span>
                  </div>
                </div>

                {/* Parent Details */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <User className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Parent's Name
                    </span>
                    <strong className="text-sm font-semibold text-navy-deep block mt-0.5">
                      {viewItem.parentName}
                    </strong>
                  </div>
                </div>

                {/* Contact Coordinates */}
                <div className="bg-ivory/30 p-4 rounded-2xl border grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Phone
                      </span>
                      <a
                        href={`tel:${viewItem.phone}`}
                        className="font-semibold text-navy-deep hover:underline"
                      >
                        {viewItem.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <div className="overflow-hidden">
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Email
                      </span>
                      <a
                        href={`mailto:${viewItem.email}`}
                        className="font-semibold text-navy-deep hover:underline truncate block"
                      >
                        {viewItem.email}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Subm date */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <Calendar className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Submitted On
                    </span>
                    <span className="font-semibold text-navy-deep block mt-0.5">
                      {new Date(viewItem.createdAt).toLocaleString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* Message / Queries */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <MessageSquare className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div className="w-full text-left">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Queries / Message
                    </span>
                    <p className="mt-2 text-navy-deep/80 leading-relaxed bg-white p-3 rounded-xl border max-h-36 overflow-y-auto whitespace-pre-wrap">
                      {viewItem.message || "No queries or messages provided."}
                    </p>
                  </div>
                </div>

                {/* Parent Portal Integration & Admission Progress Timeline */}
                {checkingPortal ? (
                  <div className="flex justify-center p-6 border-t border-border mt-4">
                    <Loader2 className="h-5 w-5 animate-spin text-gold" />
                    <span className="text-xs text-navy-deep/60 ml-2">Checking Parent Portal...</span>
                  </div>
                ) : parentUser ? (
                  <div className="border-t border-border pt-4 mt-4 text-left space-y-4">
                    <h4 className="font-display text-sm font-bold text-navy-deep flex items-center gap-1.5">
                      <SlidersHorizontal className="h-4 w-4 text-gold" />
                      Admission Progress &amp; Parent Portal
                    </h4>
                    <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-3 text-[10px] text-emerald-800">
                      Parent Account Connected: <strong>{parentUser.name}</strong> ({parentUser.email})
                    </div>

                    {/* Overall Status & Notes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] font-bold text-navy-deep uppercase block">Overall Status</label>
                        <select
                          value={admissionStatus?.status || ""}
                          onChange={(e) => setAdmissionStatus({ ...admissionStatus, status: e.target.value })}
                          className="w-full rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none"
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Approved">Approved</option>
                          <option value="Declined">Declined</option>
                        </select>
                      </div>
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] font-bold text-navy-deep uppercase block">Submitted Date</label>
                        <input
                          type="text"
                          value={admissionStatus?.submittedDate || ""}
                          onChange={(e) => setAdmissionStatus({ ...admissionStatus, submittedDate: e.target.value })}
                          className="w-full rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] font-bold text-navy-deep uppercase block">Parent Dashboard Notification / Notes</label>
                      <textarea
                        rows={3}
                        value={admissionStatus?.notes || ""}
                        onChange={(e) => setAdmissionStatus({ ...admissionStatus, notes: e.target.value })}
                        className="w-full rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none resize-none"
                        placeholder="Inform parent about next steps..."
                      />
                    </div>

                    {/* Timeline Steps Editor */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-navy-deep uppercase block">Timeline Progress Steps</label>
                      <div className="space-y-2 border border-border rounded-xl p-3 bg-ivory/10 max-h-48 overflow-y-auto">
                        {admissionStatus?.steps?.map((step: any, idx: number) => (
                          <div key={idx} className="border-b pb-2 last:border-b-0 last:pb-0 text-left space-y-1.5">
                            <span className="text-[11px] font-semibold text-navy-deep">{step.name}</span>
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={step.status}
                                onChange={(e) => {
                                  const updatedSteps = [...admissionStatus.steps];
                                  updatedSteps[idx] = { ...step, status: e.target.value };
                                  setAdmissionStatus({ ...admissionStatus, steps: updatedSteps });
                                }}
                                className="rounded-lg border border-border px-2 py-1 text-[11px] bg-white focus:outline-none"
                              >
                                <option value="completed">Completed</option>
                                <option value="current">Current (In Progress)</option>
                                <option value="pending">Pending</option>
                              </select>
                              <input
                                type="text"
                                value={step.date}
                                onChange={(e) => {
                                  const updatedSteps = [...admissionStatus.steps];
                                  updatedSteps[idx] = { ...step, date: e.target.value };
                                  setAdmissionStatus({ ...admissionStatus, steps: updatedSteps });
                                }}
                                placeholder="e.g. Dec 12, 2026 / In Progress"
                                className="rounded-lg border border-border px-2 py-1 text-[11px] focus:outline-none"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleSaveAdmissionStatus}
                      disabled={savingStatus}
                      className="w-full rounded-xl bg-gold py-2.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {savingStatus ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving Progress...
                        </>
                      ) : (
                        "Save Progress Timeline"
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="border-t border-border pt-4 mt-4 text-left space-y-2">
                    <h4 className="font-display text-sm font-bold text-navy-deep flex items-center gap-1.5">
                      <SlidersHorizontal className="h-4.5 w-4.5 text-gold" />
                      Admission Progress &amp; Parent Portal
                    </h4>
                    <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 text-[10px] text-amber-800 leading-normal">
                      No Parent Portal account registered for <strong>{viewItem.email}</strong>. Progress timeline updates will be available once the parent registers.
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="border-t pt-4 flex justify-between gap-4">
                <button
                  onClick={() => {
                    handleDelete(viewItem.id);
                    setViewItem(null);
                  }}
                  className="rounded-xl border border-red-200 hover:border-red-500 bg-transparent text-red-600 hover:bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  Delete Enquiry
                </button>
                <button
                  onClick={() => setViewItem(null)}
                  className="rounded-xl bg-navy-deep text-white hover:bg-navy px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
