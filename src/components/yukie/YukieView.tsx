import { Link, useNavigate } from "@tanstack/react-router";
import {
  BellOff,
  BellRing,
  Camera,
  Check,
  CheckCircle2,
  Crown,
  Lock,
  Moon,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getNextIncompleteSlot } from "@/services/dietyuk-db";
import type { MissionSlot, YukiePersonaId } from "@/types/dietyuk";

const SLOT_LABELS: Record<MissionSlot, string> = {
  pagi: "Sarapan",
  siang: "Makan Siang",
  malam: "Makan Malam",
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
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Simple Status Banner */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">
            Yukie AI • Pendamping WhatsApp
          </span>
          <h2 className="mt-0.5 font-display font-bold text-lg text-[#1A1A1A]">
            {db.yukie.isPaused ? "Pengingat Sedang Dijeda" : "Pengingat Otomatis Aktif"}
          </h2>
          <p className="text-xs text-[#8A8A8A] mt-0.5">
            Nomor: <b className="text-[#1A1A1A]">{db.user.whatsappNumber}</b> • Pengingat berhenti
            otomatis saat 3/3 foto selesai.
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
                const active = db.yukie.selectedPersona === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => selectYukiePersona(pid)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition bg-white",
                      active
                        ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                        : "border-[#EDEDED] text-[#8A8A8A] hover:border-[#1A1A1A]",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1A1A1A]">{p.name}</span>
                      {p.isVipOnly ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                          VIP
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#5A8F6E]">
                          Gratis
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-[#8A8A8A] leading-snug">{p.tagline}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Workout Coach & Reminders */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 grid place-items-center shrink-0">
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

              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200 shrink-0">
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
    </div>
  );
}
