import { Link } from "@tanstack/react-router";
import {
  Activity,
  Check,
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
    title: "Easy Run Taman Kota",
    type: "Run",
    distanceKm: 4.5,
    durationMinutes: 31,
    paceLabel: "6:53 /km",
    steps: 5850,
  },
  {
    title: "Jalan Cepat 7.000 Langkah",
    type: "Walk",
    distanceKm: 5.1,
    durationMinutes: 54,
    paceLabel: "10:35 /km",
    steps: 7120,
  },
  {
    title: "Treadmill & Latihan Beban",
    type: "WeightTraining",
    distanceKm: 2.2,
    durationMinutes: 42,
    paceLabel: "Sesi Gym",
    steps: 3400,
  },
];

export function StravaClubCard({
  onGoToGroupChat,
}: {
  onGoToGroupChat?: () => void;
}) {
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
  const [manualChallengeJoined, setManualChallengeJoined] = useState<boolean>(false);

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const strava = db.strava;
  const totalWeeklyKm = strava.activities.reduce((sum, a) => sum + a.distanceKm, 0);
  const targetPct = Math.min(100, Math.round((totalWeeklyKm / strava.weeklyTargetKm) * 100));

  const manualChallengeSection = (
    <div className="rounded-xl bg-[#F7F7F7] border border-[#EDEDED] p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#5A8F6E]/10 text-[#5A8F6E] grid place-items-center shrink-0 mt-0.5">
            <Footprints className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A8F6E]">
              Challenge Manual • Tanpa Strava
            </span>
            <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
              Challenge Jalan 5000 Langkah / Hari
            </h3>
            <p className="text-xs text-[#4A4A4A] mt-0.5 leading-relaxed">
              Challenge Jalan 5000 Langkah / Hari - Screenshot langkah HP kamu di Group Chat tiap
              jam 20.00
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setManualChallengeJoined((v) => !v)}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0",
            manualChallengeJoined
              ? "bg-white border border-[#5A8F6E] text-[#5A8F6E]"
              : "bg-[#5A8F6E] hover:bg-[#4B785D] text-white",
          )}
        >
          {manualChallengeJoined ? "✓ Ikut Challenge" : "Ikut Challenge"}
        </button>
      </div>
      {onGoToGroupChat && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onGoToGroupChat}
            className="text-[11px] font-semibold text-[#5A8F6E] hover:underline"
          >
            Setor Screenshot di Group Chat →
          </button>
        </div>
      )}
    </div>
  );

  const handleSyncPreset = (preset: SyncStravaInput) => {
    const res = syncStravaActivity(preset);
    if (!res) return;
    if (res.missionResult?.justCompletedDay) {
      setSyncNotice(`"${preset.title}" tersinkron. Progres hari ini 3/3 lengkap.`);
    } else if (res.activity.syncedToMission) {
      setSyncNotice(`"${preset.title}" tersinkron dan melengkapi catatan siang.`);
    } else {
      setSyncNotice(`"${preset.title}" berhasil ditarik dari Strava.`);
    }
  };

  const handleShare = (activityId: string) => {
    shareStravaToCircle(activityId);
    setSharedIds((prev) => ({ ...prev, [activityId]: true }));
  };

  // Non-subscriber preview
  if (!isBestiePlus) {
    return (
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4 text-[#1A1A1A]">
        {manualChallengeSection}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
              <Lock className="w-3 h-3 text-[#8A8A8A]" />
              Strava Club Sync • Bestie+
            </span>
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#1A1A1A]">
              Hubungkan Strava & Sinkronisasi Aktivitas
            </h2>
            <p className="text-xs text-[#8A8A8A] leading-relaxed">
              Bergabung dengan{" "}
              <span className="font-semibold text-[#1A1A1A]">{strava.clubName}</span> (
              {strava.clubMembersCount} member), auto-sync jarak ke misi harian, dan bagikan
              pencapaian.
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-1.5 sm:items-end">
            <div className="flex flex-wrap gap-2">
              <a
                href="https://www.strava.com/clubs"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl border border-[#EDEDED] bg-[#F7F7F7] hover:border-[#1A1A1A] text-[#1A1A1A] font-semibold text-xs transition inline-flex items-center gap-1.5"
              >
                Buka di Strava
              </a>
              <Link
                to="/bestie"
                className="px-5 py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs transition text-center inline-flex items-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5" />
                Buka Strava di Bestie+
              </Link>
            </div>
            <p className="text-[11px] text-[#8A8A8A]">
              Belum punya Strava? Tetap bisa ikut challenge manual di atas.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Subscriber view
  return (
    <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4 text-[#1A1A1A]">
      {manualChallengeSection}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A] shrink-0">
            <Activity className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display font-bold text-base text-[#1A1A1A]">Strava Club Sync</h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#5A8F6E]">
                VIP Aktif
              </span>
            </div>
            <p className="text-xs text-[#8A8A8A]">
              {strava.clubName} • {strava.clubMembersCount} Member
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href="https://www.strava.com/clubs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl border border-[#EDEDED] bg-[#F7F7F7] hover:border-[#1A1A1A] text-[#1A1A1A] font-semibold text-xs transition"
            >
              Buka di Strava
            </a>
            {strava.connected ? (
              <>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#EDEDED] bg-[#F7F7F7] text-[#1A1A1A]">
                  <Check className="w-3.5 h-3.5 text-[#5A8F6E] stroke-[2.5]" />
                  Terhubung ({strava.athleteHandle})
                </span>
                <button
                  type="button"
                  onClick={disconnectStravaAccount}
                  title="Putuskan koneksi Strava"
                  className="p-2 rounded-xl border border-[#EDEDED] text-[#8A8A8A] hover:text-[#1A1A1A]"
                >
                  <Unlink className="w-4 h-4 stroke-[1.75]" />
                </button>
              </>
            ) : (
              <Button
                type="button"
                onClick={connectStravaAccount}
                className="h-9 px-4 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
              >
                <Link2 className="w-4 h-4 stroke-[1.75]" />
                Hubungkan Akun Strava
              </Button>
            )}
          </div>
          <p className="text-[11px] text-[#8A8A8A]">
            Belum punya Strava? Tetap bisa ikut challenge manual di atas.
          </p>
        </div>
      </div>

      {strava.connected && (
        <div className="space-y-4 pt-2">
          {/* Target Mingguan */}
          <div className="p-4 rounded-xl border border-[#EDEDED] bg-white space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8A8A8A]">Target Jarak Mingguan Club:</span>
              <span className="font-bold text-[#1A1A1A]">
                {totalWeeklyKm.toFixed(1)} / {strava.weeklyTargetKm} KM
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EDEDED] overflow-hidden">
              <div
                className="h-full bg-[#5A8F6E] rounded-full transition-all"
                style={{ width: `${targetPct}%` }}
              />
            </div>
          </div>

          {/* Preset Workouts */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1A1A1A]">Simulasi Sinkronisasi Aktivitas:</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {STRAVA_PRESET_WORKOUTS.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => handleSyncPreset(item)}
                  className="p-3 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] bg-white text-left transition"
                >
                  <p className="text-xs font-semibold text-[#1A1A1A] truncate">{item.title}</p>
                  <p className="text-[11px] text-[#8A8A8A] mt-0.5">
                    {item.distanceKm} km • {item.durationMinutes} menit
                  </p>
                </button>
              ))}
            </div>
          </div>

          {syncNotice && <p className="text-xs text-[#5A8F6E] font-medium">{syncNotice}</p>}
        </div>
      )}
    </section>
  );
}
