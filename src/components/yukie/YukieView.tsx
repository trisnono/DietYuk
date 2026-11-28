import { Link, useNavigate } from "@tanstack/react-router";
import {
  BellOff,
  BellRing,
  Camera,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Moon,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getNextIncompleteSlot } from "@/services/dietyuk-db";
import type { MissionSlot, YukiePersonaId } from "@/types/dietyuk";

const SLOT_LABELS: Record<MissionSlot, string> = {
  pagi: "Pagi • Fuel Up",
  siang: "Siang • Balanced & Move",
  malam: "Malam • Mindful Closing",
};

export function YukieView() {
  const navigate = useNavigate();
  const { db, activeDay, progressRatioLabel, selectYukiePersona, updateYukieSettings } =
    useDietYuk();

  const [previewQuietMode, setPreviewQuietMode] = useState(false);

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const effectiveRatio: "0/3" | "1/3" | "2/3" =
    progressRatioLabel === "3/3" ? "2/3" : progressRatioLabel;
  const isCompletedToday = progressRatioLabel === "3/3";

  const activePersona = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const targetSlot = getNextIncompleteSlot(activeDay);
  const canSendReminder = !db.yukie.isPaused && !previewQuietMode && !isCompletedToday;

  const handleOpenDirectCamera = () => {
    navigate({
      to: "/track",
      search: { slot: targetSlot, source: "yukie-wa" },
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-2">
      {/* Simple Status Banner */}
      <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-wa">
            Yukie AI • Pengingat WhatsApp
          </span>
          <h2 className="mt-0.5 font-display font-extrabold text-lg sm:text-xl text-slate-900">
            {db.yukie.isPaused ? "Pengingat Sedang Dijeda" : "Pengingat Otomatis Aktif"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Nomor terdaftar: <b className="text-slate-700">{db.user.whatsappNumber}</b> • Berhenti
            otomatis saat 3/3 selesai.
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateYukieSettings({ isPaused: !db.yukie.isPaused })}
          className={cn(
            "px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2 transition shrink-0",
            db.yukie.isPaused
              ? "bg-emerald-500 text-white hover:bg-emerald-600"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
        >
          {db.yukie.isPaused ? (
            <>
              <PlayCircle className="w-4 h-4" />
              Aktifkan Lagi
            </>
          ) : (
            <>
              <PauseCircle className="w-4 h-4" />
              Jeda Sementara
            </>
          )}
        </button>
      </section>

      {/* Clean 2-Column Layout: Settings Left, Live Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="lg:col-span-6 space-y-4">
          {/* 1. Persona Switcher */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-base text-slate-900">
                Gaya Bahasa Yukie
              </h2>
              <span className="text-xs text-slate-500">
                {isBestiePlus ? "Semua aktif" : "1 gratis"}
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
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Gratis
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

          {/* 2. Quiet Hours */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-indigo-50 text-brand-600 grid place-items-center shrink-0">
                  <Moon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                    Jam Hening ({db.yukie.quietHoursStart}–{db.yukie.quietHoursEnd})
                  </h2>
                  <p className="text-xs text-slate-500">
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
                  "px-3.5 py-1.5 rounded-full text-xs font-bold border transition shrink-0",
                  db.yukie.quietHoursEnabled
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200",
                )}
              >
                {db.yukie.quietHoursEnabled ? "Aktif" : "Nonaktif"}
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1.5">
                {canSendReminder ? (
                  <BellRing className="w-3.5 h-3.5 text-wa" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-amber-600" />
                )}
                Pratinjau pesan:
              </span>
              <button
                type="button"
                onClick={() => setPreviewQuietMode((v) => !v)}
                className="font-bold text-brand-600 hover:underline"
              >
                {previewQuietMode ? "Lihat Jam Aktif" : "Cek Mode Jam Hening"}
              </button>
            </div>
          </section>

          {/* 3. Personalisasi Alergi & Tujuan Sehat */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Personalisasi Alergi & Target AI
              </h2>
              <Link
                to="/profile"
                className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700"
              >
                Ubah di Profil &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Tujuan</span>
                <span className="font-extrabold text-slate-800">
                  {db.user.goal === "turun_berat"
                    ? "Turun Berat"
                    : db.user.goal === "naik_berat"
                      ? "Naik Berat"
                      : "Jaga Berat / Sehat"}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">
                  Target Kalori
                </span>
                <span className="font-extrabold text-emerald-700">
                  {db.user.dailyCalorieTarget ?? 1600} kkal/hari
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-700">Pantangan Alergi Terdaftar:</p>
              <div className="flex flex-wrap gap-1.5">
                {db.user.allergies && db.user.allergies.length > 0 ? (
                  db.user.allergies.map((a) => (
                    <span
                      key={a}
                      className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]"
                    >
                      ✓ Bebas {a}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 italic">Tidak ada alergi makanan</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 pt-1">
                Yukie AI otomatis memfilter saran piring agar tidak menyarankan bahan yang memicu
                alergi.
              </p>
            </div>
          </section>
        </div>

        {/* RIGHT: Clean WhatsApp Message Preview */}
        <section className="lg:col-span-6 rounded-3xl overflow-hidden border border-slate-200 shadow-xs bg-white">
          <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full dy-grad grid place-items-center font-display font-extrabold text-sm">
                Y
              </span>
              <div>
                <p className="font-bold text-sm">Yukie AI</p>
                <p className="text-[11px] text-emerald-100">
                  {db.yukie.isPaused
                    ? "Dijeda"
                    : previewQuietMode
                      ? "Mode Hening"
                      : "Aktif di WhatsApp"}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15">
              {activePersona.emoji} {activePersona.name}
            </span>
          </div>

          <div className="dy-wa-bg p-4 min-h-[320px] flex flex-col justify-center gap-3">
            {canSendReminder ? (
              <>
                {activePersona.sampleMessages[effectiveRatio].map((msg, i) => (
                  <div
                    key={`${db.yukie.selectedPersona}-${effectiveRatio}-${i}`}
                    className="bg-white rounded-2xl rounded-tl-none p-3.5 max-w-[90%] shadow-xs text-xs sm:text-sm text-slate-800"
                  >
                    <p>{msg}</p>
                  </div>
                ))}

                <div className="bg-white rounded-2xl rounded-tl-none p-3 max-w-[90%] shadow-xs">
                  <button
                    type="button"
                    onClick={handleOpenDirectCamera}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-wa font-bold text-xs sm:text-sm border border-emerald-200 flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4" />
                    Buka Kamera ({SLOT_LABELS[targetSlot]})
                  </button>
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-xs rounded-2xl bg-white/95 p-5 text-center shadow-xs space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-display font-extrabold text-sm text-slate-900">
                  {isCompletedToday
                    ? "Target 3/3 Hari Ini Selesai 🎉"
                    : db.yukie.isPaused
                      ? "Pengingat Sedang Dijeda"
                      : `Jam Hening (${db.yukie.quietHoursStart}–${db.yukie.quietHoursEnd})`}
                </p>
                <p className="text-xs text-slate-500">
                  {isCompletedToday
                    ? "Yukie tidak akan mengirim pesan lagi hari ini."
                    : db.yukie.isPaused
                      ? "Klik Aktifkan Lagi di atas kapan saja kamu siap."
                      : "Pengingat ditahan sementara hingga jam aktif pagi."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
