import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Send, Loader2, MessageSquare, Clock, User, AlertCircle } from "lucide-react";
import { authService } from "@/services/authService";
import { admissionService } from "@/services/admissionService";
import { contactService } from "@/services/contactService";
import { toast } from "sonner";

interface PastMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "pending" | "replied";
  createdAt: string;
  replyText?: string;
  repliedAt?: string;
  repliedBy?: string;
}

export function ContactSchoolPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pastMessages, setPastMessages] = useState<PastMessage[]>([]);

  // Active User session data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Form input fields
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const fetchPastMessages = async (userEmail: string) => {
    try {
      const allMsgs = await contactService.getMessages();
      // filter messages matching user email
      const filtered = allMsgs.filter(
        (m: any) => m.email?.toLowerCase() === userEmail.toLowerCase(),
      );
      setPastMessages(filtered);
    } catch (error) {
      console.error("Failed to load message history", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setEmail(user.email || "");
      setName(user.displayName || "Parent Account");

      // Fetch details from profile
      const getProfileDetails = async () => {
        try {
          const profile = await admissionService.getUserProfile(user.uid);
          if (profile) {
            setName(profile.parentName || profile.name || user.displayName || "");
            setPhone(profile.phone || "");
          }
          await fetchPastMessages(user.email || "");
        } catch (error) {
          console.error(error);
          setLoading(false);
        }
      };
      getProfileDetails();
    } else {
      setLoading(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please enter a subject and message");
      return;
    }

    setSubmitting(true);
    try {
      const messageData = {
        name,
        email,
        phone,
        subject,
        message,
      };

      const newMsg = await contactService.addMessage(messageData);

      // Update past messages list locally
      setPastMessages((prev) => [newMsg as PastMessage, ...prev]);

      // Clear form inputs
      setSubject("");
      setMessage("");

      toast.success("Inquiry message submitted to administration desk!");
    } catch (error) {
      toast.error("Failed to submit inquiry message");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
          <p className="text-sm text-navy-deep/60">Opening contact center...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 max-w-5xl mx-auto text-left"
    >
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Side: Submit Inquiry Form */}
        <div className="flex-1 bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-6 flex items-center gap-2">
            <Mail className="h-5 w-5 text-gold" />
            Send Official Message
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Sender Meta Info (Auto filled read-only) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 opacity-70">
                <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                  Sender Name
                </span>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-navy/40" />
                  <input
                    type="text"
                    disabled
                    value={name}
                    className="w-full rounded-xl border border-border bg-ivory/30 pl-9 pr-4 py-2 text-xs text-navy-deep font-semibold cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-1 opacity-70">
                <span className="text-[10px] uppercase text-navy/40 font-bold tracking-wider">
                  Sender Email
                </span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-navy/40" />
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full rounded-xl border border-border bg-ivory/30 pl-9 pr-4 py-2 text-xs text-navy-deep font-semibold cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Subject Input */}
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="subj"
                className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider"
              >
                Subject Topic
              </label>
              <input
                type="text"
                id="subj"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Inquiry regarding uniform distribution / fees receipt request"
                className="w-full rounded-xl border border-border bg-ivory/10 px-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none"
              />
            </div>

            {/* Message Details */}
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="msg"
                className="text-xs font-bold text-navy-deep/70 uppercase tracking-wider"
              >
                Message Details
              </label>
              <textarea
                id="msg"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please outline detailed instructions or queries here. Our coordinators will review and update you shortly."
                className="w-full rounded-xl border border-border bg-ivory/10 px-4 py-2.5 text-xs text-navy-deep font-medium transition-all focus:border-gold focus:outline-none resize-none"
              />
            </div>

            {/* Submit button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-navy-deep text-white hover:bg-navy hover:shadow-lg hover:shadow-navy/15 text-xs font-bold uppercase tracking-wider px-6 py-3 transition-all duration-300 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-gold" />
                    Sending Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 text-gold" />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Inquiry Logs History */}
        <div className="w-full lg:w-96 bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm flex flex-col h-[500px]">
          <h3 className="font-display text-lg font-bold text-navy-deep border-b border-border pb-3 mb-5 flex items-center gap-2 shrink-0">
            <MessageSquare className="h-5 w-5 text-gold" />
            Inquiry Log
          </h3>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            <AnimatePresence mode="popLayout">
              {pastMessages.length > 0 ? (
                pastMessages.map((msg) => (
                  <motion.div
                    layout
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`p-4 rounded-xl border transition-all duration-300 text-left space-y-3 ${
                      msg.status === "replied"
                        ? "bg-white border-emerald-500/20 shadow-[0_4px_20px_rgba(16,185,129,0.02)]"
                        : "bg-white border-border/80"
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className={`text-[9px] font-bold flex items-center gap-1.5 px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                        msg.status === "replied"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/20 animate-pulse"
                      }`}>
                        <Clock className="h-3 w-3" />
                        {msg.status === "replied" ? "Replied" : "Pending"}
                      </span>
                      <span className="text-[9px] text-navy/40 font-semibold">
                        {new Date(msg.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-navy-deep leading-snug">
                        {msg.subject}
                      </h4>
                      <p className="text-[10px] text-navy-deep/60 leading-relaxed mt-1 whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                    {msg.status === "replied" && msg.replyText && (
                      <div className="mt-2 bg-emerald-50/30 border border-emerald-100/60 rounded-xl p-3 text-[10px] text-navy-deep space-y-1">
                        <div className="flex items-center justify-between text-emerald-600 font-bold uppercase tracking-wider text-[8px] border-b border-emerald-100/40 pb-1 mb-1">
                          <span>Reply from Admin</span>
                          <span>
                            {msg.repliedAt &&
                              new Date(msg.repliedAt).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                              })}
                          </span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.replyText}</p>
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-navy/40 gap-2">
                  <AlertCircle className="h-8 w-8 text-navy/20" />
                  <p className="text-xs">No previous message history found.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
