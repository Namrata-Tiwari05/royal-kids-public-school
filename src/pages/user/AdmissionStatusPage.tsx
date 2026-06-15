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

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user) {
          const statusObj = await admissionService.getUserAdmissionStatus(user.uid);
          setData(statusObj);
        }
      } catch (error) {
        console.error("Failed to load admission status", error);
        toast.error("Failed to load admission details");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, []);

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

  if (!data) {
    return (
      <div className="bg-white border border-border rounded-2xl p-8 text-center max-w-md mx-auto space-y-4">
        <AlertCircle className="h-12 w-12 text-gold mx-auto" />
        <h3 className="font-display font-bold text-navy-deep text-lg">No Admission Record Found</h3>
        <p className="text-xs text-navy-deep/60 leading-relaxed">
          It looks like you haven't initiated an admission inquiry. Please contact our admissions
          team or submit an inquiry form on the main page.
        </p>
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Overview Card */}
      <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div>
          <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
            Current Status
          </span>
          <div className="flex items-center gap-3 mt-1">
            <h2 className="font-display text-xl md:text-2xl font-bold text-navy-deep">
              Application is <span className="italic">{data.status}</span>
            </h2>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(data.status)}`}
            >
              {data.status}
            </span>
          </div>
          <p className="text-xs text-navy-deep/60 mt-2 leading-relaxed">{data.notes}</p>
        </div>

        <div className="bg-ivory border border-border rounded-xl p-4 md:w-64 text-left shrink-0">
          <div className="flex items-center gap-2 text-gold mb-1.5">
            <Calendar className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Inquiry Date</span>
          </div>
          <p className="text-sm font-semibold text-navy-deep">
            {new Date(data.submittedDate).toLocaleDateString(undefined, {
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
          {data.steps.map((step, index) => {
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
  );
}
