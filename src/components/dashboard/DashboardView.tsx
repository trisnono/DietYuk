import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Snowflake,
  Unlock,
  Users,
} from "lucide-react";
import { useState } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn, getUserInitials } from "@/lib/utils";
import { getCompletedMissionCount, shouldShowRenewalReminder } from "@/services/dietyuk-db";
import type { MissionSlot } from "@/types/dietyuk";

const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];
const SLOT_LABEL: Record<MissionSlot, { emoji: string; name: string }> = {
  pagi: { emoji: "🌅", name: "Pagi" },
  siang: { emoji: "☀️", name: "Siang" },
  malam: { emoji: "🌙", name: "Malam" },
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
  const initials = getUserInitials(db.user.name);

  return (
    <div className="space-y-4 sm:space-y-5 pb-2">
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

      {/* 1. Simple Greeting & Key Metrics */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full dy-grad text-white font-display font-extrabold text-sm grid place-items-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              Halo, <span className="font-semibold text-slate-700">{db.user.name}</span> •{" "}
              {db.user.city}
            </p>
            <h2 className="font-display font-extrabold text-lg text-slate-900 leading-tight truncate">
              {completedMissionsCount === 3
                ? "Target hari ini selesai 🎉"
                : `Tinggal ${3 - completedMissionsCount} foto lagi hari ini`}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
            {db.streak.currentStreak} Hari Streak
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold">
            <Snowflake className="w-3.5 h-3.5 text-sky-500" />
            {remainingFreeze}/1 Freeze
          </span>
        </div>
      </section>

      {/* 2. Primary Action Card: Today's 3 Photos */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-indigo-600">Hari ke-{activeDay.dayNumber}</p>
            <h2 className="font-display font-extrabold text-lg text-slate-900">
              Catatan Foto Hari Ini
            </h2>
          </div>
          <span
            className={cn(
              "font-display font-extrabold text-sm px-3 py-1 rounded-full",
              completedMissionsCount === 3
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-indigo-50 border border-indigo-100 text-indigo-700",
            )}
          >
            {progressRatioLabel}
          </span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {SLOT_ORDER.map((slot) => {
            const mission = activeDay.missions[slot];
            const label = SLOT_LABEL[slot];
            return (
              <Link
                key={slot}
                to="/track"
                search={{ slot }}
                className={cn(
                  "rounded-2xl p-3 sm:p-4 border text-center transition flex flex-col items-center justify-between min-h-[104px]",
                  mission.completed
                    ? "bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50 text-slate-900"
                    : "bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 text-slate-700",
                )}
              >
                <span className="text-xs font-bold text-slate-600">
                  {label.emoji} {label.name}
                </span>
                <div className="my-1.5 text-2xl">
                  {mission.completed ? (
                    (mission.photoEmoji ?? "✅")
                  ) : (
                    <Camera className="w-5 h-5 text-indigo-600 mx-auto" />
                  )}
                </div>
                <span
                  className={cn(
                    "text-[11px] font-bold",
                    mission.completed ? "text-emerald-700" : "text-indigo-600",
                  )}
                >
                  {mission.completed ? "Selesai ✓" : "Ambil Foto"}
                </span>
              </Link>
            );
          })}
        </div>

        <Link
          to="/track"
          className="w-full py-3 px-4 rounded-2xl dy-grad text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition"
        >
          <Camera className="w-4 h-4" />
          {completedMissionsCount === 3
            ? "Lihat Catatan Hari Ini"
            : `Jepret Foto ke-${completedMissionsCount + 1}`}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 3. Simple Secondary Grid: Journey Map + Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Perjalanan Hari */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-base text-slate-900">
              Perjalanan Harian
            </h2>
            <span className="text-xs text-slate-500">Rekor: {db.streak.longestStreak} hari</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {db.days.map((day) => {
              const count = getCompletedMissionCount(day);
              const isSelected = day.dayNumber === selectedMapDay;
              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => setSelectedMapDay(day.dayNumber)}
                  className={cn(
                    "p-3 rounded-2xl border text-left transition flex items-center gap-2.5",
                    day.status === "completed" && "bg-emerald-50/70 border-emerald-200",
                    day.status === "active" && "bg-indigo-50/70 border-indigo-500",
                    day.status === "locked" && "bg-slate-50 border-slate-200 opacity-75",
                    isSelected && "ring-2 ring-indigo-500/25",
                  )}
                >
                  <span
                    className={cn(
                      "w-8 h-8 rounded-xl grid place-items-center shrink-0",
                      day.status === "completed" && "bg-emerald-600 text-white",
                      day.status === "active" && "dy-grad text-white",
                      day.status === "locked" && "bg-slate-200 text-slate-500",
                    )}
                  >
                    {day.status === "completed" && <CheckCircle2 className="w-4 h-4" />}
                    {day.status === "active" && <Unlock className="w-4 h-4" />}
                    {day.status === "locked" && <Lock className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900">Day {day.dayNumber}</p>
                    <p className="text-[11px] text-slate-500">{count}/3 foto</p>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
            Day {inspectedDay.dayNumber} ({inspectedDay.date}): <b>{inspectedCount}/3 foto</b>{" "}
            {inspectedDay.status === "completed"
              ? "— Selesai"
              : inspectedDay.status === "active"
                ? "— Aktif hari ini"
                : "— Terkunci"}
          </p>
        </section>

        {/* Clean Shortcuts: Yukie AI & Circle / Bestie+ */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <Link
            to="/yukie"
            className="rounded-3xl bg-white border border-slate-200/90 p-4 hover:border-slate-300 hover:bg-slate-50/50 transition flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 grid place-items-center text-slate-800 shrink-0">
                <Bot className="w-5 h-5 text-indigo-600" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 truncate">Yukie AI Reminder</p>
                <p className="text-xs text-slate-500 truncate">
                  {persona.emoji} {persona.name} • {db.yukie.isPaused ? "Dijeda" : "Aktif"}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            to="/circle"
            className="rounded-3xl bg-white border border-slate-200/90 p-4 hover:border-slate-300 hover:bg-slate-50/50 transition flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 grid place-items-center text-slate-800 shrink-0">
                <Users className="w-5 h-5 text-indigo-600" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 truncate">
                  Diet Bareng & Strava
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {db.sessions.length} agenda tersedia di {db.user.city}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            to="/bestie"
            className="sm:col-span-2 lg:col-span-1 rounded-3xl bg-slate-900 text-white p-4 hover:bg-slate-800 transition flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-white/10 grid place-items-center text-amber-300 shrink-0">
                <Crown className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate">
                  {isBestiePlus ? "Membership Bestie+ Aktif" : "Upgrade ke Bestie+ VIP"}
                </p>
                <p className="text-xs text-slate-300 truncate">
                  {isBestiePlus
                    ? "Kelola status langganan & Streak Freeze"
                    : "Buka Yukie AI WA, Grup Eksklusif & Strava"}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
