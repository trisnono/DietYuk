import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  MessageCircle,
  Snowflake,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import { useState } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getCompletedMissionCount, shouldShowRenewalReminder } from "@/services/dietyuk-db";
import type { MissionSlot } from "@/types/dietyuk";

const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];
const SLOT_EMOJI: Record<MissionSlot, string> = {
  pagi: "🌅",
  siang: "☀️",
  malam: "🌙",
};

export function DashboardView() {
  const { db, activeDay, completedMissionsCount, progressRatioLabel } = useDietYuk();
  const [selectedMapDay, setSelectedMapDay] = useState<number>(activeDay.dayNumber);

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const persona = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const progressPercent = Math.round((completedMissionsCount / 3) * 100);
  const remainingFreeze = Math.max(
    0,
    db.streak.freezeAvailablePerWeek - db.streak.freezeUsedThisWeek,
  );

  const inspectedDay = db.days.find((d) => d.dayNumber === selectedMapDay) ?? activeDay;
  const inspectedCount = getCompletedMissionCount(inspectedDay);
  const renewalAlert = shouldShowRenewalReminder(db.user);

  return (
    <div className="space-y-4 sm:space-y-5 pb-2">
      {/* H-2 Subscription Renewal Reminder Banner */}
      {renewalAlert.show && (
        <section className="dy-pop rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-100">
              ⏰ Pengingat Perpanjangan H-{renewalAlert.daysLeft}
            </p>
            <p className="font-display font-extrabold text-sm sm:text-base leading-snug">
              Paket Bestie+ kamu berakhir{" "}
              {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}!
              Perpanjang sat-set biar Yukie AI & Streak Freeze tetap jalan.
            </p>
          </div>
          <Link
            to="/bestie"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold text-center hover:bg-slate-800 transition"
          >
            Perpanjang Sekarang 🚀
          </Link>
        </section>
      )}
      {/* Greeting & Streak/Freeze Metrics (Responsive 1-col mobile -> 2-col tablet/desktop) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-50 border border-indigo-200 grid place-items-center text-2xl sm:text-3xl shrink-0">
                {db.user.avatarEmoji}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Halo, {db.user.name} 👋 • {db.user.city}
                </p>
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-tight truncate">
                  {completedMissionsCount === 3
                    ? "Target Hari Ini Sah 100%! 🎉"
                    : `Tinggal ${3 - completedMissionsCount} Jepretan Lagi!`}
                </h2>
              </div>
            </div>

            <Link
              to="/bestie"
              className={cn(
                "shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition md:hidden",
                isBestiePlus
                  ? "bg-slate-900 text-amber-300 border-slate-800"
                  : "bg-indigo-50 text-brand-700 border-indigo-200 hover:bg-indigo-100",
              )}
            >
              <Crown className="w-3 h-3" />
              {isBestiePlus ? "Bestie+" : "Starter"}
            </Link>
          </div>

          <div className="md:col-span-6 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-2xl bg-orange-50/90 border border-orange-200/80 p-2.5 sm:p-3">
              <div className="flex items-center gap-1 text-orange-600 text-[11px] font-bold">
                <Flame className="w-3.5 h-3.5 fill-orange-500" />
                Streak
              </div>
              <p className="mt-0.5 font-display font-extrabold text-base sm:text-lg text-slate-900">
                {db.streak.currentStreak} Hari
              </p>
            </div>

            <div className="rounded-2xl bg-sky-50/90 border border-sky-200/80 p-2.5 sm:p-3">
              <div className="flex items-center gap-1 text-sky-700 text-[11px] font-bold">
                <Snowflake className="w-3.5 h-3.5" />
                Freeze
              </div>
              <p className="mt-0.5 font-display font-extrabold text-base sm:text-lg text-slate-900">
                {remainingFreeze}/1{" "}
                <span className="text-[10px] font-semibold text-slate-500">
                  {isBestiePlus ? "aktif" : "VIP"}
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200/80 p-2.5 sm:p-3">
              <div className="flex items-center gap-1 text-emerald-700 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Rekor
              </div>
              <p className="mt-0.5 font-display font-extrabold text-base sm:text-lg text-slate-900">
                {db.streak.longestStreak} Hari
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Responsive Grid: Primary Tracking + Streak Map (Left) & Yukie + Bestie+ (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Today's 3-Photo Progress Hero Card */}
          <section className="rounded-3xl bg-white border-2 border-brand-500/80 p-4 sm:p-5 shadow-lg shadow-indigo-500/10">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-brand-700">
                  Day {activeDay.dayNumber} • Aktif Hari Ini
                </span>
                <h2 className="mt-1 font-display font-extrabold text-base sm:text-lg text-slate-900">
                  Misi 3-untuk-1 Auto-Unlock
                </h2>
              </div>
              <span
                className={cn(
                  "font-display font-extrabold text-sm px-3 py-1 rounded-full",
                  completedMissionsCount === 3
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-indigo-100 text-brand-700",
                )}
              >
                {progressRatioLabel} Foto
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 via-violet-500 to-mint transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] sm:text-xs text-slate-500">
                Makanan rumahan atau warteg porsi terkontrol tetap sah — tanpa hitung kalori!
              </p>
            </div>

            {/* 3 Mission Slots */}
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
              {SLOT_ORDER.map((slot) => {
                const mission = activeDay.missions[slot];
                return (
                  <Link
                    key={slot}
                    to="/track"
                    className={cn(
                      "rounded-2xl p-2.5 sm:p-3 border text-center transition flex flex-col items-center justify-between min-h-[104px] sm:min-h-[118px]",
                      mission.completed
                        ? "bg-emerald-50/80 border-emerald-200"
                        : "bg-indigo-50/50 border-dashed border-2 border-brand-500 hover:bg-indigo-50",
                    )}
                  >
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {SLOT_EMOJI[slot]} {slot}
                    </span>
                    <div className="my-1 text-2xl sm:text-3xl">
                      {mission.completed ? (
                        (mission.photoEmoji ?? "✅")
                      ) : (
                        <Camera className="w-6 h-6 text-brand-600 mx-auto" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] sm:text-[11px] font-bold leading-tight",
                        mission.completed ? "text-emerald-700" : "text-brand-700",
                      )}
                    >
                      {mission.completed ? "Tercatat ✅" : "+ Jepret"}
                    </span>
                  </Link>
                );
              })}
            </div>

            <Link
              to="/track"
              className="mt-3.5 w-full py-3 px-4 rounded-2xl dy-grad text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/25 hover:opacity-95 transition"
            >
              <Camera className="w-4 h-4" />
              {completedMissionsCount === 3
                ? "Lihat Rekap 3/3 Hari Ini"
                : `Setor Foto ke-${completedMissionsCount + 1} Sekarang`}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* Peta Streak (Locked & Unlocked Map) */}
          <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                  Peta Streak-mu 🗺️
                </h2>
                <p className="text-xs text-slate-500">
                  Tuntaskan 3/3 foto untuk Auto-Unlock level berikutnya
                </p>
              </div>
              <span className="text-[11px] font-bold text-brand-600">Tap hari</span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {db.days.map((day) => {
                const count = getCompletedMissionCount(day);
                const isSelected = day.dayNumber === selectedMapDay;
                return (
                  <button
                    key={day.dayNumber}
                    type="button"
                    onClick={() => setSelectedMapDay(day.dayNumber)}
                    className={cn(
                      "w-full text-left flex items-center gap-3 p-3 rounded-2xl border transition",
                      day.status === "completed" && "bg-emerald-50/70 border-emerald-200",
                      day.status === "active" && "bg-indigo-50/60 border-brand-500 shadow-xs",
                      day.status === "locked" && "bg-slate-100/80 border-slate-200 opacity-80",
                      isSelected && "ring-2 ring-brand-500/30",
                    )}
                  >
                    <span
                      className={cn(
                        "w-10 h-10 rounded-xl grid place-items-center text-white shrink-0",
                        day.status === "completed" && "bg-mint",
                        day.status === "active" && "dy-grad",
                        day.status === "locked" && "bg-slate-300 text-slate-600",
                      )}
                    >
                      {day.status === "completed" && <CheckCircle2 className="w-5 h-5" />}
                      {day.status === "active" && <Unlock className="w-5 h-5" />}
                      {day.status === "locked" && <Lock className="w-4 h-4" />}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-sm text-slate-900">Day {day.dayNumber}</p>
                        {day.status === "active" && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-brand-700">
                            AKTIF
                          </span>
                        )}
                        {day.status === "completed" && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                            SAH
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {day.status === "completed" && "Selesai • 3/3 Foto"}
                        {day.status === "active" && `${count}/3 • sisa ${3 - count} lagi`}
                        {day.status === "locked" && `Selesaikan Day ${day.dayNumber - 1}`}
                      </p>
                    </div>

                    <span className="text-xs font-bold text-slate-500">{count}/3</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Day Detail Peek */}
            <div className="mt-3 rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>
                  Detail Day {inspectedDay.dayNumber} ({inspectedCount}/3 Foto)
                </span>
                <span className="text-slate-500">{inspectedDay.date}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {SLOT_ORDER.map((slot) => {
                  const m = inspectedDay.missions[slot];
                  return (
                    <div
                      key={slot}
                      className="flex items-center justify-between gap-2 text-slate-600"
                    >
                      <span className="truncate">
                        {SLOT_EMOJI[slot]} <b>{m.title}:</b>{" "}
                        {m.completed ? m.caption || "Foto tercatat" : m.subtitle}
                      </span>
                      <span className="shrink-0 font-bold">
                        {m.completed ? (m.photoEmoji ?? "✅") : "⏳"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Secondary Column on Desktop, Stacked/2-col on Tablet */}
        <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
          {/* Yukie AI Quick Status */}
          <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 grid place-items-center text-wa shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-wa">Yukie AI • WhatsApp Agent</p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {persona.emoji} {persona.name}
                  </p>
                </div>
              </div>
              <Link
                to="/yukie"
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                Atur Yukie
              </Link>
            </div>

            <div className="mt-3 rounded-2xl dy-wa-bg p-3 text-xs text-slate-800 border border-slate-200/70">
              <p className="font-semibold text-slate-900">
                {
                  persona.sampleMessages[
                    progressRatioLabel === "3/3" ? "2/3" : progressRatioLabel
                  ][0]
                }
              </p>
              <p className="mt-1.5 text-[11px] text-slate-600">
                Quiet Hours:{" "}
                <b>
                  {db.yukie.quietHoursStart}–{db.yukie.quietHoursEnd}
                </b>{" "}
                • Status: <b>{db.yukie.isPaused ? "Dijeda (PAUSE)" : "Aktif"}</b>
              </p>
            </div>
          </section>

          {/* Diet Bareng & Bestie+ Spotlight */}
          <section className="rounded-3xl dy-vip-card text-white p-4 sm:p-5 shadow-xl shadow-indigo-950/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 text-white">
                  VIP CIRCLE PASS
                </span>
                <span className="text-xs font-semibold text-emerald-400">
                  Mulai Rp 19.667/bln ☕
                </span>
              </div>

              <h2 className="mt-2.5 font-display font-extrabold text-lg leading-snug">
                DietYuk Bestie+ — Anti Gagal Sendirian
              </h2>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Dapetin Yukie AI WhatsApp Reminder (1-klik buka kamera), Grup Chat Eksklusif bebas
                spam, Streak Freeze 1x/minggu, dan agenda <b>Diet Bareng</b>!
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <Link
                  to="/circle"
                  className="rounded-2xl bg-slate-800/90 border border-slate-700 p-2.5 hover:bg-slate-800 transition"
                >
                  <div className="flex items-center gap-1.5 font-bold text-orange-400">
                    <Users className="w-3.5 h-3.5" />
                    Diet Bareng
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300 truncate">
                    🏃 Lari & 🏋️ Gym Sekota
                  </p>
                </Link>

                <Link
                  to="/circle"
                  className="rounded-2xl bg-slate-800/90 border border-slate-700 p-2.5 hover:bg-slate-800 transition"
                >
                  <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Grup & Strava
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300 truncate">
                    {db.strava.connected ? "🏃‍♀️ Strava Terhubung" : "🔒 248 Member + Strava"}
                  </p>
                </Link>
              </div>
            </div>

            <Link
              to="/bestie"
              className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-emerald-500 font-extrabold text-sm text-center block hover:opacity-95 transition"
            >
              {isBestiePlus ? "Kelola Membership Bestie+ ✨" : "Intip Benefit & Gabung Bestie+ 🚀"}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
