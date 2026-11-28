import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Crown,
  Play,
  Check,
  Coffee,
  X,
  Camera,
  Flame,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { TodayMealTracker } from "@/components/track/TodayMealTracker";
import { toast } from "sonner";

interface ProgramTabProps {
  onGoToTrack?: () => void;
  onGoToSaya?: () => void;
}

export function ProgramTab({ onGoToTrack, onGoToSaya }: ProgramTabProps) {
  const { db, activeDay, completedMissionsCount } = useDietYuk();
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(false);

  // Generate 30 days
  const programDays = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const isRest = day % 4 === 0;
    const isActive = day === activeDay.dayNumber;
    const isCompleted = day < activeDay.dayNumber || (isActive && completedMissionsCount === 3);

    return {
      day,
      title: `Hari ${day}`,
      subtitle: isRest ? "Hari Istirahat & Relaksasi" : "7 Latihan & 3 Piring Nutrisi",
      isRest,
      isActive,
      isCompleted,
    };
  });

  const completionPercentage = Math.round(
    ((activeDay.dayNumber - 1 + completedMissionsCount / 3) / 30) * 100
  );

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-300">
      {/* Top Header: PROGRAM + PRO Badge */}
      <div className="flex items-center justify-between px-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] font-display">
          PROGRAM
        </h1>
        <button
          onClick={() => setShowPromoModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] text-[#E5B542] text-xs font-black tracking-wide shadow-sm hover:scale-105 active:scale-95 transition"
        >
          <Crown className="w-3.5 h-3.5 fill-current" />
          <span>PRO</span>
        </button>
      </div>

      {/* Promo Banner: Black Friday Sale / Bestie+ VIP (matching screenshot) */}
      <div className="relative overflow-hidden rounded-3xl bg-[#141416] text-white p-5 sm:p-6 shadow-xl border border-neutral-800">
        <div className="relative z-10 space-y-2 max-w-[80%]">
          <div className="inline-block">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F5C24D] bg-[#F5C24D]/10 px-2 py-0.5 rounded-md">
              Promo Terbatas
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight font-display text-white">
            DISKON 74%
          </h2>
          <p className="text-xs text-neutral-300">
            Hanya <strong className="text-white text-sm">Rp 3.442,30</strong>/Minggu
          </p>
          <p className="text-[11px] text-neutral-400">
            Total Rp 179.000/Tahun <span className="line-through text-neutral-600">(Rp 690.000)</span>
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowPromoModal(true)}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#F5C24D] to-[#E3A824] hover:brightness-110 active:scale-95 text-[#141416] text-xs font-black tracking-wide shadow-md transition"
            >
              Klaim Sekarang!
            </button>
          </div>
        </div>

        {/* Decorative Gold & Balloon Elements */}
        <div className="absolute right-[-10px] top-[-10px] bottom-[-10px] w-36 pointer-events-none opacity-40 sm:opacity-70 flex items-center justify-center">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#F5C24D]/30 to-amber-700/20 blur-xl absolute" />
          <Crown className="w-20 h-20 text-[#F5C24D]/25" />
        </div>
      </div>

      {/* Piring Nutrisi Hari Ini (Terintegrasi Langsung) */}
      <TodayMealTracker standalone={false} />

      {/* Progress Header: Latihan Tubuh Penuh */}
      <div className="flex items-center justify-between pt-1">
        <h3 className="text-base font-bold text-[#1A1A1A] font-display">
          Latihan Tubuh Penuh
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 rounded-full bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(5, completionPercentage)}%` }}
            />
          </div>
          <span className="text-xs font-bold text-neutral-600 min-w-[28px] text-right">
            {completionPercentage}%
          </span>
        </div>
      </div>

      {/* List of Days: Hari 1 (Purple Active Card), Hari 2..30 (Clean White Cards) */}
      <div className="space-y-3">
        {programDays.map((item) => {
          // If active day: Purple gradient card with Mulai button!
          if (item.isActive) {
            return (
              <div
                key={item.day}
                className="rounded-2xl bg-gradient-to-r from-[#6366F1] to-[#818CF8] text-white p-4 sm:p-5 shadow-md flex items-center justify-between gap-3 transition"
              >
                <div className="space-y-0.5">
                  <h4 className="text-lg sm:text-xl font-extrabold tracking-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs text-indigo-100 font-medium">
                    {completedMissionsCount > 0
                      ? `${completedMissionsCount}/3 Misi Piring Selesai`
                      : item.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/track"
                    className="px-5 py-2 rounded-full bg-white hover:bg-neutral-100 text-[#4338CA] text-xs font-black shadow-sm active:scale-95 transition"
                  >
                    Mulai
                  </Link>
                </div>
              </div>
            );
          }

          // Inactive / Completed / Rest days
          return (
            <div
              key={item.day}
              onClick={() => setSelectedDayNum(item.day)}
              className="rounded-2xl bg-white border border-[#EBEBEB] hover:border-neutral-300 p-4 shadow-xs flex items-center justify-between gap-3 cursor-pointer transition active:scale-[0.99]"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
                    {item.title}
                  </h4>
                  {item.isCompleted && (
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 grid place-items-center text-[10px]">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-400">{item.subtitle}</p>
              </div>

              {item.isRest ? (
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-500 grid place-items-center">
                  <Coffee className="w-4 h-4" />
                </div>
              ) : (
                <span className="text-xs text-neutral-300 font-semibold group-hover:text-black">
                  Lihat
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Day Detail Modal */}
      {selectedDayNum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Program Hari {selectedDayNum}</h3>
              <button
                onClick={() => setSelectedDayNum(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-500">
              {selectedDayNum % 4 === 0
                ? "Hari ini dikhususkan untuk pemulihan otot, tidur cukup, dan minum air minimal 2.5 liter."
                : "Fokus pada 3 piring nutrisi seimbang (Sarapan, Siang, Malam) serta aktivitas fisik 15 menit."}
            </p>
            <div className="pt-2 space-y-2">
              <Link
                to="/track"
                className="w-full py-2.5 rounded-2xl bg-[#6366F1] text-white text-xs font-bold text-center block"
              >
                Buka Kamera Jepret Piring
              </Link>
              <button
                onClick={() => setSelectedDayNum(null)}
                className="w-full py-2.5 rounded-2xl bg-neutral-100 text-neutral-700 text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promo VIP Modal */}
      {showPromoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-[#141416] text-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#F5C24D]">
                <Crown className="w-5 h-5 fill-current" />
                <span className="text-sm font-bold tracking-wider">DIETYUK PRO</span>
              </div>
              <button
                onClick={() => setShowPromoModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-800 grid place-items-center text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-black">Akses Tanpa Batas</h3>
              <p className="text-xs text-neutral-400">
                Konsultasi harian bersama Yukie AI, resep lengkap 30 hari, serta rencana olahraga personal.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
              <p className="text-xs text-neutral-400">Paket 1 Tahun (Diskon 74%)</p>
              <p className="text-xl font-extrabold text-[#F5C24D]">Rp 179.000 / tahun</p>
              <p className="text-[10px] text-neutral-500">Setara Rp 3.442/minggu</p>
            </div>
            <button
              onClick={() => {
                setShowPromoModal(false);
                toast.success("Mengarahkan ke halaman aktivasi...");
                if (onGoToSaya) onGoToSaya();
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#F5C24D] to-[#E3A824] text-[#141416] text-xs font-black hover:brightness-110 transition"
            >
              Klaim Penawaran Ini Sekarang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
