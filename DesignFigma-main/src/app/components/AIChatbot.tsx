import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Mic, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useNavigate } from "react-router";
import { properties } from "../data/mockData";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  cards?: typeof properties;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome",
    role: "ai",
    text: "Hi there! 👋 I'm your LocalVibe AI Assistant. Tell me where you'd like to go, your dates, and how many guests — I'll find the perfect stay for you!",
  },
];

const AI_RESPONSES: Record<string, Message> = {
  dalat: {
    id: "r1",
    role: "ai",
    text: "Great choice! 🌿 Da Lat is magical — cool weather, pine forests, and beautiful flower gardens. Here are some top picks for 4 guests:",
    cards: properties.filter((p) => p.id === "2" || p.id === "1" || p.id === "5"),
  },
  bali: {
    id: "r2",
    role: "ai",
    text: "Bali is absolutely stunning! 🌺 Here are some amazing villas with private pools that your group will love:",
    cards: properties.filter((p) => p.id === "1" || p.id === "3" || p.id === "6"),
  },
  beach: {
    id: "r3",
    role: "ai",
    text: "Looking for a beach getaway? 🏖️ Here are our top beachfront properties with amazing ocean views:",
    cards: properties.filter((p) => p.id === "3" || p.id === "5" || p.id === "4"),
  },
};

export function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    const lower = input.toLowerCase();
    const responseKey = lower.includes("dalat") || lower.includes("đà lạt") || lower.includes("da lat")
      ? "dalat"
      : lower.includes("bali")
      ? "bali"
      : lower.includes("beach") || lower.includes("phú quốc") || lower.includes("biển")
      ? "beach"
      : null;

    setTimeout(() => {
      setTyping(false);
      const aiResponse: Message = responseKey
        ? { ...AI_RESPONSES[responseKey], id: Date.now().toString() }
        : {
            id: Date.now().toString(),
            role: "ai",
            text: "Sounds interesting! I can help with that. 🔍 Try asking about destinations like Da Lat, Bali, Phú Quốc, Hội An, or Hạ Long Bay and I'll find perfect stays for you!",
          };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1400);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open AI Chatbot"
      >
        <Sparkles className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[400px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{ maxHeight: "80vh", height: 560 }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF5A5F] to-[#FF385C] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white text-sm" style={{ fontWeight: 700 }}>LocalVibe AI Assistant</p>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                    <p className="text-white/80 text-xs">Online & ready to help</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F9FAFB]">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                  {msg.role === "ai" && (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] flex items-center justify-center flex-shrink-0 mt-1">
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2`}>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                        ${msg.role === "user"
                          ? "bg-[#FF5A5F] text-white rounded-tr-sm"
                          : "bg-white text-[#1F2937] rounded-tl-sm shadow-sm"
                        }`}
                    >
                      {msg.text}
                    </div>
                    {/* Embedded Property Cards */}
                    {msg.cards && (
                      <div className="flex gap-3 overflow-x-auto pb-2 w-full" style={{ scrollbarWidth: "none" }}>
                        {msg.cards.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => { navigate(`/property/${p.id}`); setOpen(false); }}
                            className="flex-shrink-0 w-44 bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow text-left border border-[#E5E7EB]"
                          >
                            <ImageWithFallback
                              src={p.images[0]}
                              alt={p.title}
                              className="w-full h-28 object-cover"
                            />
                            <div className="p-2.5">
                              <p className="text-xs text-[#1F2937] line-clamp-2" style={{ fontWeight: 600 }}>{p.title}</p>
                              <p className="text-xs text-[#FF5A5F] mt-1" style={{ fontWeight: 700 }}>${p.pricePerNight}/night</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-sm shadow-sm px-4 py-3 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggested Prompts */}
            <div className="px-4 py-2 bg-white border-t border-[#E5E7EB] flex gap-2 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
              {["Villa in Da Lat for 4", "Beach in Phú Quốc", "Bali pool villa"].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); }}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full border border-[#E5E7EB] text-xs text-[#6B7280] hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-colors whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-4 py-3 bg-white border-t border-[#E5E7EB] flex items-center gap-2">
              <button className="text-[#6B7280] hover:text-[#FF5A5F] transition-colors flex-shrink-0">
                <Mic className="w-5 h-5" />
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask me anything about travel..."
                className="flex-1 text-sm text-[#1F2937] outline-none bg-transparent placeholder-[#9CA3AF]"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-full bg-[#FF5A5F] disabled:bg-[#E5E7EB] text-white flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
