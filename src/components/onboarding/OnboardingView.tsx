import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Flame, LocateFixed, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { detectUserLocationFromBrowser } from "@/services/dietyuk-db";
import type { UserProfile, YukiePersonaId } from "@/types/dietyuk";

const AVATAR_CHOICES = ["🙋‍♀️", "🧑‍🎓", "👩‍💻", "🧔", "🏃‍♀️", "🥑"];

const GOAL_OPTIONS: Array<{
  id: UserProfile["goal"];
  emoji: string;
  title: string;
  desc: string;
}> = [
  {
    id: "turun_santai",
    emoji: "⚖️",
    title: "Turunin BB Pelan-Pelan",
    desc: "Tanpa timbang nasi & tanpa hitung kalori bikin stres.",
  },
  {
    id: "energi_fit",
    emoji: "⚡",
    title: "Biar Badan Lebih Enteng & Fit",
    desc: "Nggak gampang ngantuk pas kuliah atau ngantor.",
  },
  {
    id: "kebiasaan_sehat",
    emoji: "🌱",
    title: "Bangun Kebiasaan Sehat Konsisten",
    desc: "Cukup 3 jepretan sehari biar nggak gagal di minggu ke-1.",
  },
];

const ROLE_OPTIONS: Array<{ id: UserProfile["activityRole"]; label: string }> = [
  { id: "mahasiswa", label: "🎓 Mahasiswa" },
  { id: "pekerja_muda", label: "💼 Pekerja Muda" },
  { id: "freelancer", label: "💻 Freelancer / WFH" },
];

