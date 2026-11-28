import { Link } from "@tanstack/react-router";
import {
  Camera,
  Check,
  Coffee,
  Flame,
  ImagePlus,
  Lock,
  Moon,
  Sparkles,
  Utensils,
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
    badge: string;
    label: string;
    icon: typeof Coffee;
    presets: Array<{ caption: string }>;
  }
> = {
  pagi: {
    badge: "PAGI",
    label: "Sarapan",
    icon: Coffee,
    presets: [
      { caption: "Roti gandum + telur ceplok + kopi hitam" },
      { caption: "Bubur ayam setengah porsi tanpa kerupuk berlebih" },
      { caption: "Pisang + oatmeal susu rendah lemak" },
    ],
  },
  siang: {
    badge: "SIANG",
    label: "Makan Siang",
    icon: Utensils,
    presets: [
      { caption: "Warteg: nasi setengah, sayur asem, lauk berprotein" },
      { caption: "Nasi merah + ayam panggang + lalapan segar" },
      { caption: "Jalan kaki santai 15 menit sehabis makan siang" },
    ],
  },
  malam: {
    badge: "MALAM",
    label: "Makan Malam",
    icon: Moon,
    presets: [
      { caption: "Sup ayam hangat + tahu tempe porsi santai" },
      { caption: "Buah potong segar + greek yoghurt tanpa gula" },
      { caption: "Makan malam ringan sebelum jam 20.00" },
    ],
  },
};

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
  } = useDietYuk();

  const [selectedDayNum, setSelectedDayNum] = useState<number>(activeDay.dayNumber);
  const [cameraOpen, setCameraOpen] = useState<boolean>(Boolean(initialSlot));
  const [activeSlot, setActiveSlot] = useState<MissionSlot>(
    initialSlot ?? getNextIncompleteSlot(activeDay),
  );
  const [caption, setCaption] = useState<string>("");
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

  const handleSubmitSnap = (customPreset?: { caption: string }) => {
    if (currentDay.status === "locked") return;

    const finalCaption = customPreset?.caption ?? caption;
    const result = submitMissionPhoto({
      dayNumber: currentDay.dayNumber,
      slot: activeSlot,
      caption: finalCaption,
      photoEmoji: "📷",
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
    <div className="space-y-6 pb-6 relative text-[#1A1A1A]">
      {/* Direct Camera Link Banner */}
      {source === "yukie-wa" && (
        <div className="rounded-xl bg-white border border-[#EDEDED] p-3 flex items-center justify-between gap-2 text-xs text-[#1A1A1A]">
          <span className="font-medium">
            Tautan kamera Yukie AI aktif — silakan ambil foto piringmu.
          </span>
        </div>
      )}

      {/* Day Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {db.days.map((day) => {
          const isCurrent = day.dayNumber === currentDay.dayNumber;
          const isCompleted = day.status === "completed";

          return (
            <button
              key={day.dayNumber}
              type="button"
              disabled={day.status === "locked"}
              onClick={() => setSelectedDayNum(day.dayNumber)}
              className={cn(
                "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5",
                isCurrent
                  ? "bg-[#5A8F6E] text-white border-[#5A8F6E]"
                  : isCompleted
                    ? "bg-[#F7F7F7] text-[#1A1A1A] border-[#EDEDED] hover:border-[#1A1A1A]"
                    : day.status === "active"
                      ? "bg-white text-[#1A1A1A] border-[#EDEDED]"
                      : "bg-white text-[#8A8A8A] border-[#EDEDED] opacity-50 cursor-not-allowed",
              )}
            >
              {isCompleted && <Check className="w-3 h-3 stroke-[2.5]" />}
              {day.status === "locked" && <Lock className="w-3 h-3 text-[#8A8A8A]" />}
              <span>Day {day.dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* 2-column grid on desktop, single column on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-4">
          {/* Hero Progress & Streak Status */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">
                  Day {currentDay.dayNumber} • {currentDay.date}
                </p>
                <h2 className="mt-1 font-display font-bold text-xl text-[#1A1A1A]">
                  {currentCount === 3
                    ? "Hari Ini Tuntas (3/3 Foto)"
                    : `Progres: ${currentCount}/3 Foto`}
                </h2>
              </div>

              {/* Streak Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs shrink-0">
                <Flame className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>{db.streak.currentStreak} Hari</span>
              </div>
            </div>

            {/* Clean Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-[#8A8A8A]">
                  {currentCount === 0 && "Belum ada foto hari ini, mulai dari sarapan."}
                  {currentCount === 1 && "Sarapan tercatat, lanjut ke makan siang."}
                  {currentCount === 2 && "Tinggal 1 foto lagi untuk menuntaskan hari ini."}
                  {currentCount === 3 && "Semua piring hari ini telah tercatat rapi."}
                </span>
                <span className="text-[#5A8F6E] shrink-0 ml-2">{currentPercent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#EDEDED] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#5A8F6E] transition-all duration-500"
                  style={{ width: `${currentPercent}%` }}
                />
              </div>
            </div>

            {/* Primary Action Button */}
            <Button
              type="button"
              onClick={() => openCameraForSlot(nextIncomplete)}
              className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm transition"
            >
              <Camera className="w-4 h-4 stroke-[1.75]" />
              <span>
                {currentCount === 3
                  ? "Lihat Foto Hari Ini"
                  : `Foto ${SLOT_META[nextIncomplete].label}`}
              </span>
            </Button>
          </section>

          {/* Daily Mood Tag Card */}
          <section className="rounded-2xl bg-white border border-[#EDEDED] p-5">
            <p className="text-xs font-semibold text-[#1A1A1A]">
              Kondisi Tubuh & Pikiran{" "}
              <span className="font-normal text-[#8A8A8A]">(Mood harian)</span>
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((mood) => {
                const active = currentDay.moodTag === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setDayMoodTag(currentDay.dayNumber, mood.id)}
                    className={cn(
                      "p-2.5 rounded-xl border text-center transition",
                      active
                        ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                        : "border-[#EDEDED] bg-white hover:border-[#8A8A8A]",
                    )}
                  >
                    <span className="text-base block">{mood.emoji}</span>
                    <span className="mt-1 block text-[11px] font-medium text-[#1A1A1A] leading-tight">
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* 3 Mission Cards */}
        <section className="lg:col-span-7 space-y-3">
          {SLOT_ORDER.map((slot) => {
            const mission = currentDay.missions[slot];
            const meta = SLOT_META[slot];
            const Icon = meta.icon;

            return (
              <div
                key={slot}
                className={cn(
                  "rounded-2xl p-5 border transition-colors bg-white",
                  mission.completed ? "border-[#5A8F6E]/40" : "border-[#EDEDED]",
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Photo / Thumbnail */}
                  <button
                    type="button"
                    onClick={() => openCameraForSlot(slot)}
                    className={cn(
                      "w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0 grid place-items-center overflow-hidden border transition",
                      mission.completed
                        ? "border-[#EDEDED] bg-[#F7F7F7]"
                        : "border-dashed border-[#8A8A8A] bg-white hover:border-[#1A1A1A]",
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
                        <Check className="w-6 h-6 text-[#5A8F6E] stroke-[2.5]" />
                      )
                    ) : (
                      <Camera className="w-5 h-5 text-[#8A8A8A] stroke-[1.75]" />
                    )}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Icon className="w-4 h-4 text-[#8A8A8A] stroke-[1.75]" />
                        <span className="text-xs font-semibold text-[#8A8A8A]">{meta.badge}</span>
                      </div>
                      {mission.completed && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A8F6E]">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          Tercatat
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 font-display font-bold text-base text-[#1A1A1A]">
                      {meta.label}
                    </h3>
                    <p className="text-xs text-[#8A8A8A] mt-0.5 leading-relaxed">
                      {mission.completed ? mission.caption : mission.subtitle}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#EDEDED]">
                      {mission.completed && mission.uploadedAt ? (
                        <span className="text-[11px] text-[#8A8A8A]">
                          Diunggah{" "}
                          {new Date(mission.uploadedAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#8A8A8A]">Menu rumahan / luar sah</span>
                      )}

                      <button
                        type="button"
                        onClick={() => openCameraForSlot(slot)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-semibold transition",
                          mission.completed
                            ? "border border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A]"
                            : "bg-[#5A8F6E] hover:bg-[#4B785D] text-white",
                        )}
                      >
                        {mission.completed ? "Ganti Foto" : "Jepret Foto"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Camera / Quick Snap Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-[#1A1A1A]/40 backdrop-blur-xs"
            onClick={() => setCameraOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[460px] sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl p-6 border border-[#EDEDED] max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EDEDED]">
              <div>
                <span className="text-[10px] font-semibold text-[#8A8A8A] uppercase tracking-wider">
                  {SLOT_META[activeSlot].badge} • {progressRatioLabel}
                </span>
                <h3 className="mt-0.5 font-display font-bold text-lg text-[#1A1A1A]">
                  Jepret {SLOT_META[activeSlot].label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#EDEDED] hover:bg-[#F7F7F7] grid place-items-center text-[#8A8A8A]"
              >
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {/* File Upload */}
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
              className="mt-4 w-full rounded-xl border border-dashed border-[#8A8A8A] hover:border-[#1A1A1A] bg-white p-5 flex flex-col items-center justify-center gap-2 transition"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Preview jepretan"
                  className="w-full h-40 object-cover rounded-lg"
                />
              ) : (
                <>
                  <div className="w-10 h-10 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center">
                    <ImagePlus className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">
                    Tap untuk Buka Kamera / Pilih Foto
                  </p>
                  <p className="text-[11px] text-[#8A8A8A]">
                    Atau gunakan pilihan cepat di bawah untuk mencatat langsung
                  </p>
                </>
              )}
            </button>

            {/* Quick Snap Presets */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-[#1A1A1A] mb-2">
                Pilihan Cepat Menu {SLOT_META[activeSlot].label}:
              </p>
              <div className="space-y-1.5">
                {SLOT_META[activeSlot].presets.map((preset) => (
                  <button
                    key={preset.caption}
                    type="button"
                    onClick={() => handleSubmitSnap(preset)}
                    className="w-full text-left p-3 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] bg-white transition flex items-center justify-between gap-2"
                  >
                    <span className="text-xs text-[#1A1A1A]">{preset.caption}</span>
                    <span className="text-xs font-semibold text-[#5A8F6E] shrink-0">
                      Pilih &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Caption Input */}
            <div className="mt-4 space-y-2">
              <label className="text-xs font-semibold text-[#1A1A1A] block">
                Catatan Singkat (Opsional)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Misal: Nasi putih porsi sedang + ayam bakar..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-medium focus:outline-none focus:border-[#5A8F6E]"
              />
            </div>

            <Button
              type="button"
              onClick={() => handleSubmitSnap()}
              className="mt-5 w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm transition"
            >
              Simpan Jepretan ({activeSlot.toUpperCase()})
            </Button>
          </div>
        </div>
      )}

      {/* Celebration Modal (Minimalist Clean) */}
      {celebration.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#1A1A1A]/40 backdrop-blur-xs"
            onClick={() => setCelebration((c) => ({ ...c, open: false }))}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 text-center border border-[#EDEDED]">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#5A8F6E]">
              <Check className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h2 className="mt-4 font-display font-bold text-xl text-[#1A1A1A]">
              Streak {celebration.newStreak} Hari Tercatat
            </h2>
            <p className="mt-1 text-xs text-[#8A8A8A] leading-relaxed">
              3 piring hari ini telah tuntas. Pola makan sadar kamu bertambah menjadi{" "}
              <b className="text-[#1A1A1A]">{celebration.newStreak} hari beruntun</b>.
            </p>

            <div className="mt-6 space-y-2">
              <Button
                type="button"
                onClick={() => setCelebration((c) => ({ ...c, open: false }))}
                className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
              >
                Lanjutkan Besok Hari
              </Button>
              <Link
                to="/"
                onClick={() => setCelebration((c) => ({ ...c, open: false }))}
                className="block w-full py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F7F7]"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
