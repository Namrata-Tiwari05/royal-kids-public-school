import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Search,
  Trash2,
  Eye,
  Loader2,
  X,
  Calendar,
  User,
  MessageSquare,
  Bookmark,
  RefreshCw,
  CheckCircle,
  Clock,
  Send,
} from "lucide-react";
import { contactService, ContactMessage } from "@/services/contactService";
import { toast } from "sonner";

export function ContactManagementPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [hasMore, setHasMore] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("desc"); // desc = newest, asc = oldest
  const [statusFilter, setStatusFilter] = useState("all"); // all, pending, replied

  // Modal state
  const [viewMessage, setViewMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    loadMessages(true);
  }, []);

  async function loadMessages(reset = false) {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const pageSize = 10;
      const res = await contactService.getMessagesPaginated(pageSize, reset ? null : lastDoc);

      if (reset) {
        setMessages(res.items as ContactMessage[]);
      } else {
        setMessages((prev) => [...prev, ...res.items] as ContactMessage[]);
      }

      setLastDoc(res.lastDoc);
      setHasMore(res.items.length === pageSize);
    } catch (error) {
      console.error("Error loading messages", error);
      toast.error("Failed to load contact messages");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      await contactService.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success("Message deleted successfully");
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete message");
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewMessage || !replyText.trim()) {
      toast.error("Reply text cannot be empty");
      return;
    }

    setIsReplying(true);
    const toastId = toast.loading("Saving reply details...");

    try {
      const replyResult = await contactService.replyToMessage(viewMessage.id, replyText);

      // Update local state
      setMessages((prev) =>
        prev.map((m) => (m.id === viewMessage.id ? { ...m, ...replyResult } : m))
      );

      // Update currently viewed message modal state
      setViewMessage((prev) => (prev ? { ...prev, ...replyResult } : null));

      toast.success("Reply recorded in system!", { id: toastId });

      // Trigger mailto link for sending the email
      const emailSubject = encodeURIComponent(`Re: ${viewMessage.subject || "General Inquiry"}`);
      const emailBody = encodeURIComponent(
        `Hi ${viewMessage.name},\n\n${replyText}\n\nBest regards,\nRoyal Kids Public School`
      );
      window.open(`mailto:${viewMessage.email}?subject=${emailSubject}&body=${emailBody}`);

      setReplyText("");
    } catch (error) {
      console.error("Reply failed", error);
      toast.error("Failed to record reply details", { id: toastId });
    } finally {
      setIsReplying(false);
    }
  };

  // Filter and sort messages list
  const filteredMessages = messages
    .filter((m) => {
      const matchSearch =
        m.name?.toLowerCase().includes(search.toLowerCase()) ||
        m.email?.toLowerCase().includes(search.toLowerCase()) ||
        m.subject?.toLowerCase().includes(search.toLowerCase()) ||
        m.message?.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "pending" && m.status === "pending") ||
        (statusFilter === "replied" && m.status === "replied");

      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
    });

  const handleOpenReader = (msg: ContactMessage) => {
    setViewMessage(msg);
    setReplyText("");
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-navy-deep flex items-center gap-2">
            <Mail className="h-5 w-5 text-gold" />
            Contact Messages Inbox ({filteredMessages.length})
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Read and manage inquiries sent through the public website's contact form.
          </p>
        </div>
        <button
          onClick={() => loadMessages(true)}
          className="p-2 border hover:bg-ivory rounded-xl text-navy-deep cursor-pointer"
          title="Refresh Messages"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search messages by sender, email, query..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border pl-10 pr-4 py-2.5 text-xs transition-all focus:border-gold focus:outline-none"
          />
        </div>

        {/* Filters */}
        <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3.5 justify-end">
          {/* Status filter */}
          <div className="w-full sm:w-auto flex items-center gap-2">
            <span className="text-[10px] font-bold text-muted-foreground uppercase shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none w-full sm:w-auto"
            >
              <option value="all">All Messages</option>
              <option value="pending">Pending</option>
              <option value="replied">Replied</option>
            </select>
          </div>

          {/* Sort option */}
          <div className="w-full sm:w-auto flex items-center gap-2">
            <span className="text-[10px] font-bold text-muted-foreground uppercase shrink-0">Sort:</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-xl border border-border px-3 py-2 text-xs bg-white focus:border-gold focus:outline-none w-full sm:w-auto"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Data */}
      {loading ? (
        <div className="flex h-60 items-center justify-center bg-white border rounded-2xl">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
          No contact messages found matching criteria.
        </div>
      ) : (
        <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-ivory/50 border-b border-border font-semibold text-navy-deep uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Sender</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Received On</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-navy-deep/80">
                {filteredMessages.map((msg) => (
                  <tr key={msg.id} className="hover:bg-ivory/15 transition-colors">
                    <td className="px-6 py-4 font-semibold text-navy-deep">{msg.name}</td>
                    <td className="px-6 py-4">{msg.email}</td>
                    <td className="px-6 py-4 truncate max-w-45">
                      <span className="font-medium text-navy-deep">
                        {msg.subject || "General Inquiry"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {msg.status === "replied" ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold text-[10px] uppercase">
                          <CheckCircle className="h-3 w-3" /> Replied
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full border border-amber-200 font-semibold text-[10px] uppercase">
                          <Clock className="h-3 w-3 animate-pulse" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(msg.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-right space-x-3.5">
                      <button
                        onClick={() => handleOpenReader(msg)}
                        className="inline-flex items-center gap-1 text-navy hover:text-gold font-semibold cursor-pointer"
                        title="Read message"
                      >
                        <Eye className="h-4 w-4" />
                        Read
                      </button>
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold cursor-pointer"
                        title="Delete message"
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

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center py-4 border-t border-border bg-ivory/10">
              <button
                onClick={() => loadMessages(false)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-navy/15 bg-white px-5 py-2 text-xs font-bold text-navy-deep hover:bg-ivory hover:shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                    Loading...
                  </>
                ) : (
                  "Load More Messages"
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Message Reader Modal */}
      <AnimatePresence>
        {viewMessage && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewMessage(null)}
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
                  <Mail className="h-5 w-5 text-gold" />
                  <h3 className="font-display text-lg font-bold text-navy-deep">Read Inquiry</h3>
                </div>
                <button
                  onClick={() => setViewMessage(null)}
                  className="p-1.5 rounded-lg border hover:bg-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Data Cards grid */}
              <div className="space-y-4 text-xs">
                {/* Sender Info & Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                    <User className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Sender Info
                      </span>
                      <strong className="text-sm font-semibold text-navy-deep block mt-0.5">
                        {viewMessage.name}
                      </strong>
                      <a
                        href={`mailto:${viewMessage.email}`}
                        className="text-navy-deep hover:underline mt-1 block font-medium"
                      >
                        {viewMessage.email}
                      </a>
                    </div>
                  </div>

                  <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                    <Bookmark className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Inquiry Status
                      </span>
                      <div className="mt-1">
                        {viewMessage.status === "replied" ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold text-[10px] uppercase">
                            <CheckCircle className="h-3 w-3" /> Replied
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full border border-amber-200 font-semibold text-[10px] uppercase">
                            <Clock className="h-3 w-3" /> Pending Reply
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subject & Received Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                    <Bookmark className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Subject
                      </span>
                      <strong className="text-xs font-semibold text-navy-deep block mt-0.5">
                        {viewMessage.subject || "General Inquiry"}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                    <Calendar className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                        Received On
                      </span>
                      <span className="font-semibold text-navy-deep block mt-0.5">
                        {new Date(viewMessage.createdAt).toLocaleString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message Body */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <MessageSquare className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div className="w-full text-left">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Message Content
                    </span>
                    <p className="mt-2 text-navy-deep/80 leading-relaxed bg-white p-4 rounded-xl border max-h-40 overflow-y-auto whitespace-pre-wrap">
                      {viewMessage.message}
                    </p>
                  </div>
                </div>

                {/* Reply section */}
                {viewMessage.status === "replied" ? (
                  <div className="bg-emerald-50/30 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3.5">
                    <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="w-full text-left">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                        Saved Reply Details
                      </span>
                      <span className="text-[9px] text-muted-foreground block mt-0.5">
                        Replied by {viewMessage.repliedBy || "admin"} on {viewMessage.repliedAt && new Date(viewMessage.repliedAt).toLocaleString()}
                      </span>
                      <p className="mt-2 text-navy-deep/80 leading-relaxed bg-white p-4 rounded-xl border border-emerald-100 max-h-40 overflow-y-auto whitespace-pre-wrap">
                        {viewMessage.replyText}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSendReply} className="space-y-2 text-left">
                    <label htmlFor="replyArea" className="text-[10px] uppercase font-bold text-navy-deep block">
                      Draft Response Email
                    </label>
                    <textarea
                      id="replyArea"
                      rows={4}
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your email response here..."
                      className="w-full rounded-xl border border-border px-4 py-3 text-xs focus:border-gold focus:outline-none resize-none"
                    />
                    <button
                      type="submit"
                      disabled={isReplying}
                      className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-navy-deep hover:bg-gold-soft hover:shadow-md transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    >
                      {isReplying ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          Send &amp; Record Reply
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Actions Footer */}
              <div className="border-t pt-4 flex justify-between gap-4">
                <button
                  onClick={() => {
                    handleDelete(viewMessage.id);
                    setViewMessage(null);
                  }}
                  className="rounded-xl border border-red-200 hover:border-red-500 bg-transparent text-red-600 hover:bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  Delete Message
                </button>
                <button
                  onClick={() => setViewMessage(null)}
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