export function OnboardingView({ onDone }: { onDone?: () => void }) {
  const { db, completeOnboarding, enterDemoAsNadia } = useDietYuk();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState(db.user.name || "Nadia");
  const [city, setCity] = useState(db.user.city === "Sekitar Kamu" ? "" : db.user.city);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    db.user.locationCoords ?? null,
  );
  const [detectingGps, setDetectingGps] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState(db.user.whatsappNumber || "0812-8890-4321");
  const [goal, setGoal] = useState<UserProfile["goal"]>(db.user.goal);
  const [activityRole, setActivityRole] = useState<UserProfile["activityRole"]>(
    db.user.activityRole,
  );
  const [avatarEmoji, setAvatarEmoji] = useState(db.user.avatarEmoji || "🙋‍♀️");
  const [selectedPersona, setSelectedPersona] = useState<YukiePersonaId>(db.yukie.selectedPersona);

  const handleFinish = () => {
    completeOnboarding({
      name,
      city: city.trim() || "Sekitar Kamu",
      locationCoords: coords,
      whatsappNumber,
      goal,
      activityRole,
      avatarEmoji,
      selectedPersona,
    });
    onDone?.();
  };

  const handleDetectGps = async () => {
    setDetectingGps(true);
    const res = await detectUserLocationFromBrowser();
    setDetectingGps(false);
    setCity(res.city === "Sekitar Kamu" ? "" : res.city);
    setCoords(res.coords);
  };

  const handleQuickDemo = () => {
    enterDemoAsNadia();
    onDone?.();
  };

  const activePersonaMeta = YUKIE_PERSONAS[selectedPersona];

  return (
    <div className="min-h-dvh bg-gradient-to-br from-indigo-50 via-white to-emerald-50/60 flex items-center justify-center sm:p-6">
      <div className="w-full max-w-[460px] md:max-w-4xl lg:max-w-5xl min-h-dvh sm:min-h-[640px] bg-white sm:rounded-[2rem] sm:border sm:border-slate-200 sm:shadow-2xl sm:shadow-indigo-950/10 grid grid-cols-1 md:grid-cols-12 overflow-hidden relative">
        {/* Desktop/Tablet Left Brand Showcase Panel (md+) */}
        <aside className="hidden md:flex md:col-span-5 dy-grad text-white p-7 lg:p-9 flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none -top-16 -right-16 absolute w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none bottom-0 -left-12 absolute w-48 h-48 rounded-full bg-emerald-400/20 blur-2xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs grid place-items-center font-display font-extrabold text-lg">
                D
              </span>
              <div>
                <span className="font-display font-extrabold text-xl">DietYuk</span>
                <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                  with Yukie AI
                </span>
              </div>
            </div>

            <h2 className="mt-8 font-display font-extrabold text-2xl lg:text-3xl leading-tight">
              Diet Tanpa Drama, Cukup 3 Jepretan Sehari.
            </h2>
            <p className="mt-3 text-sm text-indigo-100 leading-relaxed">
              Anti hitung kalori & anti timbang nasi. Setor 3 foto progres harianmu, diingetin Yukie
              AI di WhatsApp, sampai ketemu circle lari & gym bareng!
            </p>
          </div>

          <div className="relative z-10 space-y-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5 text-xs space-y-2">
              <p className="font-extrabold text-emerald-200">✅ 3-untuk-1 Auto-Unlock</p>
              <p className="text-indigo-100">
                Pagi (Fuel Up) + Siang (Balanced & Move) + Malam (Mindful Closing) = Streak naik &
                hari besok terbuka otomatis!
              </p>
            </div>
            <p className="text-xs text-indigo-100">
              <b>80%+ member Bestie+</b> sukses tuntasin 3/3 foto tiap hari tanpa drama.
            </p>
          </div>
        </aside>

        {/* Interactive Wizard Column */}
        <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-7 lg:p-8 relative overflow-hidden">
          {/* Ambient Glow (mobile) */}
          <div className="pointer-events-none md:hidden absolute -top-20 -right-20 w-56 h-56 rounded-full bg-indigo-200/40 blur-3xl" />
          <div className="pointer-events-none md:hidden absolute bottom-10 -left-16 w-48 h-48 rounded-full bg-emerald-200/40 blur-3xl" />

          {/* Header Progress */}
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 md:hidden">
                <span className="dy-grad w-8 h-8 rounded-xl grid place-items-center text-white font-display font-extrabold text-sm">
                  D
                </span>
                <span className="font-display font-extrabold text-base text-slate-900">
                  DietYuk
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  with Yukie AI
                </span>
              </div>
              <span className="hidden md:inline-block text-xs font-bold text-slate-500">
                Setup Akun DietYuk
              </span>
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-xs font-bold text-slate-700 hover:text-brand-600 underline"
                >
                  Masuk Google
                </Link>
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Pakai Akun Demo →
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    step >= idx ? "dy-grad" : "bg-slate-200",
                  )}
                />
              ))}
            </div>
            <p className="mt-2 text-[11px] font-semibold text-slate-500">
              Langkah {step} dari 3 • Setup kurang dari 1 menit
            </p>
          </div>

          {/* Step Body */}
          <div className="relative z-10 my-5 flex-1 flex flex-col justify-center">
            {step === 1 && (
              <div className="dy-pop space-y-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-brand-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  Khusus Gen-Z • Tanpa Hitung Kalori
                </span>

                <div>
                  <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-900">
                    Diet Tanpa Drama, Cukup <span className="dy-grad-text">3 Jepretan</span> Sehari.
                  </h1>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    Lupakan timbangan makanan yang bikin stres. Setor 3 foto progres harianmu, buka
                    level hari berikutnya otomatis, diingetin Yukie AI di WhatsApp, sampai ketemu
                    circle lari & gym bareng!
                  </p>
                </div>

                {/* 3-untuk-1 Auto-Unlock Visual */}
                <div className="rounded-3xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">
                    Mekanisme 3-untuk-1 Auto-Unlock
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5 text-center">
                      <span className="text-xl block">🌅</span>
                      <p className="mt-1 text-[11px] font-bold text-slate-800">Pagi</p>
                      <p className="text-[10px] text-slate-500">Fuel Up</p>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5 text-center">
                      <span className="text-xl block">☀️</span>
                      <p className="mt-1 text-[11px] font-bold text-slate-800">Siang</p>
                      <p className="text-[10px] text-slate-500">Balanced & Move</p>
                    </div>
                    <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-2.5 text-center">
                      <span className="text-xl block">🌙</span>
                      <p className="mt-1 text-[11px] font-bold text-slate-800">Malam</p>
                      <p className="text-[10px] text-slate-500">Mindful Closing</p>
                    </div>
                  </div>
                  <div className="rounded-2xl dy-grad text-white p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Flame className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold">3/3 Tercapai = Auto-Unlock!</p>
                        <p className="text-[11px] text-indigo-100">
                          Streak naik & hari berikutnya terbuka otomatis
                        </p>
                      </div>
                    </div>
                    <span className="text-lg">🔓</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 px-1">
                  <div className="flex -space-x-2">
                    {["🙋‍♀️", "🧑‍🎓", "👩‍💻", "🧔"].map((em, i) => (
                      <span
                        key={i}
                        className="w-7 h-7 rounded-full bg-indigo-100 ring-2 ring-white grid place-items-center text-xs"
                      >
                        {em}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600">
                    <b className="text-slate-900">80%+ member Bestie+</b> sukses tuntasin 3/3 foto
                    tiap hari tanpa drama
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="dy-pop space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Kenalan dulu yuk! 👋</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Biar Yukie AI & agenda Diet Bareng sesuai sama rutinitas kamu.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Pilih Avatar & Nama Panggilan
                  </label>
                  <div className="flex gap-1.5 mb-2.5 overflow-x-auto pb-1">
                    {AVATAR_CHOICES.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setAvatarEmoji(em)}
                        className={cn(
                          "w-10 h-10 rounded-xl border text-lg grid place-items-center shrink-0 transition",
                          avatarEmoji === em
                            ? "border-brand-600 bg-indigo-50 ring-2 ring-brand-500/20"
                            : "border-slate-200 bg-white hover:bg-slate-50",
                        )}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Misal: Nadia, Raka, Sinta..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700">
                        Area / Lokasi (Maps)
                      </label>
                      <button
                        type="button"
                        disabled={detectingGps}
                        onClick={handleDetectGps}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline disabled:opacity-50"
                      >
                        <LocateFixed className="w-3 h-3" />
                        {detectingGps ? "Mendeteksi..." : "Deteksi GPS"}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setCoords(null);
                      }}
                      placeholder="Kosongkan = Sekitar Kamu"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Kesibukan</label>
                    <select
                      value={activityRole}
                      onChange={(e) =>
                        setActivityRole(e.target.value as UserProfile["activityRole"])
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Target Utama Kamu
                  </label>
                  <div className="space-y-2">
                    {GOAL_OPTIONS.map((opt) => {
                      const selected = goal === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGoal(opt.id)}
                          className={cn(
                            "w-full text-left p-3 rounded-2xl border transition flex items-start gap-3",
                            selected
                              ? "border-brand-600 bg-indigo-50/70 shadow-sm"
                              : "border-slate-200 bg-white hover:border-slate-300",
                          )}
                        >
                          <span className="text-xl mt-0.5">{opt.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                            <p className="text-xs text-slate-500">{opt.desc}</p>
                          </div>
                          {selected && <Check className="w-4 h-4 text-brand-600 shrink-0 mt-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="dy-pop space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Pilih gaya Yukie AI 🤖</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Biar reminder nggak gampang kamu swipe kayak notif aplikasi sebelah.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(YUKIE_PERSONAS) as YukiePersonaId[]).map((pid) => {
                    const p = YUKIE_PERSONAS[pid];
                    const active = selectedPersona === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setSelectedPersona(pid)}
                        className={cn(
                          "p-2.5 rounded-2xl border text-left transition relative",
                          active
                            ? "border-brand-600 bg-indigo-50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{p.emoji}</span>
                          {p.isVipOnly && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-900 text-amber-300">
                              <Lock className="w-2.5 h-2.5" />
                              VIP
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs font-extrabold text-slate-900 leading-tight">
                          {p.name}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Live WhatsApp Bubble Preview */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                  <div className="bg-[#075E54] text-white px-3.5 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full dy-grad grid place-items-center text-xs font-bold">
                        Y
                      </span>
                      <div>
                        <p className="text-xs font-bold">Yukie AI • {activePersonaMeta.name}</p>
                        <p className="text-[10px] text-emerald-100">WhatsApp Reminder Preview</p>
                      </div>
                    </div>
                    {activePersonaMeta.isVipOnly && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-900">
                        Bestie+
                      </span>
                    )}
                  </div>
                  <div className="dy-wa-bg p-3 space-y-2">
                    {activePersonaMeta.sampleMessages["2/3"].map((msg, i) => (
                      <div
                        key={i}
                        className="bg-white rounded-xl rounded-tl-none p-2.5 text-xs text-slate-800 shadow-sm max-w-[92%]"
                      >
                        {msg}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nomor WhatsApp (Opsional buat simulasi Yukie AI)
                  </label>
                  <input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Anti-spam: Quiet Hours 22.00–06.30 & bisa di-PAUSE kapan saja.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer CTA */}
          <div className="relative z-10 flex items-center gap-2.5 pt-2">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="rounded-2xl h-12 px-5 font-bold"
              >
                Balik
              </Button>
            )}
            {step < 3 ? (
              <Button
                type="button"
                onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                className="flex-1 h-12 rounded-2xl dy-grad text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:opacity-95"
              >
                {step === 1 ? "Mulai Setup (< 1 Menit)" : "Lanjut Pilih Yukie AI"}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleFinish}
                className="flex-1 h-12 rounded-2xl dy-grad text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:opacity-95"
              >
                Masuk ke Dashboard DietYuk 🚀
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
