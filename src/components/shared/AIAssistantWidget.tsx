import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, Loader2, User } from "lucide-react";

interface Message {
  sender: "bot" | "user";
  text: string;
  timestamp: Date;
}

export function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hello! I am the Royal Kids AI Assistant. How can I help you today? You can ask me about Admissions, Campus Facilities, STEAM Academics, Board Results, Fees, or School timings.",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const getBotResponse = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes("admission")) {
      return "Admissions for the current academic year are open! You can submit an inquiry through the website admissions page, or monitor your registration status on this dashboard under 'Admission Status'. The standard process involves document verification, a friendly interaction with the Principal, and fee payment. For inquiries, email admissions@royalkids.edu.";
    }
    if (
      q.includes("facilit") ||
      q.includes("campus") ||
      q.includes("lab") ||
      q.includes("pool") ||
      q.includes("sports")
    ) {
      return "Royal Kids boasts a world-class premium campus featuring high-tech STEAM Labs, Robotics Hub, an extensive Digital Library, an indoor swimming pool, multi-sport turf arena, and audio-visual seminar rooms. We prioritize safe, stimulating environments for children to explore.";
    }
    if (
      q.includes("steam") ||
      q.includes("academic") ||
      q.includes("curriculum") ||
      q.includes("syllabus") ||
      q.includes("classes")
    ) {
      return "We offer an integrated CBSE curriculum enriched with high-quality STEAM modules. Students receive hands-on coding classes, robotics training, public speaking workshops, and rich extracurricular projects alongside standard core subjects.";
    }
    if (q.includes("result") || q.includes("board") || q.includes("score") || q.includes("exam")) {
      return "We boast a 100% board examination pass rate year-on-year. In our last session, our top scorer achieved an aggregate of 98.4%, with over 40% of the graduating batch scoring above 90%.";
    }
    if (
      q.includes("contact") ||
      q.includes("phone") ||
      q.includes("email") ||
      q.includes("number")
    ) {
      return "You can reach the administration desk via email at info@royalkids.edu or by calling +91 98765 43210. Our office hours are Monday to Saturday, 8:00 AM – 3:30 PM.";
    }
    if (q.includes("fee") || q.includes("cost") || q.includes("pay")) {
      return "Tuition and transport fees are invoiced quarterly. For detailed fee structures matching specific grades, please consult the 'School Info' tab or send a query using the 'Contact School' form on this dashboard, and our accounts representative will get in touch.";
    }
    if (
      q.includes("timing") ||
      q.includes("time") ||
      q.includes("hours") ||
      q.includes("schedule")
    ) {
      return "School office hours are 8:00 AM – 3:30 PM. For students: Pre-Primary classes run 8:30 AM – 1:30 PM. Classes 1 to 12 run 8:00 AM – 2:45 PM.";
    }
    if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
      return "Hello there! How can I help you today? Ask me about Admissions, Facilities, STEAM Academics, Board Results, Fees, or School timings!";
    }
    if (q.includes("thank") || q.includes("thanks")) {
      return "You are very welcome! Let me know if there's anything else I can do to assist you.";
    }

    return "Thank you for asking! I'm best at responding to queries regarding Admissions, Campus Facilities, STEAM Academics, Board Results, Fees, and School Timings. Could you please specify one of these topics?";
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessageText = input;
    setInput("");

    // Add user message
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userMessageText, timestamp: new Date() },
    ]);

    // Trigger typing state
    setIsTyping(true);

    // Simulate luxury AI response delay
    setTimeout(
      () => {
        setIsTyping(false);
        const reply = getBotResponse(userMessageText);
        setMessages((prev) => [...prev, { sender: "bot", text: reply, timestamp: new Date() }]);
      },
      1000 + Math.random() * 800,
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 rounded-full bg-gold text-navy-deep flex items-center justify-center shadow-[0_8px_30px_rgba(251,191,36,0.4)] border border-gold-soft cursor-pointer relative"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <MessageSquare className="h-6 w-6" />
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] text-white font-bold items-center justify-center">
                  1
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="absolute bottom-16 right-0 w-[calc(100vw-32px)] sm:w-[350px] md:w-[400px] h-[500px] max-h-[calc(100vh-100px)] bg-white border border-border shadow-2xl rounded-2xl overflow-hidden flex flex-col z-50"
          >
            {/* Chat Header */}
            <div className="bg-navy-deep text-white px-5 py-4 flex items-center gap-3 border-b border-white/10">
              <div className="h-8 w-8 rounded-full border border-gold/30 bg-gold/15 flex items-center justify-center text-gold shadow-md">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-sm font-bold font-display tracking-wide text-white">
                  RKPS Digital Assistant
                </h3>
                <span className="text-[10px] text-gold-soft uppercase tracking-wider font-semibold">
                  Online | Instant Replies
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-ivory/30">
              {messages.map((msg, index) => {
                const isBot = msg.sender === "bot";
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
                  >
                    {isBot && (
                      <div className="h-7 w-7 rounded-full bg-gold/10 border border-gold/25 text-gold flex items-center justify-center shrink-0 text-xs">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm text-left ${
                        isBot
                          ? "bg-white border border-border text-navy-deep rounded-tl-none"
                          : "bg-gold text-navy-deep font-medium rounded-tr-none"
                      }`}
                    >
                      {msg.text}
                      <div
                        className={`text-[9px] mt-1 text-right ${
                          isBot ? "text-navy/40" : "text-navy-deep/60"
                        }`}
                      >
                        {msg.timestamp.toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                    {!isBot && (
                      <div className="h-7 w-7 rounded-full bg-navy/10 border border-navy/20 text-navy flex items-center justify-center shrink-0 text-xs font-bold uppercase">
                        <User className="h-3.5 w-3.5 text-navy-deep" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing simulation */}
              {isTyping && (
                <div className="flex items-start gap-2.5 justify-start">
                  <div className="h-7 w-7 rounded-full bg-gold/10 border border-gold/25 text-gold flex items-center justify-center shrink-0 text-xs animate-pulse">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="bg-white border border-border text-navy-deep rounded-2xl rounded-tl-none px-4 py-3 text-xs shadow-sm flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                    <span className="text-[10px] text-navy/50 font-medium tracking-wide">
                      AI is typing...
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-border bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about admissions, fees, timings..."
                className="flex-1 rounded-full border border-border px-4 py-2.5 text-xs focus:outline-none focus:border-gold placeholder-navy/40 bg-ivory/20"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-9 w-9 rounded-full bg-gold text-navy-deep flex items-center justify-center shadow-md disabled:opacity-40 transition-opacity shrink-0 cursor-pointer hover:bg-gold-soft"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
