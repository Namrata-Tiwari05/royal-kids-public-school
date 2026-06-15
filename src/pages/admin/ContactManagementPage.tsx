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
} from "lucide-react";
import { contactService } from "@/services/contactService";
import { toast } from "sonner";

export function ContactManagementPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("desc"); // desc = newest, asc = oldest

  // Modal state
  const [viewMessage, setViewMessage] = useState<any | null>(null);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    try {
      const data = await contactService.getMessages();
      setMessages(data);
    } catch (error) {
      console.error("Error loading messages", error);
      toast.error("Failed to load contact messages");
    } finally {
      setLoading(false);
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

  // Filter and sort messages list
  const filteredMessages = messages
    .filter((m) => {
      const matchSearch =
        m.name?.toLowerCase().includes(search.toLowerCase()) ||
        m.email?.toLowerCase().includes(search.toLowerCase()) ||
        m.subject?.toLowerCase().includes(search.toLowerCase()) ||
        m.message?.toLowerCase().includes(search.toLowerCase());

      return matchSearch;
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
          <Mail className="h-5 w-5 text-gold" />
          Contact Messages Inbox ({filteredMessages.length})
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Read and manage inquiries sent through the public website's contact form.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search messages by sender, email, query..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border pl-10 pr-4 py-2.5 text-xs transition-all focus:border-gold focus:outline-none"
          />
        </div>

        {/* Sort option */}
        <div className="w-full sm:w-auto flex items-center justify-end">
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

      {/* Table Data */}
      {loading ? (
        <div className="flex h-60 items-center justify-center bg-white border rounded-2xl">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="py-20 text-center text-sm text-muted-foreground bg-white border border-dashed rounded-2xl">
          No contact messages found.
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
                  <th className="px-6 py-4">Received On</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-navy-deep/80">
                {filteredMessages.map((msg) => (
                  <tr key={msg.id} className="hover:bg-ivory/15 transition-colors">
                    <td className="px-6 py-4 font-semibold text-navy-deep">{msg.name}</td>
                    <td className="px-6 py-4">{msg.email}</td>
                    <td className="px-6 py-4 truncate max-w-[180px]">
                      <span className="font-medium text-navy-deep">
                        {msg.subject || "General Inquiry"}
                      </span>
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
                        onClick={() => setViewMessage(msg)}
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
              className="fixed inset-0 m-auto max-w-lg h-fit max-h-[90vh] bg-white border rounded-3xl p-6 md:p-8 z-50 overflow-y-auto shadow-2xl space-y-6"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-gold" />
                  <h3 className="font-display text-lg font-bold text-navy-deep">Read Message</h3>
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
                {/* Sender Info */}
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
                      className="text-navy-deep hover:underline mt-1 block"
                    >
                      {viewMessage.email}
                    </a>
                  </div>
                </div>

                {/* Subject */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <Bookmark className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Subject
                    </span>
                    <strong className="text-sm font-semibold text-navy-deep block mt-0.5">
                      {viewMessage.subject || "General Inquiry"}
                    </strong>
                  </div>
                </div>

                {/* Received date */}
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

                {/* Message Body */}
                <div className="bg-ivory/30 p-4 rounded-2xl border flex items-start gap-3.5">
                  <MessageSquare className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div className="w-full text-left">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                      Message Content
                    </span>
                    <p className="mt-2 text-navy-deep/80 leading-relaxed bg-white p-4 rounded-xl border max-h-52 overflow-y-auto whitespace-pre-wrap">
                      {viewMessage.message}
                    </p>
                  </div>
                </div>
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
