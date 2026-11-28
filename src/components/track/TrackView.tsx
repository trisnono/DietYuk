import { Link } from "@tanstack/react-router";
import {
  Camera,
  CheckCircle2,
  Flame,
  ImagePlus,
  Lock,
  RotateCcw,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { MOOD_OPTIONS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { getCompletedMissionCount, getNextIncompleteSlot } from "@/services/dietyuk-db";
import type { MissionSlot, MoodTag } from "@/types/dietyuk";

const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];

const SLOT_META: Record<
  MissionSlot,
  {
    emoji: string;
    badge: string;
    label: string;
    accentBg: string;
    presets: Array<{ emoji: string; caption: string }>;
  }
> = {
  pagi: {
    emoji: "🌅",
    badge: "MISI 1 • PAGI",
    label: "Fuel Up",
    accentBg: "bg-amber-50 border-amber-200 text-amber-700",
    presets: [
      { emoji: "🍳", caption: "Roti gandum + telur ceplok + kopi item" },
      { emoji: "🥣", caption: "Bubur ayam setengah porsi tanpa kerupuk berlebih" },
      { emoji: "🍌", caption: "Pisang + oat susu rendah lemak" },
    ],
  },
  siang: {
    emoji: "☀️",
    badge: "MISI 2 • SIANG",
    label: "Balanced & Move",
    accentBg: "bg-emerald-50 border-emerald-200 text-emerald-700",
    presets: [
      { emoji: "🍛", caption: "Warteg 15rb: nasi setengah, sayur asem, telur dadar" },
      { emoji: "🥗", caption: "Nasi merah + ayam panggang + lalapan" },
      { emoji: "🚶", caption: "Jalan kaki sore / naik tangga kantor 5.000 langkah" },
    ],
  },
  malam: {
    emoji: "🌙",
    badge: "MISI 3 • MALAM",
    label: "Mindful Closing",
    accentBg: "bg-indigo-50 border-indigo-200 text-brand-700",
    presets: [
      { emoji: "🍲", caption: "Sup ayam hangat + tahu rebus porsi santai" },
      { emoji: "🍉", caption: "Buah potong + greek yoghurt tanpa gula" },
      { emoji: "🧘", caption: "Makan malam ringan sebelum jam 20.00 + stretching" },
    ],
  },
};

const CONFETTI_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#F97316", "#EC4899"];

export function TrackView({
  initialSlot,
  source,
}: {
  initialSlot?: MissionSlot | undefined;
  source?: string | undefined;
}) {
  const {
    db,
    activeDay,
    completedMissionsCount,
    progressRatioLabel,
    submitMissionPhoto,
    setDayMoodTag,
    resetActiveDayToZero,
    resetAllDemoData,
  } = useDietYuk();

  const [selectedDayNum, setSelectedDayNum] = useState<number>(activeDay.dayNumber);
  const [cameraOpen, setCameraOpen] = useState<boolean>(Boolean(initialSlot));
  const [activeSlot, setActiveSlot] = useState<MissionSlot>(
    initialSlot ?? getNextIncompleteSlot(activeDay),
  );
  const [caption, setCaption] = useState<string>("");
  const [photoEmoji, setPhotoEmoji] = useState<string>("📸");
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [selectedMood, setSelectedMood] = useState<MoodTag>(activeDay.moodTag ?? "happy");

  const [celebration, setCelebration] = useState<{
    open: boolean;
    newStreak: number;
    unlockedDayNumber: number | null;
  }>({ open: false, newStreak: db.streak.currentStreak, unlockedDayNumber: null });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedDayNum(activeDay.dayNumber);
  }, [activeDay.dayNumber]);

  useEffect(() => {
    if (initialSlot) {
      setActiveSlot(initialSlot);
      setCameraOpen(true);
    }
  }, [initialSlot]);

  const currentDay = db.days.find((d) => d.dayNumber === selectedDayNum) ?? activeDay;
  const currentCount = getCompletedMissionCount(currentDay);
  const currentPercent = Math.round((currentCount / 3) * 100);
  const nextIncomplete = getNextIncompleteSlot(currentDay);

  const openCameraForSlot = (slot: MissionSlot) => {
    const existing = currentDay.missions[slot];
    const defaultPreset = SLOT_META[slot].presets[0]!;
    setActiveSlot(slot);
    setCaption(
      existing.completed ? (existing.caption ?? defaultPreset.caption) : defaultPreset.caption,
    );
    setPhotoEmoji(
      existing.completed ? (existing.photoEmoji ?? defaultPreset.emoji) : defaultPreset.emoji,
    );
    setPhotoUrl(existing.photoUrl);
    setSelectedMood(currentDay.moodTag ?? "happy");
    setCameraOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitSnap = (customPreset?: { emoji: string; caption: string }) => {
    if (currentDay.status === "locked") return;

    const finalEmoji = customPreset?.emoji ?? photoEmoji;
    const finalCaption = customPreset?.caption ?? caption;
    const result = submitMissionPhoto({
      dayNumber: currentDay.dayNumber,
      slot: activeSlot,
      caption: finalCaption,
      photoEmoji: finalEmoji,
      ...(photoUrl ? { photoUrl } : {}),
      ...(activeSlot === "malam" || currentCount === 2 ? { moodTag: selectedMood } : {}),
    });

    setCameraOpen(false);
    setPhotoUrl(undefined);

    if (result.justCompletedDay) {
      setCelebration({
        open: true,
        newStreak: result.newStreak,
        unlockedDayNumber: result.unlockedDayNumber,
      });
    }
  };

  return (
    <div className="space-y-4 pb-2 relative">
      {/* Direct Camera Link Banner (from Yukie AI WhatsApp) */}
      {source === "yukie-wa" && (
        <div className="dy-pop rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-800">
          <span className="font-semibold">
            🔗 Dibuka dari <b>1-Klik Direct Camera Link</b> Yukie AI — langsung jepret!
          </span>
        </div>
      )}

      {/* Day Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {db.days.map((day) => {
          const isCurrent = day.dayNumber === currentDay.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              disabled={day.status === "locked"}
              onClick={() => setSelectedDayNum(day.dayNumber)}
              className={cn(
                "shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5",
                isCurrent
                  ? "dy-grad text-white border-transparent shadow-sm"
                  : day.status === "completed"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    : day.status === "active"
                      ? "bg-white text-brand-700 border-brand-500"
                      : "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed",
              )}
            >
              {day.status === "completed" && "✅"}
              {day.status === "active" && "📸"}
              {day.status === "locked" && <Lock className="w-3 h-3" />}
              <span>Day {day.dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive 2-column grid on desktop (lg+), single column on mobile & tablet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="lg:col-span-5 space-y-4">
          {/* Hero Progress & Streak Status */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">
                  Day {currentDay.dayNumber} • {currentDay.date}
                </p>
                <h2 className="mt-0.5 font-display font-extrabold text-xl text-slate-900">
                  {currentCount === 3
                    ? "3/3 Sah! Hari Ini Tuntas 🎉"
                    : `Progres Hari Ini: ${currentCount}/3 Foto`}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-extrabold text-sm shrink-0">
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>{db.streak.currentStreak}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-600">
                  {currentCount === 0 && "Mulai jepret Pagi (Fuel Up) dulu yuk!"}
                  {currentCount === 1 && "1/3 masuk! Lanjut Siang (Balanced & Move) ☀️"}
                  {currentCount === 2 && "Tinggal 1 foto lagi buat Auto-Unlock Day berikutnya!"}
                  {currentCount === 3 && "Auto-Unlock aktif! Streak aman & level besok terbuka 🔓"}
                </span>
                <span className="text-brand-700 shrink-0 ml-2">{currentPercent}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 via-violet-500 to-mint transition-all duration-500"
                  style={{ width: `${currentPercent}%` }}
                />
              </div>
            </div>

            {/* One-Click Primary Snap CTA */}
            <div className="mt-3.5 flex items-center gap-2">
              <Button
                type="button"
                onClick={() => openCameraForSlot(nextIncomplete)}
                className={cn(
                  "flex-1 h-11 rounded-2xl font-bold text-sm text-white shadow-md",
                  currentCount === 2 ? "dy-grad dy-unlock-pulse" : "dy-grad",
                )}
              >
                <Camera className="w-4 h-4" />
                {currentCount === 3
                  ? "Lihat / Tambah Jepretan Hari Ini"
                  : `1-Klik Jepret (${SLOT_META[nextIncomplete].label})`}
              </Button>
            </div>

            {/* Quick Tester Presets */}
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Mode Uji Coba:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={resetActiveDayToZero}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700 transition"
                >
                  Mulai dari 0/3
                </button>
                <button
                  type="button"
                  onClick={() => resetAllDemoData(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 font-semibold text-brand-700 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset 2/3
                </button>
              </div>
            </div>
          </section>

          {/* Daily Mood Tag Card */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5">
            <p className="text-xs font-extrabold text-slate-800">
              Tag Mood Hari Ini{" "}
              <span className="font-medium text-slate-500">(pelengkap Mindful Closing)</span>
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((mood) => {
                const active = currentDay.moodTag === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setDayMoodTag(currentDay.dayNumber, mood.id)}
                    className={cn(
                      "p-2.5 rounded-2xl border text-center transition",
                      active
                        ? "border-brand-600 bg-indigo-50 ring-2 ring-brand-500/20"
                        : "border-slate-200 bg-slate-50 hover:bg-white",
                    )}
                  >
                    <span className="text-xl block">{mood.emoji}</span>
                    <span className="mt-1 block text-[11px] font-bold text-slate-800 leading-tight">
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* 3 Mission Cards */}
        <section className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-3">
          {SLOT_ORDER.map((slot) => {
            const mission = currentDay.missions[slot];
            const meta = SLOT_META[slot];
            return (
              <div
                key={slot}
                className={cn(
                  "rounded-3xl p-4 sm:p-5 border transition",
                  mission.completed
                    ? "bg-white border-emerald-200 shadow-xs"
                    : "bg-white border-slate-200",
                )}
              >
                <div className="flex items-start md:flex-col lg:flex-row gap-3">
                  {/* Thumbnail */}
                  <button
                    type="button"
                    onClick={() => openCameraForSlot(slot)}
                    className={cn(
                      "w-16 h-16 md:w-full md:h-28 lg:w-20 lg:h-20 rounded-2xl shrink-0 grid place-items-center overflow-hidden border transition",
                      mission.completed
                        ? "bg-emerald-50 border-emerald-200"
                        : "bg-indigo-50/70 border-2 border-dashed border-brand-500 hover:bg-indigo-50",
                    )}
                  >
                    {mission.completed ? (
                      mission.photoUrl ? (
                        <img
                          src={mission.photoUrl}
                          alt={mission.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl">{mission.photoEmoji ?? "✅"}</span>
                      )
                    ) : (
                      <Camera className="w-6 h-6 text-brand-600" />
                    )}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-[10px] font-extrabold px-2 py-0.5 rounded-full border",
                          meta.accentBg,
                        )}
                      >
                        {meta.emoji} {meta.badge}
                      </span>
                      {mission.completed && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sah
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 font-display font-extrabold text-base text-slate-900">
                      {meta.label}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {mission.completed ? mission.caption : mission.subtitle}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      {mission.completed && mission.uploadedAt ? (
                        <span className="text-[11px] text-slate-400">
                          Diunggah{" "}
                          {new Date(mission.uploadedAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">
                          Warteg / rumahan sah!
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => openCameraForSlot(slot)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-bold transition",
                          mission.completed
                            ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            : "dy-grad text-white shadow-xs hover:opacity-95",
                        )}
                      >
                        {mission.completed ? "Ganti Foto" : "📷 Jepret"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* One-Click Camera / Quick Snap Bottom Sheet Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-slate-900/65 backdrop-blur-xs"
            onClick={() => setCameraOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[460px] sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl dy-pop max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-50 text-brand-700">
                  {SLOT_META[activeSlot].badge} • {progressRatioLabel}
                </span>
                <h3 className="mt-1 font-display font-extrabold text-lg text-slate-900">
                  Jepret {SLOT_META[activeSlot].label} {SLOT_META[activeSlot].emoji}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 grid place-items-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Real Camera / File Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3.5 w-full rounded-2xl border-2 border-dashed border-brand-500 bg-indigo-50/50 hover:bg-indigo-50 p-4 flex flex-col items-center justify-center gap-2 transition overflow-hidden"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Preview jepretan"
                  className="w-full h-40 object-cover rounded-xl"
                />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl dy-grad text-white grid place-items-center shadow-md">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-extrabold text-brand-700">
                    Tap untuk Buka Kamera / Pilih Foto Galeri
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Atau pakai 1-Klik Quick Snap di bawah buat simulasi instan
                  </p>
                </>
              )}
            </button>

            {/* 1-Klik Quick Snap Presets */}
            <div className="mt-3.5">
              <p className="text-xs font-bold text-slate-700 mb-2">
                ⚡ 1-Klik Quick Snap (Langsung Kirim):
              </p>
              <div className="space-y-1.5">
                {SLOT_META[activeSlot].presets.map((preset) => (
                  <button
                    key={preset.caption}
                    type="button"
                    onClick={() => handleSubmitSnap(preset)}
                    className="w-full text-left p-2.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-brand-500 transition flex items-center gap-2.5"
                  >
                    <span className="text-2xl shrink-0">{preset.emoji}</span>
                    <span className="text-xs font-semibold text-slate-800 flex-1">
                      {preset.caption}
                    </span>
                    <span className="text-[11px] font-bold text-brand-600 shrink-0">Kirim →</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Caption + Mood */}
            <div className="mt-3.5 space-y-2.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Catatan Singkat (Opsional)
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Misal: Nasi uduk setengah + telur dadar..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {(activeSlot === "malam" || currentCount === 2) && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Tag Mood Hari Ini
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMood(m.id)}
                        className={cn(
                          "py-2 px-2 rounded-xl border text-xs font-bold transition",
                          selectedMood === m.id
                            ? "border-brand-600 bg-indigo-50 text-brand-700"
                            : "border-slate-200 bg-white text-slate-600",
                        )}
                      >
                        {m.emoji} {m.label.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Button
              type="button"
              onClick={() => handleSubmitSnap()}
              className="mt-4 w-full h-12 rounded-2xl dy-grad text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25"
            >
              <Sparkles className="w-4 h-4" />
              Simpan Jepretan ({activeSlot.toUpperCase()})
            </Button>
          </div>
        </div>
      )}

      {/* 3/3 Auto-Unlock Celebration Overlay */}
      {celebration.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/75 backdrop-blur-sm"
            onClick={() => setCelebration((c) => ({ ...c, open: false }))}
          />
          <div className="relative z-10 w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl overflow-hidden dy-pop">
            {/* Confetti particles */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
              {Array.from({ length: 28 }).map((_, idx) => (
                <span
                  key={idx}
                  className="dy-confetti"
                  style={{
                    left: `${(idx * 37) % 100}%`,
                    backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                    animationDelay: `${(idx % 7) * 0.08}s`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10">
              <div className="mx-auto w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white grid place-items-center text-3xl shadow-lg shadow-orange-500/30">
                🔥
              </div>
              <h2 className="mt-3 font-display font-extrabold text-2xl text-slate-900">
                3/3 Tercapai!
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Progres hari ini sah 100%! Streak naik jadi{" "}
                <b className="text-orange-600">{celebration.newStreak} hari</b>.
                {celebration.unlockedDayNumber && (
                  <>
                    {" "}
                    <b className="text-brand-700">
                      Day {celebration.unlockedDayNumber} otomatis ke-unlock! 🔓
                    </b>
                  </>
                )}
              </p>

              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-center gap-2 text-xs font-bold text-emerald-700">
                <Unlock className="w-4 h-4" />
                <span>
                  {celebration.unlockedDayNumber
                    ? `Day ${celebration.unlockedDayNumber} Siap Dijalankan (0/3)`
                    : "Level Berikutnya Terbuka Otomatis"}
                </span>
              </div>

              <div className="mt-5 space-y-2">
                {celebration.unlockedDayNumber && (
                  <Button
                    type="button"
                    onClick={() => {
                      setSelectedDayNum(celebration.unlockedDayNumber!);
                      setCelebration((c) => ({ ...c, open: false }));
                    }}
                    className="w-full h-11 rounded-2xl bg-mint hover:bg-emerald-600 text-white font-extrabold text-sm"
                  >
                    Lanjut ke Day {celebration.unlockedDayNumber} 🚀
                  </Button>
                )}
                <Link
                  to="/"
                  onClick={() => setCelebration((c) => ({ ...c, open: false }))}
                  className="block w-full py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Lihat Peta Streak di Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
