import { Link, useNavigate } from "@tanstack/react-router";
import {
  BellOff,
  BellRing,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  Moon,
  PauseCircle,
  PlayCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import {
  getCompletedMissionCount,
  getDayTotalCalories,
  getNextIncompleteSlot,
} from "@/services/dietyuk-db";
import { askYukieAiServer } from "@/services/yukie-ai-server";
import {
  generateYukieAiReply,
  SUGGESTED_QUESTIONS,
  type ChatMessage,
} from "@/components/yukie/yukie-chat-engine";
import type { MissionSlot, YukiePersonaId } from "@/types/dietyuk";

const SLOT_LABELS: Record<MissionSlot, string> = {
  pagi: "Sarapan",
  siang: "Makan Siang",
  malam: "Makan Malam",
};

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
  const navigate = useNavigate();
  const { db, activeDay, progressRatioLabel, selectYukiePersona, updateYukieSettings } =
    useDietYuk();

  const [previewQuietMode, setPreviewQuietMode] = useState(false);
  const [vipNoticePersona, setVipNoticePersona] = useState<string | null>(null);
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
    !isBestiePlus && selectedPersonaMeta?.isVipOnly
      ? "bestie_suportif"
      : db.yukie.selectedPersona;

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

  const effectiveRatio: "0/3" | "1/3" | "2/3" =
    progressRatioLabel === "3/3" ? "2/3" : progressRatioLabel;
  const isCompletedToday = progressRatioLabel === "3/3";

  const activePersona = YUKIE_PERSONAS[effectiveSelectedId];
  const hasWhatsappNumber = Boolean(db.user.whatsappNumber?.trim());
  const targetSlot = getNextIncompleteSlot(activeDay);
  const canSendReminder = !db.yukie.isPaused && !previewQuietMode && !isCompletedToday;

  const handleOpenDirectCamera = () => {
    navigate({
      to: "/track",
      search: { slot: targetSlot, source: "yukie-wa" },
    });
  };

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Simple Status Banner */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">
              Yukie AI • Pendamping WhatsApp
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                db.yukie.isPaused
                  ? "bg-[#F7F7F7] text-[#666666] border-[#EDEDED]"
                  : "bg-[#5A8F6E]/10 text-[#5A8F6E] border-[#5A8F6E]/20",
              )}
            >
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  db.yukie.isPaused ? "bg-[#8A8A8A]" : "bg-[#5A8F6E]",
                )}
              />
              {db.yukie.isPaused ? "Dijeda" : "Aktif"}
            </span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg text-[#1A1A1A]">
            {db.yukie.isPaused ? "Pengingat Sedang Dijeda" : "Pengingat Otomatis Aktif"}
          </h2>
          <p className="text-xs text-[#8A8A8A] mt-0.5 leading-relaxed">
            {hasWhatsappNumber ? (
              <>
                Nomor: <b className="text-[#1A1A1A]">{db.user.whatsappNumber}</b>
              </>
            ) : (
              <>
                Nomor WA belum diatur{" "}
                <Link to="/profile" className="font-semibold text-[#5A8F6E] hover:underline">
                  (Atur di Profil)
                </Link>
              </>
            )}{" "}
            • Pengingat berhenti otomatis saat 3/3 foto selesai.
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateYukieSettings({ isPaused: !db.yukie.isPaused })}
          className={cn(
            "px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition shrink-0",
            db.yukie.isPaused
              ? "bg-[#5A8F6E] hover:bg-[#4B785D] text-white"
              : "border border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A]",
          )}
        >
          {db.yukie.isPaused ? (
            <>
              <PlayCircle className="w-4 h-4 stroke-[1.75]" />
              Aktifkan Kembali
            </>
          ) : (
            <>
              <PauseCircle className="w-4 h-4 stroke-[1.75]" />
              Jeda Sementara
            </>
          )}
        </button>
      </section>

      {/* 2-Column: Settings Left, Live Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-4">
          {/* Persona Switcher */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-[#1A1A1A]">Gaya Bahasa Yukie</h2>
              <span className="text-xs text-[#8A8A8A]">
                {isBestiePlus ? "Semua aktif" : "1 gratis"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(Object.keys(YUKIE_PERSONAS) as YukiePersonaId[]).map((pid) => {
                const p = YUKIE_PERSONAS[pid];
                const isLocked = p.isVipOnly && !isBestiePlus;
                const active = effectiveSelectedId === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => {
                      if (isLocked) {
                        setVipNoticePersona(p.name);
                        return;
                      }
                      setVipNoticePersona(null);
                      selectYukiePersona(pid);
                    }}
                    className={cn(
                      "p-3 rounded-xl border text-left transition",
                      active
                        ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A] ring-1 ring-[#5A8F6E]/20"
                        : isLocked
                          ? "border-[#EDEDED] bg-[#FAFAFA] text-[#8A8A8A] hover:border-[#D4D4D4]"
                          : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          isLocked ? "text-[#666666]" : "text-[#1A1A1A]",
                        )}
                      >
                        {p.name}
                      </span>
                      {active ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#5A8F6E] text-white shrink-0">
                          <CheckCircle2 className="w-3 h-3 stroke-[2.25]" />
                          Aktif
                        </span>
                      ) : isLocked ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-white border border-[#E5E5E5] text-[#666666] shrink-0">
                          <Lock className="w-2.5 h-2.5 stroke-[2]" />
                          VIP
                        </span>
                      ) : p.isVipOnly ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] shrink-0">
                          <Crown className="w-2.5 h-2.5 text-[#5A8F6E]" />
                          VIP
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#5A8F6E] shrink-0">
                          Gratis
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-[#8A8A8A] leading-snug">{p.tagline}</p>
                  </button>
                );
              })}
            </div>

            {vipNoticePersona && !isBestiePlus && (
              <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] flex items-center justify-between gap-3 text-xs">
                <p className="text-[#1A1A1A] leading-snug">
                  Gaya bahasa <b>{vipNoticePersona}</b> khusus member <b>Bestie+ VIP</b>.
                </p>
                <Link
                  to="/bestie"
                  className="px-2.5 py-1.5 rounded-lg bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-[11px] font-semibold shrink-0 transition"
                >
                  Lihat VIP &rarr;
                </Link>
              </div>
            )}
          </section>

          {/* Workout Coach & Reminders */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#5A8F6E]/10 border border-[#5A8F6E]/20 text-[#5A8F6E] grid place-items-center shrink-0">
                  <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A1A]">
                    Pengingat Latihan Harian (16.30 WIB)
                  </h2>
                  <p className="text-xs text-[#8A8A8A]">
                    Yukie mengingatkan sesi workout kardio 15 menit sebelum sore.
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E] text-[11px] font-bold border border-[#5A8F6E]/20 shrink-0">
                Aktif
              </span>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-xs text-neutral-600 space-y-1">
              <span className="font-bold text-neutral-800 block">💡 Tips Coach Yukie Hari Ini:</span>
              <p>
                Pastikan minum 300ml air sebelum workout. Sehabis sesi kardio, utamakan asupan protein (telur/dada ayam/tempe) agar metabolisme tetap tinggi dan lemak terus terbakar!
              </p>
            </div>
          </section>

          {/* Quiet Hours */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center shrink-0">
                  <Moon className="w-4 h-4 stroke-[1.75]" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A1A]">
                    Jam Hening ({db.yukie.quietHoursStart}–{db.yukie.quietHoursEnd})
                  </h2>
                  <p className="text-xs text-[#8A8A8A]">
                    Tidak mengirim pesan saat jam istirahat malam.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateYukieSettings({ quietHoursEnabled: !db.yukie.quietHoursEnabled })
                }
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-semibold border transition shrink-0",
                  db.yukie.quietHoursEnabled
                    ? "bg-[#5A8F6E] text-white border-[#5A8F6E]"
                    : "bg-[#F7F7F7] text-[#8A8A8A] border-[#EDEDED]",
                )}
              >
                {db.yukie.quietHoursEnabled ? "Aktif" : "Nonaktif"}
              </button>
            </div>

            <div className="pt-2 border-t border-[#EDEDED] flex items-center justify-between text-xs">
              <span className="text-[#8A8A8A] flex items-center gap-1.5">
                {canSendReminder ? (
                  <BellRing className="w-3.5 h-3.5 text-[#5A8F6E] stroke-[1.75]" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                )}
                Pratinjau pesan:
              </span>
              <button
                type="button"
                onClick={() => setPreviewQuietMode((v) => !v)}
                className="font-semibold text-[#5A8F6E] hover:underline"
              >
                {previewQuietMode ? "Lihat Jam Aktif" : "Cek Mode Hening"}
              </button>
            </div>
          </section>

          {/* Personalisasi Alergi & Target */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A1A] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#5A8F6E] stroke-[1.75]" />
                Personalisasi Alergi & Target
              </h2>
              <Link to="/profile" className="text-xs font-semibold text-[#5A8F6E] hover:underline">
                Ubah di Profil &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl border border-[#EDEDED] bg-white">
                <span className="text-[#8A8A8A] block text-[10px] uppercase font-semibold">
                  Tujuan
                </span>
                <span className="font-bold text-[#1A1A1A]">
                  {db.user.goal === "turun_berat"
                    ? "Turun Berat"
                    : db.user.goal === "naik_berat"
                      ? "Naik Berat"
                      : "Jaga Berat / Sehat"}
                </span>
              </div>
              <div className="p-3 rounded-xl border border-[#EDEDED] bg-white">
                <span className="text-[#8A8A8A] block text-[10px] uppercase font-semibold">
                  Target Kalori
                </span>
                <span className="font-bold text-[#5A8F6E]">
                  {db.user.dailyCalorieTarget ?? 1600} kkal/hari
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Live Message Preview (Clean White Style) */}
        <section className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#EDEDED] bg-white">
          <div className="bg-white border-b border-[#EDEDED] px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#5A8F6E] text-white grid place-items-center font-bold text-xs">
                Y
              </span>
              <div>
                <p className="font-bold text-sm text-[#1A1A1A]">Yukie AI</p>
                <p className="text-[11px] text-[#8A8A8A]">
                  {db.yukie.isPaused
                    ? "Dijeda"
                    : previewQuietMode
                      ? "Mode Hening"
                      : "Aktif di WhatsApp"}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
              {activePersona.name}
            </span>
          </div>

          <div className="p-5 min-h-[300px] flex flex-col justify-center gap-3 bg-white">
            {canSendReminder ? (
              <>
                {activePersona.sampleMessages[effectiveRatio].map((msg, i) => (
                  <div
                    key={`${db.yukie.selectedPersona}-${effectiveRatio}-${i}`}
                    className="bg-[#F7F7F7] rounded-xl p-3.5 max-w-[90%] text-xs text-[#1A1A1A] leading-relaxed border border-[#EDEDED]"
                  >
                    <p>{msg}</p>
                  </div>
                ))}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenDirectCamera}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4 stroke-[1.75]" />
                    Buka Kamera ({SLOT_LABELS[targetSlot]})
                  </button>
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-xs text-center space-y-2 py-4">
                <Check className="w-6 h-6 text-[#5A8F6E] mx-auto stroke-[2.5]" />
                <p className="font-display font-bold text-sm text-[#1A1A1A]">
                  {isCompletedToday
                    ? "Target 3/3 Hari Ini Tuntas"
                    : db.yukie.isPaused
                      ? "Pengingat Sedang Dijeda"
                      : `Jam Hening (${db.yukie.quietHoursStart}–${db.yukie.quietHoursEnd})`}
                </p>
                <p className="text-xs text-[#8A8A8A]">
                  {isCompletedToday
                    ? "Yukie tidak akan mengirim pesan pengingat lagi hari ini."
                    : db.yukie.isPaused
                      ? "Klik Aktifkan Kembali kapan saja kamu siap."
                      : "Pengingat ditahan sementara hingga jam aktif besok pagi."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Interactive Yukie AI Coach Chat (LLM + Profile Context) */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] overflow-hidden">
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
                Terhubung dengan target {db.user.dailyCalorieTarget ?? 1600} kkal/hari • Asupan hari ini: {todayCalories} kkal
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
        <div className="p-5 space-y-3 max-h-[380px] overflow-y-auto bg-white">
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
            placeholder="Tanya Yukie soal menu makan, kalori, atau tips diet..."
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
