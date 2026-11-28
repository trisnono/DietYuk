import { Link } from "@tanstack/react-router";
import {
  Activity,
  CheckCircle2,
  Crown,
  Flame,
  Footprints,
  Link2,
  Lock,
  RefreshCw,
  Share2,
  ThumbsUp,
  Unlink,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";
import type { SyncStravaInput } from "@/services/dietyuk-db";

const STRAVA_PRESET_WORKOUTS: SyncStravaInput[] = [
  {
    title: "Evening Easy Run CFD / Taman Kota",
    type: "Run",
    distanceKm: 4.5,
    durationMinutes: 31,
    paceLabel: "6:53 /km",
    steps: 5850,
  },
  {
    title: "Brisk Walk 7.000 Langkah Sore",
    type: "Walk",
    distanceKm: 5.1,
    durationMinutes: 54,
    paceLabel: "10:35 /km",
    steps: 7120,
  },
  {
    title: "Buddy Gym Treadmill & Strength",
    type: "WeightTraining",
    distanceKm: 2.2,
    durationMinutes: 42,
    paceLabel: "Gym Sesi",
    steps: 3400,
  },
];

export function StravaClubCard() {
  const {
    db,
    connectStravaAccount,
    disconnectStravaAccount,
    toggleStravaAutoSync,
    syncStravaActivity,
    giveStravaKudos,
    shareStravaToCircle,
  } = useDietYuk();

  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [sharedIds, setSharedIds] = useState<Record<string, boolean>>({});

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const strava = db.strava;
  const totalWeeklyKm = strava.activities.reduce((sum, a) => sum + a.distanceKm, 0);
  const targetPct = Math.min(100, Math.round((totalWeeklyKm / strava.weeklyTargetKm) * 100));

  const handleSyncPreset = (preset: SyncStravaInput) => {
    const res = syncStravaActivity(preset);
    if (!res) return;
    if (res.missionResult?.justCompletedDay) {
      setSyncNotice(
        `🔥 "${preset.title}" tersinkron & Misi Siang terisi! Progres hari ini jadi 3/3 (Auto-Unlock aktif!)`,
      );
    } else if (res.activity.syncedToMission) {
      setSyncNotice(
        `✅ "${preset.title}" tersinkron & otomatis melengkapi misi Siang (Balanced & Move)!`,
      );
    } else {
      setSyncNotice(`✅ "${preset.title}" berhasil ditarik dari Strava!`);
    }
  };

  const handleShare = (activityId: string) => {
    shareStravaToCircle(activityId);
    setSharedIds((prev) => ({ ...prev, [activityId]: true }));
  };

  // Non-subscriber locked preview
  if (!isBestiePlus) {
    return (
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-orange-950/80 text-white p-5 sm:p-6 border border-orange-500/30 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#FC4C02] text-white">
              <Lock className="w-3 h-3" />
              KHUSUS MEMBER BESTIE+ • STRAVA CLUB SYNC
            </div>
            <h2 className="font-display font-extrabold text-lg sm:text-xl leading-snug">
              Hubungkan Strava & Auto-Isi Misi Siang (Balanced & Move) 🏃‍♀️
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Lari atau jalan kaki pakai Strava? Member <b>DietYuk Bestie+</b> bisa gabung{" "}
              <span className="text-orange-300 font-bold">{strava.clubName}</span> (
              {strava.clubMembersCount} member), auto-sync jarak ke misi harian, dan pamer pace
              langsung ke Group Chat!
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-2 sm:items-end">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs">
              <p className="font-bold text-orange-300">🏅 Target Mingguan Club</p>
              <p className="text-slate-200 mt-0.5">15 KM / minggu • Pace Santai No Judge</p>
            </div>
            <Link
              to="/bestie"
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-[#FC4C02] hover:bg-orange-600 text-white font-extrabold text-xs sm:text-sm text-center inline-flex items-center justify-center gap-1.5 shadow-lg shadow-orange-950/40 transition"
            >
              <Crown className="w-4 h-4" />
              Upgrade Bestie+ untuk Buka Strava
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Subscriber unlocked view
  return (
    <section className="rounded-3xl bg-white border-2 border-orange-200/90 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FC4C02] text-white grid place-items-center shadow-md shadow-orange-500/25 shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                Strava Club Sync
              </h2>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-100 text-[#FC4C02]">
                BESTIE+ VIP
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {strava.clubName} • {strava.clubMembersCount} Member Aktif
            </p>
          </div>
        </div>

        {strava.connected ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Terhubung ({strava.athleteHandle})
            </span>
            <button
              type="button"
              onClick={disconnectStravaAccount}
              title="Putuskan koneksi Strava"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
            >
              <Unlink className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Button
            type="button"
            onClick={connectStravaAccount}
            className="h-10 px-4 rounded-xl bg-[#FC4C02] hover:bg-orange-600 text-white font-extrabold text-xs shadow-md shadow-orange-500/20"
          >
            <Link2 className="w-4 h-4" />
            Hubungkan Akun Strava
          </Button>
        )}
      </div>

      {!strava.connected ? (
        <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-4 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-extrabold text-slate-900">
              Status Bestie+ kamu aktif! Tinggal sambungin Strava-mu 1 klik.
            </p>
            <p className="mt-0.5 text-slate-600">
              Setiap aktivitas lari / jalan kaki di Strava bisa otomatis mengisi misi{" "}
              <b>Siang: Balanced & Move</b> tanpa perlu foto manual.
            </p>
          </div>
          <Button
            type="button"
            onClick={connectStravaAccount}
            className="shrink-0 h-9 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs"
          >
            Simulasi OAuth Strava →
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Weekly Club Distance & Auto-Sync Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700">Jarak Minggu Ini (Strava)</span>
                <span className="text-[#FC4C02] font-extrabold">
                  {totalWeeklyKm.toFixed(1)} / {strava.weeklyTargetKm} km
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white overflow-hidden border border-orange-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FC4C02] to-amber-500 transition-all duration-500"
                  style={{ width: `${targetPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-600">
                {targetPct >= 100
                  ? "🎉 Target mingguan tercapai! Siap rebutan posisi Top Streak."
                  : `Kurang ${(strava.weeklyTargetKm - totalWeeklyKm).toFixed(1)} km lagi buat capai target minggu ini.`}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  Auto-Sync ke Misi Siang (Balanced & Move)
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Otomatis catat olahraga Strava ke progres 3/3 harian
                </p>
              </div>
              <button
                type="button"
                onClick={toggleStravaAutoSync}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-extrabold border shrink-0 transition",
                  strava.autoSyncToSiangMission
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-white text-slate-600 border-slate-300",
                )}
              >
                {strava.autoSyncToSiangMission ? "ON ✅" : "OFF"}
              </button>
            </div>
          </div>

          {/* Sync Workout Presets */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-[#FC4C02]" />
              Tarik Aktivitas Terbaru dari Strava (Simulasi):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {STRAVA_PRESET_WORKOUTS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => handleSyncPreset(preset)}
                  className="text-left p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-orange-50 hover:border-orange-300 transition"
                >
                  <p className="text-xs font-extrabold text-slate-900 line-clamp-1">
                    {preset.type === "Run" ? "🏃" : preset.type === "WeightTraining" ? "🏋️" : "🚶"}{" "}
                    {preset.title}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#FC4C02]">
                    {preset.distanceKm} km • {preset.durationMinutes} mnt • {preset.paceLabel}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {syncNotice && (
            <div className="dy-pop rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
              {syncNotice}
            </div>
          )}

          {/* Activities Feed */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800">Aktivitas Strava Tersinkron:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {strava.activities.slice(0, 4).map((act) => (
                <div
                  key={act.id}
                  className="rounded-2xl border border-slate-200 p-3 bg-white flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-slate-900">{act.title}</p>
                      {act.syncedToMission && (
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Synced 3/3
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                      <span className="font-bold text-[#FC4C02]">{act.distanceKm} km</span>
                      <span>• {act.durationMinutes} mnt</span>
                      <span>• {act.paceLabel}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Footprints className="w-3 h-3" /> {act.steps.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => giveStravaKudos(act.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#FC4C02]"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      Kudos ({act.kudosCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(act.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline"
                    >
                      {sharedIds[act.id] ? (
                        <>
                          <Flame className="w-3.5 h-3.5 text-orange-500" />
                          Terkirim ke Chat ✅
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          Share ke Group Chat
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
