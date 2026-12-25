import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles, MessageCircle, RefreshCw, ChevronRight } from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";

interface YukieTip {
  title: string;
  message: string;
  tag: string;
}

const DAILY_DIET_TIPS: YukieTip[] = [
  {
    title: "Trik Kunyah Lambat",
    message:
      "Kunyah makanan 15-20 kali per suapan. Otak butuh ~20 menit untuk menerima sinyal kenyang dari perut!",
    tag: "Mindful Eating 🥗",
  },
  {
    title: "Air Sebelum Makan",
    message:
      "Minum 1 gelas air putih 15 menit sebelum makan bantu mencegah rasa lapar semu dan kontrol porsi naturally.",
    tag: "Hidrasi Sehat 💧",
  },
  {
    title: "Jalan Santai Post-Meal",
    message:
      "Jalan kaki santai 5-10 menit setelah makan siang efektif mencegah lonjakan gula darah dan kantuk berat.",
    tag: "Metabolisme ⚡",
  },
  {
    title: "Protein di Tiap Piring",
    message:
      "Pastikan ada sumber protein (telur, tahu, tempe, dada ayam) di piringmu agar kenyang bertahan lebih lama.",
    tag: "Nutrisi Kuat 🥚",
  },
  {
    title: "Tidur Berkualitas",
    message:
      "Tidur 7-8 jam per malam kunci pembakaran lemak. Kurang tidur memicu hormon ghrelin yang bikin lapar terus!",
    tag: "Pemulihan Tubuh 🌙",
  },
];

export function YukieSidebarBubble() {
  const { db, authUser, progressRatioLabel } = useDietYuk();
  const [tipIndex, setTipIndex] = useState(0);

  const displayName = authUser ? db.user.name || db.user.fullName || "Bestie" : "Bestie";
  const firstName = displayName.split(" ")[0];
  const activePersona = YUKIE_PERSONAS[db.yukie.selectedPersona] || YUKIE_PERSONAS.bestie_suportif;
  const currentStreak = db.streak.currentStreak;

  // Next tip cycler
  const handleNextTip = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTipIndex((prev) => (prev + 1) % DAILY_DIET_TIPS.length);
  };

  // Dynamic greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat pagi";
    if (hour < 15) return "Selamat siang";
    if (hour < 18) return "Selamat sore";
    return "Selamat malam";
  }, []);

  const activeTip = DAILY_DIET_TIPS[tipIndex] ?? DAILY_DIET_TIPS[0]!;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#F7F9F8] via-[#F4F7F5] to-[#EBF1ED] border border-[#5A8F6E]/20 p-3.5 shadow-xs transition-all hover:border-[#5A8F6E]/35 relative overflow-hidden group">
      {/* Decorative ambient bubble */}
      <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-[#5A8F6E]/5 pointer-events-none blur-xl" />

      {/* Header: Yukie AI Status & Persona */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {/* Yukie Avatar with Live Online Dot */}
          <div className="relative">
            <span className="w-7 h-7 rounded-full bg-[#5A8F6E] text-white text-xs grid place-items-center shadow-xs">
              {activePersona.emoji || "✨"}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-xs text-[#1A1A1A] block leading-none">
                Yukie AI
              </span>
              <span className="text-[10px] font-semibold text-[#5A8F6E] bg-[#5A8F6E]/10 px-1.5 py-0.2 rounded-md">
                Coach
              </span>
            </div>
            <span className="text-[10px] text-[#8A8A8A] truncate block mt-0.5">
              {activePersona.name}
            </span>
          </div>
        </div>

        {/* Cycle Tip Button */}
        <button
          type="button"
          onClick={handleNextTip}
          className="p-1 rounded-lg text-[#8A8A8A] hover:text-[#5A8F6E] hover:bg-white/80 transition"
          title="Ganti tips lainnya"
        >
          <RefreshCw className="w-3 h-3 group-hover:rotate-45 transition-transform" />
        </button>
      </div>

      {/* Greeting Bubble & Message */}
      <div className="space-y-1.5 text-xs text-[#1A1A1A]">
        <p className="font-bold text-[11px] text-[#5A8F6E] flex items-center gap-1">
          <Sparkles className="w-3 h-3 shrink-0" />
          <span>
            {greeting}, {firstName}!
          </span>
        </p>

        <p className="text-[11px] text-[#4A4A4A] leading-relaxed line-clamp-3">
          {activeTip.message}
        </p>

        {/* Progress or Streak Context Tag */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[10px]">
          <span className="text-[#5A8F6E] font-semibold bg-white/80 px-2 py-0.5 rounded-md border border-[#5A8F6E]/20 whitespace-nowrap">
            {activeTip.tag}
          </span>
          <span className="text-[#666666] font-medium whitespace-nowrap">
            Streak {currentStreak} Hari 🔥
          </span>
        </div>
      </div>

      {/* Action CTA: Tanya Yukie */}
      <Link
        to="/yukie"
        className="mt-3 w-full py-2 px-3 rounded-xl bg-white hover:bg-[#5A8F6E] text-[#1A1A1A] hover:text-white border border-[#EDEDED] hover:border-[#5A8F6E] text-xs font-semibold flex items-center justify-between transition-all shadow-xs group/btn active:scale-[0.98]"
      >
        <span className="flex items-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 text-[#5A8F6E] group-hover/btn:text-white transition-colors" />
          <span>Tanya Yukie AI</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A] group-hover/btn:text-white group-hover/btn:translate-x-0.5 transition-all" />
      </Link>
    </div>
  );
}
