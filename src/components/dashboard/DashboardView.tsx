import { Link } from "@tanstack/react-router";
import { ArrowRight, Bot, Camera, CheckCircle2, Crown, Flame, Users } from "lucide-react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn, getUserInitials } from "@/lib/utils";
import { shouldShowRenewalReminder } from "@/services/dietyuk-db";
import type { MissionSlot } from "@/types/dietyuk";

const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];
const SLOT_INFO: Record<MissionSlot, { emoji: string; name: string; waktu: string }> = {
  pagi: { emoji: "🍳", name: "Sarapan", waktu: "Pagi" },
  siang: { emoji: "🥗", name: "Makan Siang", waktu: "Siang" },
  malam: { emoji: "🍲", name: "Makan Malam", waktu: "Malam" },
};

export function DashboardView() {
  const { db, activeDay, completedMissionsCount } = useDietYuk();

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const persona = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const renewalAlert = shouldShowRenewalReminder(db.user);
  const initials = getUserInitials(db.user.name);

  const nextSlot: MissionSlot | null =
    SLOT_ORDER.find((slot) => !activeDay.missions[slot].completed) ?? null;

  const getGreetingHeadline = () => {
    if (completedMissionsCount === 3) return "Target makan hari ini tuntas! 🎉";
    if (nextSlot === "malam") return "Tinggal foto makan malam yuk! 🌙";
    if (nextSlot === "siang") return "Sudah makan siang belum? ☀️";
    return "Yuk mulai dengan sarapan sehat! 🌅";
  };

  const getButtonText = () => {
    if (completedMissionsCount === 3) return "Lihat Catatan Hari Ini";
    if (nextSlot === "malam") return "Foto Makan Malam Sekarang";
    if (nextSlot === "siang") return "Foto Makan Siang Sekarang";
    return "Foto Sarapan Sekarang";
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-4">
      {/* H-2 Subscription Renewal Reminder Banner */}
      {renewalAlert.show && (
        <section className="rounded-3xl bg-slate-900 text-white p-4 sm:p-5 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/20 mb-1">
              Pengingat Perpanjangan H-{renewalAlert.daysLeft}
            </span>
            <p className="font-display font-extrabold text-sm sm:text-base">
              Paket Bestie+ berakhir{" "}
              {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}.
            </p>
          </div>
          <Link
            to="/bestie"
            className="shrink-0 px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold text-center transition"
          >
            Perpanjang QRIS
          </Link>
        </section>
      )}

      {/* 1. Header Ringkas & Human */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full dy-grad text-white font-display font-extrabold text-sm grid place-items-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              Hai, <span className="font-semibold text-slate-800">{db.user.name}</span> •{" "}
              {db.user.city}
            </p>
            <h2 className="font-display font-extrabold text-lg text-slate-900 leading-tight truncate">
              {getGreetingHeadline()}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold">
            <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
            {db.streak.currentStreak} Hari Beruntun
          </span>
        </div>
      </section>

      {/* 2. Kartu Piring Hari Ini (Clean, Real Human Copy, Eye Catching) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-extrabold text-lg text-slate-900">Piring Hari Ini</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cukup 3 foto sehari. Nasi padang atau warteg porsi santai tetap sah!
            </p>
          </div>
          <span
            className={cn(
              "font-display font-extrabold text-xs px-3 py-1 rounded-full shrink-0",
              completedMissionsCount === 3
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-indigo-50 border border-indigo-100 text-indigo-700",
            )}
          >
            {completedMissionsCount} dari 3 Foto
          </span>
        </div>

        {/* 3 Food Slots */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {SLOT_ORDER.map((slot) => {
            const mission = activeDay.missions[slot];
            const info = SLOT_INFO[slot];
            const isCompleted = mission.completed;
            const isNext = slot === nextSlot;

            return (
              <Link
                key={slot}
                to="/track"
                search={{ slot }}
                className={cn(
                  "rounded-2xl p-3.5 sm:p-4 border text-center transition flex flex-col items-center justify-between min-h-[110px]",
                  isCompleted
                    ? "bg-emerald-50/50 border-emerald-200 text-slate-900"
                    : isNext
                      ? "bg-indigo-50/40 border-indigo-400 text-slate-900 ring-2 ring-indigo-500/15"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300",
                )}
              >
                <div className="flex items-center justify-between w-full text-[11px] font-bold text-slate-500">
                  <span>{info.waktu}</span>
                  {isCompleted && <span className="text-emerald-600 text-xs">✓</span>}
                </div>

                <div className="my-1.5 text-2xl">
                  {isCompleted ? (
                    (mission.photoEmoji ?? info.emoji)
                  ) : (
                    <span className="opacity-75">{info.emoji}</span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">{info.name}</p>
                  <span
                    className={cn(
                      "text-[10px] font-extrabold block mt-0.5",
                      isCompleted
                        ? "text-emerald-700"
                        : isNext
                          ? "text-indigo-600"
                          : "text-slate-400",
                    )}
                  >
                    {isCompleted ? "Tercatat" : "+ Foto"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Big Human Primary Action Button */}
        <Link
          to="/track"
          search={{ slot: nextSlot ?? undefined }}
          className="w-full py-3.5 px-4 rounded-2xl dy-grad text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition"
        >
          <Camera className="w-4 h-4" />
          <span>{getButtonText()}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 3. Catatan Teman Diet dari Yukie (Warm, Friendly, Zero AI Slop) */}
      <section className="rounded-3xl bg-slate-100/70 border border-slate-200/90 p-4 sm:p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 grid place-items-center text-xl shrink-0 shadow-xs">
          {persona.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs font-bold text-slate-900">{persona.name}</p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-slate-200">
              Teman Dietmu
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {completedMissionsCount === 3
              ? "Hari ini keren banget, 3 piring udah tercatat rapi! Istirahat yang cukup ya biar metabolisme tetap optimal. 🌟"
              : nextSlot === "malam"
                ? "Makan malam santai aja, nggak usah takut nasi. Kuncinya makan sebelum jam 8 malam dan minum air putih segelas dulu."
                : nextSlot === "siang"
                  ? "Kalau makan di luar, pilih yang ada sayur dan lauk berprotein. Santai aja, nggak ada makanan yang dilarang!"
                  : "Mulai pagimu dengan sarapan ringan dan air hangat. Nggak perlu diet menyiksa buat dapet hasil yang konsisten!"}
          </p>
        </div>
      </section>

      {/* 4. Konsistensi Minggu Ini (Sederhana, Bersih, Manusiawi) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-base text-slate-900">
            Perjalanan Minggu Ini
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Rekor: <b className="text-slate-800">{db.streak.longestStreak} hari</b>
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-6 gap-2">
          {db.days.slice(0, 6).map((day) => {
            const isToday = day.dayNumber === activeDay.dayNumber;
            const isCompleted = day.status === "completed";

            return (
              <div
                key={day.dayNumber}
                className={cn(
                  "p-2.5 rounded-2xl border text-center transition flex flex-col items-center gap-1",
                  isCompleted
                    ? "bg-emerald-50/60 border-emerald-200 text-slate-900"
                    : isToday
                      ? "bg-indigo-50/60 border-indigo-400 text-indigo-900 ring-2 ring-indigo-500/15"
                      : "bg-slate-50 border-slate-200 text-slate-500 opacity-80",
                )}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Hari {day.dayNumber}
                </span>
                <span className="text-base my-0.5">
                  {isCompleted ? "✅" : isToday ? "📸" : "⏳"}
                </span>
                <span className="text-[10px] font-extrabold">
                  {isCompleted ? "Selesai" : isToday ? "Hari Ini" : "Nanti"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Menu Pendukung (Diet Bareng & Bestie+) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/circle"
          className="rounded-3xl bg-white border border-slate-200/90 p-4 hover:border-slate-300 hover:bg-slate-50/50 transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 grid place-items-center text-slate-800 shrink-0">
              <Users className="w-5 h-5 text-indigo-600" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900 truncate">Diet Bareng</p>
              <p className="text-xs text-slate-500 truncate">
                Cari teman lari atau gym santai di {db.user.city}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          to="/bestie"
          className="rounded-3xl bg-slate-900 text-white p-4 hover:bg-slate-800 transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-white/10 grid place-items-center text-amber-300 shrink-0">
              <Crown className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold truncate">
                {isBestiePlus ? "Bestie+ VIP Aktif" : "Upgrade Bestie+"}
              </p>
              <p className="text-xs text-slate-300 truncate">
                {isBestiePlus
                  ? "Pengingat WA & Streak Freeze"
                  : "Pengingat WA & Komunitas Eksklusif"}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
