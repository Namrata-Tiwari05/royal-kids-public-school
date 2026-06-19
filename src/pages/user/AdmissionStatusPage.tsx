import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  PlayCircle,
  Loader2,
  AlertCircle,
  Calendar,
  FileText,
  User,
  BookOpen,
  Mail,
  Phone,
} from "lucide-react";
import { authService } from "@/services/authService";
import { admissionService } from "@/services/admissionService";
import { toast } from "sonner";

interface Step {
  name: string;
  status: "completed" | "current" | "pending";
  date: string;
}

interface AdmissionData {
  status: string;
  submittedDate: string;
  notes: string;
  steps: Step[];
}

export function AdmissionStatusPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdmissionData | null>(null);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  // Form States for new inquiry submission
  const [childName, setChildName] = useState("");
  const [grade, setGrade] = useState("Pre-Nursery");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const grades = [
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

  const fetchData = async () => {
    try {
      const user = authService.getCurrentUser();
      if (user) {
        const [statusObj, inquiriesList, userProfile] = await Promise.all([
          admissionService.getUserAdmissionStatus(user.uid),
          admissionService.getUserAdmissions(user.uid),
          admissionService.getUserProfile(user.uid),
        ]);
        setData(statusObj as AdmissionData | null);
        setInquiries(inquiriesList);
        setProfile(userProfile);
      }
    } catch (error) {
      console.error("Failed to load admission status or inquiries", error);
      toast.error("Failed to load admission details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = authService.getCurrentUser();
    if (!user) {
      toast.error("You must be logged in to submit an inquiry.");
      return;
    }

    if (!childName.trim()) {
      toast.error("Please enter your child's full name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const admissionData = {
        parentName: profile?.parentName || user.displayName || "Parent",
        childName: childName.trim(),
        grade: grade,
        phone: profile?.phone || user.phone || "",
        email: user.email || "",
        message: message.trim(),
        userId: user.uid,
      };

      // 1. Submit the inquiry globally for admin review
      await admissionService.addAdmission(admissionData);

      // 2. Initialize the user's progress timeline if not already done
      if (!data) {
        const statusData: AdmissionData = {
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
        };

        await admissionService.updateAdmissionStatusForUser(user.uid, statusData);
      }

      toast.success("Admissions enquiry submitted successfully!");
      setChildName("");
      setMessage("");
      await fetchData();
    } catch (error) {
      console.error("Failed to submit inquiry:", error);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDisplayStatusData = (): AdmissionData => {
    if (data) return data;
    
    // Default fallback timeline based on the first inquiry
    const firstInquiry = inquiries[inquiries.length - 1] || {};
    const submittedDateStr = firstInquiry.createdAt || new Date().toISOString();
    return {
      status: "Submitted",
      submittedDate: submittedDateStr,
      notes: "Your inquiry is submitted. The admissions coordinator will verify documents next.",
      steps: [
        {
          name: "Inquiry Submitted",
          status: "completed",
          date: new Date(submittedDateStr).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        },
        { name: "Document Verification", status: "current", date: "In Progress" },
        { name: "Principal Interaction", status: "pending", date: "Pending Schedule" },
        { name: "Fee Payment & Enrollment", status: "pending", date: "Pending Assessment" },
      ],
    };
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-navy-deep/60">Fetching admission progress...</p>
        </div>
      </div>
    );
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "submitted":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "under review":
        return "bg-gold/10 text-gold border-gold/20";
      case "approved":
        return "bg-navy-deep/5 text-navy-deep/80 border-navy-deep/15";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const hasInquiries = inquiries.length > 0;
  const displayStatus = hasInquiries ? getDisplayStatusData() : null;
  const user = authService.getCurrentUser();

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Admissions Inquiry Form always visible at the top */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm text-left"
      >
        <h2 className="font-display text-2xl font-bold text-navy-deep">
          Admission <span className="italic text-gradient-gold">Enquiry</span>
        </h2>
        <p className="text-xs text-navy-deep/60 mt-2 leading-relaxed">
          Welcome to the parent portal! Submit your child's details below to start the official
          admission process. Once submitted, you will be able to track your application status
          and timeline in real-time.
        </p>

        <form onSubmit={handleFormSubmit} className="mt-8 space-y-6">
          {/* Prefilled Parent Details */}
          <div className="bg-ivory/40 rounded-xl p-4 border border-border space-y-3.5">
            <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
              Parent Profile Info (Read-Only)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">
                  Full Name
                </span>
                <div className="flex items-center gap-2 text-xs font-semibold text-navy-deep">
                  <User className="h-3.5 w-3.5 text-gold" />
                  <span>{profile?.parentName || user?.displayName || "N/A"}</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">
                  Email Address
                </span>
                <div className="flex items-center gap-2 text-xs font-semibold text-navy-deep truncate">
                  <Mail className="h-3.5 w-3.5 text-gold" />
                  <span className="truncate">{user?.email || "N/A"}</span>
                </div>
              </div>
              {(profile?.phone || user?.phone) && (
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">
                    Mobile Number
                  </span>
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-deep">
                    <Phone className="h-3.5 w-3.5 text-gold" />
                    <span>{profile?.phone || user?.phone}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Child's Name */}
          <div className="space-y-1.5">
            <label htmlFor="childName" className="text-xs font-bold text-navy-deep/80 uppercase tracking-wider">
              Child's Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40" />
              <input
                type="text"
                id="childName"
                required
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="Enter child's full name"
                className="w-full rounded-xl border border-border bg-ivory/10 pl-11 pr-4 py-3 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Grade seeking */}
          <div className="space-y-1.5">
            <label htmlFor="grade" className="text-xs font-bold text-navy-deep/80 uppercase tracking-wider">
              Grade Seeking Admission *
            </label>
            <div className="relative">
              <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/40 z-10" />
              <select
                id="grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-xl border border-border bg-ivory/10 pl-11 pr-4 py-3 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none appearance-none cursor-pointer"
              >
                {grades.map((gr) => (
                  <option key={gr} value={gr}>
                    {gr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <label htmlFor="message" className="text-xs font-bold text-navy-deep/80 uppercase tracking-wider">
              Message / Queries (Optional)
            </label>
            <textarea
              id="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mention any academic preferences, special achievements or questions..."
              className="w-full rounded-xl border border-border bg-ivory/10 px-4 py-3 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-gold py-4 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-lg transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-navy-deep" />
                Submitting Inquiry...
              </>
            ) : (
              "Submit Inquiry"
            )}
          </button>
        </form>
      </motion.div>

      {/* 2. Below the form: render actual records + progress tracker only if inquiries exist */}
      {hasInquiries && displayStatus ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-8"
        >
          {/* Submitted Enquiries List */}
          <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm text-left">
            <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-6">
              Your Submitted Enquiries
            </h3>
            
            <div className="space-y-4">
              {inquiries.map((inq, idx) => (
                <div key={inq.id || idx} className="border border-border rounded-xl p-4 md:p-5 bg-ivory/20 hover:border-gold/30 hover:bg-ivory/30 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-navy-deep">{inq.childName}</span>
                        <span className="bg-gold/15 text-gold px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          {inq.grade}
                        </span>
                      </div>
                      <span className="text-[10px] text-navy/40 font-semibold block">
                        Submitted on {new Date(inq.createdAt || Date.now()).toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                  </div>
                  {inq.message && (
                    <div className="mt-3 bg-white border border-border/60 rounded-lg p-3 text-xs text-navy-deep/80 leading-relaxed italic">
                      "{inq.message}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Overview Card */}
          <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
            <div>
              <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                Current Status
              </span>
              <div className="flex items-center gap-3 mt-1">
                <h2 className="font-display text-xl md:text-2xl font-bold text-navy-deep">
                  Application is <span className="italic">{displayStatus.status}</span>
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(displayStatus.status)}`}
                >
                  {displayStatus.status}
                </span>
              </div>
              <p className="text-xs text-navy-deep/60 mt-2 leading-relaxed">{displayStatus.notes}</p>
            </div>

            <div className="bg-ivory border border-border rounded-xl p-4 md:w-64 text-left shrink-0">
              <div className="flex items-center gap-2 text-gold mb-1.5">
                <Calendar className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Inquiry Date</span>
              </div>
              <p className="text-sm font-semibold text-navy-deep">
                {new Date(displayStatus.submittedDate).toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Visual Timeline Section */}
          <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm text-left">
            <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-6">
              Step-by-Step Progress Timeline
            </h3>

            <div className="relative pl-6 md:pl-8 border-l border-dashed border-border/80 space-y-8 py-2">
              {displayStatus.steps.map((step, index) => {
                const isCompleted = step.status === "completed";
                const isCurrent = step.status === "current";

                return (
                  <div key={index} className="relative">
                    {/* Node icon placement */}
                    <div className="absolute -left-[37px] md:-left-[45px] top-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm border z-10">
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500 fill-green-50" />
                      ) : isCurrent ? (
                        <PlayCircle className="h-5 w-5 text-gold fill-gold-soft/10 animate-pulse" />
                      ) : (
                        <Clock className="h-4 w-4 text-navy/30" />
                      )}
                    </div>

                    {/* Node contents */}
                    <div>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1">
                        <h4
                          className={`text-sm font-bold ${
                            isCompleted ? "text-navy-deep" : isCurrent ? "text-gold" : "text-navy/50"
                          }`}
                        >
                          {step.name}
                        </h4>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isCompleted
                              ? "text-navy/50"
                              : isCurrent
                                ? "text-gold/90 font-semibold"
                                : "text-navy/30"
                          }`}
                        >
                          {step.date}
                        </span>
                      </div>
                      <p className="text-xs text-navy-deep/60 mt-1 leading-relaxed max-w-xl">
                        {index === 0 &&
                          "Your online registration form and primary documentation were verified in our student base."}
                        {index === 1 &&
                          "Admissions team is cross-checking marks transcripts, birth credentials, and residential proofs."}
                        {index === 2 &&
                          "A friendly virtual/physical counseling session with the candidate and parents to align expectations."}
                        {index === 3 &&
                          "Upon approvals, complete the fee invoice payment online to lock the classroom seat."}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Advisory Note */}
          <div className="bg-navy-deep text-white border border-white/10 rounded-2xl p-6 shadow-md text-left flex gap-4 items-start">
            <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-gold shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold font-display text-white">
                Admissions Document Checklist
              </h4>
              <p className="text-[11px] text-white/70 leading-relaxed">
                Please ensure you have scanned copies of the student's Birth Certificate, Transfer
                Certificate (if applicable), previous Grade transcript report card, and two
                passport-sized photographs ready. You might be asked to present originals during the
                principal interaction phase.
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm text-center py-10"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-gold mb-3" />
          <h3 className="font-display font-semibold text-navy-deep text-sm">No Enquiries Found</h3>
          <p className="text-xs text-navy-deep/60 mt-1 max-w-xs mx-auto">
            You haven't submitted any admission enquiries yet. Please fill out and submit the form above to begin the process.
          </p>
        </motion.div>
      )}
    </div>
  );
}
