import { Link } from "@tanstack/react-router";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getCompletedMissionCount, getDayTotalCalories } from "@/services/dietyuk-db";
import { askYukieAiServer } from "@/services/yukie-ai-server";
import {
  generateYukieAiReply,
  SUGGESTED_QUESTIONS,
  type ChatMessage,
} from "@/components/yukie/yukie-chat-engine";
import type { YukiePersonaId } from "@/types/dietyuk";

function renderCleanMessage(text: string) {
  const normalized = text
    .replace(/^[ \t]*[*-][ \t]+/gm, "• ")
    .replace(/(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g, "$1");

  const parts = normalized.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-inherit">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part.replace(/\*/g, "")}</span>;
  });
}

export function YukieView() {
  const { db, activeDay } = useDietYuk();

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      sender: "yukie",
      text: `Halo ${db.user.name || "Bestie"}! Aku Yukie AI Coach-mu. Target kalorimu ${db.user.dailyCalorieTarget ?? 1600} kkal/hari. Tanya apa saja soal menu diet, warteg, atau olahraga hari ini ya!`,
      timestamp: "Sekarang",
    },
  ]);

  const todayCalories = getDayTotalCalories(activeDay);
  const completedCount = getCompletedMissionCount(activeDay);
  const isBestiePlus = db.user.planTier === "bestie_plus";
  const selectedPersonaMeta = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const effectiveSelectedId: YukiePersonaId =
    !isBestiePlus && selectedPersonaMeta?.isVipOnly ? "bestie_suportif" : db.yukie.selectedPersona;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatMessages.length, chatLoading]);

  const sendChatMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const serverRes = await askYukieAiServer({
        data: {
          prompt: text,
          persona: effectiveSelectedId,
          userContext: {
            name: db.user.name || "Bestie",
            goal: db.user.goal,
            dietType: db.user.dietType,
            allergies: db.user.allergies,
            dailyCalorieTarget: db.user.dailyCalorieTarget,
            weightKg: db.user.weightKg,
            targetWeightKg: db.user.targetWeightKg,
            currentStreak: db.streak.currentStreak,
            completedCount,
            todayCalories,
          },
          history: chatMessages
            .filter((m) => m.id !== "welcome")
            .slice(-6)
            .map((m) => ({
              role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
              content: m.text,
            })),
        },
      });

      if (serverRes.ok && serverRes.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `y-${Date.now()}`,
            sender: "yukie",
            text: serverRes.reply,
            timestamp: new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
        return;
      }
    } catch {
      // Fallback ke engine lokal berbasis konteks profil
    } finally {
      setChatLoading(false);
    }

    const fallbackReply = generateYukieAiReply(text, effectiveSelectedId, db.user, {
      todayCalories,
      completedCount,
    });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `y-${Date.now()}`,
        sender: "yukie",
        text: fallbackReply.text,
        ...(fallbackReply.action ? { suggestedAction: fallbackReply.action } : {}),
        timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendChatMessage(chatInput);
  };

  const activePersona = YUKIE_PERSONAS[effectiveSelectedId];

  return (
    <div className="pb-4 text-[#1A1A1A]">
      {/* Interactive Yukie AI Coach Chat (LLM + Profile Context) */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-[#EDEDED] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#5A8F6E] text-white grid place-items-center shrink-0">
              <Bot className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A1A] flex items-center gap-1.5">
                <span>Konsultasi Langsung dengan Yukie AI</span>
                <Sparkles className="w-3.5 h-3.5 text-[#5A8F6E]" />
              </h2>
              <p className="text-[11px] text-[#8A8A8A]">
                Terhubung dengan target {db.user.dailyCalorieTarget ?? 1600} kkal/hari • Asupan hari
                ini: {todayCalories} kkal
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E] border border-[#5A8F6E]/20 shrink-0">
            {activePersona.name}
          </span>
        </div>

        {/* Suggested Prompts */}
        <div className="px-5 py-3 bg-[#FAFAFA] border-b border-[#EDEDED] flex items-center gap-2 overflow-x-auto scrollbar-none">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendChatMessage(q)}
              className="shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full bg-white border border-[#EDEDED] hover:border-[#5A8F6E] text-[#1A1A1A] transition"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="p-5 space-y-3 min-h-[340px] max-h-[58dvh] overflow-y-auto bg-white flex-1">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col max-w-[88%] space-y-1",
                msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start",
              )}
            >
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-line",
                  msg.sender === "user"
                    ? "bg-[#1A1A1A] text-white rounded-br-sm"
                    : "bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] rounded-bl-sm",
                )}
              >
                {renderCleanMessage(msg.text)}
              </div>
              {msg.suggestedAction && (
                <Link
                  to={msg.suggestedAction.route}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A8F6E] hover:underline px-1"
                >
                  <span>{msg.suggestedAction.label} &rarr;</span>
                </Link>
              )}
              <span className="text-[10px] text-[#8A8A8A] px-1">{msg.timestamp}</span>
            </div>
          ))}
          {chatLoading && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F7F7F7] border border-[#EDEDED] text-xs text-[#8A8A8A]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5A8F6E]" />
              <span>Yukie sedang mengetik...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input */}
        <form
          onSubmit={handleChatSubmit}
          className="p-3 border-t border-[#EDEDED] bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Tanya Yukie apa saja — diet, menu makan, atau topik lainnya..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#EDEDED] text-xs focus:outline-none focus:border-[#5A8F6E]"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim</span>
          </button>
        </form>
      </section>
    </div>
  );
}
