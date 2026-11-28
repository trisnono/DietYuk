import { useNavigate } from "@tanstack/react-router";
import {
  BellOff,
  BellRing,
  Camera,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  Moon,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getNextIncompleteSlot, isWithinQuietHours } from "@/services/dietyuk-db";
import type { MissionSlot, YukiePersonaId } from "@/types/dietyuk";

type SimProgressKey = "0/3" | "1/3" | "2/3";

const SIM_TIME_OPTIONS = [
  { label: "08.00 WIB (Pagi)", hour: 8, minute: 0 },
  { label: "13.00 WIB (Siang)", hour: 13, minute: 0 },
  { label: "19.30 WIB (Malam)", hour: 19, minute: 30 },
  { label: "23.15 WIB (Quiet Hours)", hour: 23, minute: 15 },
  { label: "05.45 WIB (Quiet Hours)", hour: 5, minute: 45 },
];

const RATIO_TO_SLOT: Record<SimProgressKey, { slot: MissionSlot; label: string }> = {
  "0/3": { slot: "pagi", label: "ke-1 (Pagi • Fuel Up)" },
  "1/3": { slot: "siang", label: "ke-2 (Siang • Balanced & Move)" },
  "2/3": { slot: "malam", label: "ke-3 (Malam • Mindful Closing)" },
};

export function YukieView() {
  const navigate = useNavigate();
  const { db, activeDay, progressRatioLabel, selectYukiePersona, updateYukieSettings } =
    useDietYuk();

  const [simProgress, setSimProgress] = useState<SimProgressKey | "live">("live");
  const [simTimeIdx, setSimTimeIdx] = useState<number>(2); // default 19.30 WIB
  const [waCommandLog, setWaCommandLog] = useState<string | null>(null);

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const effectiveRatio: SimProgressKey =
    simProgress === "live"
      ? progressRatioLabel === "3/3"
        ? "2/3"
        : progressRatioLabel
      : simProgress;

  const isLiveCompleted = simProgress === "live" && progressRatioLabel === "3/3";

  const selectedTime = SIM_TIME_OPTIONS[simTimeIdx]!;
  const simDate = new Date(2026, 10, 28, selectedTime.hour, selectedTime.minute, 0);
  const inQuietHours =
    db.yukie.quietHoursEnabled &&
    isWithinQuietHours(simDate, db.yukie.quietHoursStart, db.yukie.quietHoursEnd);

  const canSendReminder = !db.yukie.isPaused && !inQuietHours && !isLiveCompleted;
  const activePersona = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const targetSlot: MissionSlot =
    simProgress === "live" ? getNextIncompleteSlot(activeDay) : RATIO_TO_SLOT[effectiveRatio].slot;

  const handleOpenDirectCamera = () => {
    navigate({
      to: "/track",
      search: { slot: targetSlot, source: "yukie-wa" },
    });
  };

  const handleWaCommand = (cmd: "PAUSE" | "RESUME") => {
    const pausing = cmd === "PAUSE";
    updateYukieSettings({ isPaused: pausing });
    setWaCommandLog(
      pausing
        ? 'Kamu membalas "PAUSE" → Yukie AI berhenti mengirim pengingat sampai kamu ketik RESUME.'
        : 'Kamu membalas "RESUME" → Yukie AI aktif kembali menjaga progres harianmu!',
    );
  };

  return (
    <div className="space-y-5 pb-2">
      {/* Header Banner */}
      <section className="rounded-3xl bg-slate-900 text-white p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-extrabold tracking-wider uppercase text-emerald-400">
              YUKIE AI • WHATSAPP REMINDER AGENT
            </span>
            <h1 className="mt-1 font-display font-extrabold text-xl sm:text-2xl">
              Anti-Lupa & Anti-Mager di WhatsApp
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
              Yukie AI otomatis chat saat progres masih <b>0/3</b>, <b>1/3</b>, atau <b>2/3</b>{" "}
              lengkap dengan <b>1-Klik Direct Camera Link</b>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => updateYukieSettings({ isPaused: !db.yukie.isPaused })}
            className={cn(
              "px-4 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition shrink-0",
              db.yukie.isPaused
                ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                : "bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30",
            )}
          >
            {db.yukie.isPaused ? (
              <>
                <PlayCircle className="w-4 h-4" />
                Resume Reminder
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4" />
                Pause Reminder
              </>
            )}
          </button>
        </div>
      </section>

      {/* RWD 2-Column Layout: Left Controls & Settings, Right Interactive WA Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Persona, Progress Mode, Quiet Hours & Pause */}
        <div className="lg:col-span-6 space-y-4">
          {/* 3 Persona Switcher */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-base text-slate-900">
                1. Pilih Persona Yukie AI
              </h2>
              <span className="text-[11px] font-bold text-slate-500">
                {isBestiePlus ? "Semua terbuka 💜" : "Starter: 1 gratis"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(Object.keys(YUKIE_PERSONAS) as YukiePersonaId[]).map((pid) => {
                const p = YUKIE_PERSONAS[pid];
                const active = db.yukie.selectedPersona === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => selectYukiePersona(pid)}
                    className={cn(
                      "p-3 rounded-2xl border text-left transition",
                      active
                        ? "border-brand-600 bg-indigo-50 ring-2 ring-brand-500/20"
                        : "border-slate-200 bg-white hover:border-slate-300",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{p.emoji}</span>
                      {p.isVipOnly ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-slate-900 text-amber-300">
                          {isBestiePlus ? (
                            <Crown className="w-2.5 h-2.5" />
                          ) : (
                            <Lock className="w-2.5 h-2.5" />
                          )}
                          VIP
                        </span>
                      ) : (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          GRATIS
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs font-extrabold text-slate-900">{p.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{p.tagline}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Progress Status Simulation (0/3, 1/3, 2/3) */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <h2 className="font-display font-extrabold text-base text-slate-900">
              2. Simulasi Status Progres Harian
            </h2>
            <p className="text-xs text-slate-500">
              Lihat bagaimana pesan Yukie AI menyesuaikan progres yang belum lengkap:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "live", label: `Live (${progressRatioLabel})` },
                  { id: "0/3", label: "Belum Mulai (0/3)" },
                  { id: "1/3", label: "Baru Pagi (1/3)" },
                  { id: "2/3", label: "Tinggal Malam (2/3)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSimProgress(opt.id)}
                  className={cn(
                    "px-3 py-2 rounded-xl border text-xs font-bold transition",
                    simProgress === opt.id
                      ? "dy-grad text-white border-transparent shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Quiet Hours (22.00 - 06.30) & Pause Settings */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 text-brand-600 grid place-items-center">
                  <Moon className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                    3. Quiet Hours ({db.yukie.quietHoursStart}–{db.yukie.quietHoursEnd})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Jam hening otomatis biar nggak ganggu tidur kamu
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateYukieSettings({ quietHoursEnabled: !db.yukie.quietHoursEnabled })
                }
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-extrabold border transition",
                  db.yukie.quietHoursEnabled
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200",
                )}
              >
                {db.yukie.quietHoursEnabled ? "Aktif ✅" : "Nonaktif"}
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
                <Clock className="w-3.5 h-3.5 text-brand-600" />
                Simulasi Jam Pengiriman WA:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SIM_TIME_OPTIONS.map((t, idx) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setSimTimeIdx(idx)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition",
                      simTimeIdx === idx
                        ? "border-brand-600 bg-indigo-50 text-brand-700"
                        : "border-slate-200 bg-slate-50 text-slate-600",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Rule Status Box */}
            <div
              className={cn(
                "rounded-2xl p-3 border text-xs flex items-start gap-2.5",
                canSendReminder
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-amber-50 border-amber-200 text-amber-900",
              )}
            >
              {canSendReminder ? (
                <BellRing className="w-4 h-4 shrink-0 mt-0.5 text-wa" />
              ) : (
                <BellOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <div>
                <p className="font-extrabold">
                  {db.yukie.isPaused
                    ? "Pengingat Dijeda (Status: PAUSE)"
                    : isLiveCompleted
                      ? "Progres Hari Ini Sudah 3/3! 🎉"
                      : inQuietHours
                        ? `Ditahan — Sedang Quiet Hours (${db.yukie.quietHoursStart}–${db.yukie.quietHoursEnd})`
                        : `Siap Kirim Reminder WhatsApp (${effectiveRatio})`}
                </p>
                <p className="mt-0.5 text-[11px] opacity-85">
                  {db.yukie.isPaused
                    ? "Klik Resume Reminder atau balas RESUME di chat WA untuk mengaktifkan lagi."
                    : isLiveCompleted
                      ? "Yukie otomatis berhenti nge-chat karena target 3/3 kamu hari ini sudah sah."
                      : inQuietHours
                        ? "Yukie menahan notifikasi agar istirahatmu tenang. Reminder lanjut jam 06.30 WIB."
                        : `Target WA: ${db.user.whatsappNumber} • Persona: ${activePersona.name}`}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT: Live WhatsApp Simulator */}
        <section className="lg:col-span-6 rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white">
          <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full dy-grad grid place-items-center font-display font-extrabold">
                Y
              </span>
              <div>
                <p className="font-bold text-sm flex items-center gap-1.5">
                  Yukie AI
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-400 text-slate-900 font-extrabold">
                    BOT
                  </span>
                </p>
                <p className="text-[11px] text-emerald-100">
                  {db.yukie.isPaused
                    ? "dijeda (PAUSE)"
                    : inQuietHours
                      ? "mode hening (Quiet Hours)"
                      : "online • WhatsApp Agent"}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15">
              {activePersona.emoji} {activePersona.name}
            </span>
          </div>

          <div className="dy-wa-bg p-4 min-h-[380px] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-center">
                <span className="text-[11px] font-semibold bg-white/85 px-2.5 py-0.5 rounded-full text-slate-600">
                  Hari ini • {selectedTime.label.split(" ")[0]} WIB
                </span>
              </div>

              {canSendReminder ? (
                <>
                  {activePersona.sampleMessages[effectiveRatio].map((msg, i) => (
                    <div
                      key={`${db.yukie.selectedPersona}-${effectiveRatio}-${i}`}
                      className="dy-pop bg-white rounded-2xl rounded-tl-none p-3 max-w-[90%] shadow-xs text-xs sm:text-sm text-slate-800"
                    >
                      <p>{msg}</p>
                      <p className="text-[10px] text-right text-slate-400 mt-1">
                        {selectedTime.label.split(" ")[0]}
                      </p>
                    </div>
                  ))}

                  {/* 1-Klik Direct Camera Link Bubble */}
                  <div className="dy-pop bg-white rounded-2xl rounded-tl-none p-3 max-w-[92%] shadow-xs space-y-2">
                    <button
                      type="button"
                      onClick={handleOpenDirectCamera}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-wa font-extrabold text-xs sm:text-sm border border-emerald-200 flex items-center justify-center gap-2 transition"
                    >
                      <Camera className="w-4 h-4" />
                      📷 Buka Kamera & Selesaikan Foto {RATIO_TO_SLOT[effectiveRatio].label}
                    </button>
                    <p className="text-[11px] text-slate-500">
                      Link langsung:{" "}
                      <code className="text-brand-700">/track?slot={targetSlot}</code> • Ketik{" "}
                      <b>PAUSE</b> buat jeda pengingat
                    </p>
                  </div>
                </>
              ) : (
                <div className="dy-pop mx-auto max-w-xs rounded-2xl bg-white/95 p-4 text-center shadow-sm space-y-2 my-8">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-display font-extrabold text-sm text-slate-900">
                    {isLiveCompleted
                      ? "3/3 Selesai! Yukie Tidak Mengirim Spam 🎉"
                      : db.yukie.isPaused
                        ? "Pengingat Dijeda (PAUSE)"
                        : "Quiet Hours Aktif (22.00–06.30)"}
                  </p>
                  <p className="text-xs text-slate-600">
                    {isLiveCompleted
                      ? "Ubah simulasi ke 0/3, 1/3, atau 2/3 di sebelah untuk melihat chat reminder."
                      : db.yukie.isPaused
                        ? "Yukie menunggu sampai kamu menekan Resume Reminder."
                        : "Pilih jam aktif (misal 19.30 WIB) untuk melihat simulasi pesan WA."}
                  </p>
                </div>
              )}

              {waCommandLog && (
                <div className="dy-pop bg-[#DCF8C6] rounded-2xl rounded-tr-none p-2.5 max-w-[88%] ml-auto text-xs text-slate-800 shadow-xs">
                  {waCommandLog}
                </div>
              )}
            </div>

            {/* Quick Reply Simulator */}
            <div className="bg-white/90 rounded-2xl p-2.5 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-wa" />
                Simulasi balas WA:
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleWaCommand("PAUSE")}
                  className="h-7 px-2.5 text-[11px] font-bold rounded-lg"
                >
                  Ketik PAUSE
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleWaCommand("RESUME")}
                  className="h-7 px-2.5 text-[11px] font-bold rounded-lg border-emerald-300 text-emerald-700"
                >
                  Ketik RESUME
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
