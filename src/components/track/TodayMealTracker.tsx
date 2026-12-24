import { useState, useRef, useEffect, type ChangeEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  Camera,
  Check,
  Coffee,
  Flame,
  ImagePlus,
  Loader2,
  Moon,
  Sparkles,
  Utensils,
  X,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { MOOD_OPTIONS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import {
  getCompletedMissionCount,
  getDayDateString,
  getDayTotalCalories,
  getJakartaDateString,
  getNextIncompleteSlot,
} from "@/services/dietyuk-db";
import { estimateIndonesianFoodCalories } from "@/services/food-calories";
import { estimateFoodCaloriesServer } from "@/services/yukie-ai-server";
import type { MissionSlot, MoodTag } from "@/types/dietyuk";
import { toast } from "sonner";

export const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];

export const SLOT_META: Record<
  MissionSlot,
  {
    badge: string;
    label: string;
    icon: typeof Coffee;
    timeDesc: string;
    presets: Array<{ caption: string; calories: number }>;
  }
> = {
  pagi: {
    badge: "PAGI",
    label: "Sarapan",
    icon: Coffee,
    timeDesc: "06.00 - 10.00 WIB",
    presets: [
      { caption: "Roti gandum + telur ceplok + kopi hitam", calories: 270 },
      { caption: "Bubur ayam setengah porsi tanpa kerupuk berlebih", calories: 240 },
      { caption: "Pisang + oatmeal susu rendah lemak", calories: 330 },
    ],
  },
  siang: {
    badge: "SIANG",
    label: "Makan Siang",
    icon: Utensils,
    timeDesc: "11.30 - 14.00 WIB",
    presets: [
      { caption: "Warteg: nasi setengah, sayur asem, lauk berprotein", calories: 420 },
      { caption: "Nasi merah + ayam panggang + lalapan segar", calories: 405 },
      { caption: "Gado-gado / pecel sayur + tahu tempe + telur", calories: 445 },
    ],
  },
  malam: {
    badge: "MALAM",
    label: "Makan Malam",
    icon: Moon,
    timeDesc: "18.00 - 20.30 WIB",
    presets: [
      { caption: "Sup ayam hangat + tahu tempe porsi santai", calories: 290 },
      { caption: "Buah potong segar + greek yoghurt tanpa gula", calories: 195 },
      { caption: "Ikan dori/ayam panggang + tumis sayuran", calories: 340 },
    ],
  },
};

interface TodayMealTrackerProps {
  standalone?: boolean;
  initialSlot?: MissionSlot;
  source?: string;
}

export function TodayMealTracker({
  standalone = false,
  initialSlot,
  source,
}: TodayMealTrackerProps) {
  const {
    db,
    activeDay,
    progressRatioLabel,
    submitMissionPhoto,
    setDayMoodTag,
  } = useDietYuk();

  const [selectedDayNum, setSelectedDayNum] = useState<number>(activeDay.dayNumber);
  const [cameraOpen, setCameraOpen] = useState<boolean>(Boolean(initialSlot));
  const [activeSlot, setActiveSlot] = useState<MissionSlot>(
    initialSlot ?? getNextIncompleteSlot(activeDay)
  );
  const [caption, setCaption] = useState<string>("");
  const [caloriesInput, setCaloriesInput] = useState<string>("");
  const [estimatingCalories, setEstimatingCalories] = useState<boolean>(false);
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

  const todayJakarta = getJakartaDateString();
  const currentDay = db.days.find((d) => d.dayNumber === selectedDayNum) ?? activeDay;
  const currentDayDate = getDayDateString(db, currentDay.dayNumber, todayJakarta);
  const isCurrentDayLocked = currentDay.status === "locked" || currentDayDate > todayJakarta;
  const isCurrentDayReadOnly = currentDay.status === "completed" || currentDayDate < todayJakarta;
  const displayDayDate =
    currentDay.status === "active" ? todayJakarta : currentDay.date || currentDayDate;
  const currentCount = getCompletedMissionCount(currentDay);
  const currentPercent = Math.round((currentCount / 3) * 100);
  const totalDayCalories = getDayTotalCalories(currentDay);
  const dailyCalorieTarget = db.user.dailyCalorieTarget ?? 1600;

  const openCameraForSlot = (slot: MissionSlot) => {
    if (isCurrentDayLocked || isCurrentDayReadOnly) return;
    const existing = currentDay.missions[slot];
    const defaultPreset = SLOT_META[slot].presets[0]!;
    setActiveSlot(slot);
    setCaption(
      existing.completed ? (existing.caption ?? defaultPreset.caption) : defaultPreset.caption
    );
    setCaloriesInput(
      existing.completed && typeof existing.calories === "number"
        ? String(existing.calories)
        : String(defaultPreset.calories)
    );
    setPhotoUrl(existing.photoUrl);
    setSelectedMood(currentDay.moodTag ?? "happy");
    setCameraOpen(true);
  };

  const handleAutoEstimateCalories = async () => {
    setEstimatingCalories(true);
    try {
      const serverRes = await estimateFoodCaloriesServer({
        data: {
          caption: caption.trim() || undefined,
          photoDataUrl: photoUrl,
          slot: activeSlot,
        },
      });
      if (serverRes.ok && serverRes.calories > 0) {
        setCaloriesInput(String(serverRes.calories));
        toast.success(
          serverRes.summary
            ? `Estimasi AI: ~${serverRes.calories} kkal (${serverRes.summary})`
            : `Estimasi AI: ~${serverRes.calories} kkal`
        );
        return;
      }
    } catch {
      // Fallback ke estimator lokal Indonesia
    } finally {
      setEstimatingCalories(false);
    }

    const localEst = estimateIndonesianFoodCalories(caption, activeSlot);
    setCaloriesInput(String(localEst.calories));
    toast.success(
      localEst.matchedItems.length > 0
        ? `Estimasi (~${localEst.calories} kkal): ${localEst.matchedItems.join(", ")}`
        : `Estimasi standar ${SLOT_META[activeSlot].label}: ~${localEst.calories} kkal`
    );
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

  const handleSubmitSnap = (customPreset?: { caption: string; calories?: number }) => {
    if (isCurrentDayLocked || isCurrentDayReadOnly) return;
    if (!photoUrl) {
      toast.error("Silakan pilih atau ambil foto piringmu terlebih dahulu!");
      return;
    }

    const finalCaption = customPreset?.caption ?? caption;
    const parsedCal = Number(caloriesInput);
    const resolvedCalories = customPreset
      ? typeof customPreset.calories === "number"
        ? Math.max(0, Math.round(customPreset.calories))
        : 0
      : caloriesInput.trim() !== "" && Number.isFinite(parsedCal) && parsedCal >= 0
        ? Math.round(parsedCal)
        : estimateIndonesianFoodCalories(finalCaption, activeSlot).calories;

    const result = submitMissionPhoto({
      dayNumber: currentDay.dayNumber,
      slot: activeSlot,
      caption: finalCaption,
      photoEmoji: "📷",
      calories: resolvedCalories,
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
    <div className="space-y-4 text-[#1A1A1A]">
      {/* Yukie WA notification banner */}
      {source === "yukie-wa" && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2 text-xs text-emerald-800">
          <span className="font-medium">
            Tautan kamera Yukie AI aktif — silakan ambil foto piringmu.
          </span>
        </div>
      )}

      {/* Standalone Day Switcher (only shown when standalone = true) */}
      {standalone && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {db.days.map((day) => {
            const isCurrent = day.dayNumber === currentDay.dayNumber;
            const isCompleted = day.status === "completed";
            const dayDate = getDayDateString(db, day.dayNumber, todayJakarta);
            const isLocked = day.status === "locked" || dayDate > todayJakarta;

            return (
              <button
                key={day.dayNumber}
                type="button"
                disabled={isLocked}
                onClick={() => setSelectedDayNum(day.dayNumber)}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5",
                  isCurrent
                    ? "bg-[#18181B] text-white border-[#18181B] shadow-xs"
                    : isCompleted
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : !isLocked && day.status === "active"
                    ? "bg-white text-[#1A1A1A] border-[#EDEDED] hover:border-neutral-400"
                    : "bg-neutral-100 text-neutral-400 border-transparent opacity-60 cursor-not-allowed"
                )}
              >
                {isCompleted && <Check className="w-3 h-3 stroke-[2.5]" />}
                {isLocked && <Lock className="w-3 h-3" />}
                <span>Hari {day.dayNumber}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Compact Main Nutrition Progress Card */}
      <div className="rounded-3xl bg-white border border-neutral-200/80 p-5 shadow-xs space-y-4">
        {/* Card Header: Title & Streak */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                Hari {currentDay.dayNumber}
              </span>
              <span className="text-xs text-neutral-400 font-medium">{displayDayDate}</span>
            </div>
            <h3 className="mt-1 font-display font-extrabold text-lg text-[#1A1A1A]">
              Piring Nutrisi Harian
            </h3>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-800 font-bold text-xs shrink-0">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{db.streak.currentStreak} Hari Streak</span>
          </div>
        </div>

        {/* Clean Single Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-neutral-500">
              {currentCount === 0 && "Belum ada foto hari ini, awali dari sarapan sehat"}
              {currentCount === 1 && "Sarapan tuntas! Lanjutkan foto makan siang"}
              {currentCount === 2 && "Tinggal 1 foto makan malam untuk menuntaskan hari ini"}
              {currentCount === 3 && "Lengkap! 3 piring nutrisi hari ini telah tercatat rapi"}
            </span>
            <span className="text-emerald-600 font-bold ml-2 shrink-0">
              {currentCount}/3 Foto • {totalDayCalories}/{dailyCalorieTarget} kkal
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${currentPercent}%` }}
            />
          </div>
        </div>

        {/* 3 Meal Slots - Minimalist, Mobile-First Rows */}
        <div className="space-y-2.5 pt-1">
          {SLOT_ORDER.map((slot) => {
            const mission = currentDay.missions[slot];
            const meta = SLOT_META[slot];
            const Icon = meta.icon;

            return (
              <div
                key={slot}
                onClick={() => openCameraForSlot(slot)}
                className={cn(
                  "group rounded-2xl p-3.5 border transition flex items-center justify-between gap-3",
                  isCurrentDayReadOnly ? "cursor-default" : "cursor-pointer",
                  mission.completed
                    ? "bg-emerald-50/40 border-emerald-200/70"
                    : "bg-white border-neutral-200/80 hover:border-neutral-300 hover:shadow-xs"
                )}
              >
                {/* Left: Thumbnail / Icon */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl shrink-0 grid place-items-center overflow-hidden border transition",
                      mission.completed
                        ? "border-emerald-200 bg-white"
                        : "border-dashed border-neutral-300 bg-neutral-50 text-neutral-400 group-hover:border-neutral-400"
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
                        <Check className="w-5 h-5 text-emerald-600 stroke-[2.5]" />
                      )
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>

                  {/* Center: Info */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
                        {meta.badge}
                      </span>
                      {mission.completed && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                          <Check className="w-3 h-3 stroke-[3]" />
                          Tercatat
                          {typeof mission.calories === "number" && mission.calories > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200/70 text-[10px]">
                              ~{mission.calories} kkal
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-[#1A1A1A] truncate">{meta.label}</h4>
                    <p className="text-xs text-neutral-500 truncate max-w-[200px] sm:max-w-xs">
                      {mission.completed
                        ? mission.caption
                        : `Jepret piring • ${meta.timeDesc}`}
                    </p>
                  </div>
                </div>

                {/* Right: Single Action Button or Read-Only Checkmark */}
                {isCurrentDayReadOnly ? (
                  <span
                    className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center shrink-0"
                    title="Sudah selesai"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCameraForSlot(slot);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0",
                      mission.completed
                        ? "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                        : "bg-[#18181B] hover:bg-black text-white shadow-xs"
                    )}
                  >
                    {mission.completed ? "Ganti" : "Jepret Foto"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Minimal Mood Selector Strip */}
        <div className="pt-2 border-t border-neutral-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-neutral-700">Mood & Kondisi Tubuh Hari Ini:</span>
            <span className="text-[11px] text-neutral-400">
              {MOOD_OPTIONS.find((m) => m.id === currentDay.moodTag)?.label ?? "Pilih mood"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {MOOD_OPTIONS.map((mood) => {
              const active = currentDay.moodTag === mood.id;
              const moodLocked = isCurrentDayReadOnly || isCurrentDayLocked;
              return (
                <button
                  key={mood.id}
                  type="button"
                  disabled={moodLocked}
                  onClick={() => {
                    if (moodLocked) return;
                    setDayMoodTag(currentDay.dayNumber, mood.id);
                  }}
                  className={cn(
                    "py-2 px-2 rounded-xl border text-center transition flex items-center justify-center gap-1.5",
                    moodLocked && "opacity-75 cursor-not-allowed",
                    active
                      ? "border-emerald-500 bg-emerald-50/60 text-emerald-900 font-bold shadow-xs"
                      : "border-neutral-200/80 bg-white text-neutral-600 hover:border-neutral-300"
                  )}
                >
                  <span className="text-sm">{mood.emoji}</span>
                  <span className="text-xs truncate">{mood.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Camera / Quick Snap Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setCameraOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 border border-neutral-200 max-h-[92dvh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-100">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600">
                  {SLOT_META[activeSlot].badge} • {progressRatioLabel}
                </span>
                <h3 className="font-display font-extrabold text-lg text-[#1A1A1A]">
                  Jepret {SLOT_META[activeSlot].label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Upload / Camera Box */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 w-full rounded-2xl border-2 border-dashed border-neutral-300 hover:border-neutral-400 bg-neutral-50/50 p-5 flex flex-col items-center justify-center gap-2 transition group"
            >
              {photoUrl ? (
                <div className="relative w-full">
                  <img
                    src={photoUrl}
                    alt="Preview piring"
                    className="w-full h-44 object-cover rounded-xl shadow-xs"
                  />
                  <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-medium backdrop-blur-xs">
                    Ganti Foto
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-xs grid place-items-center text-neutral-600 group-hover:scale-105 transition">
                    <ImagePlus className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <p className="text-xs font-bold text-[#1A1A1A]">
                    Buka Kamera / Unggah Foto Piring
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Format JPG atau PNG • Otomatis dioptimalkan
                  </p>
                </>
              )}
            </button>

            {/* Quick Presets */}
            <div className="mt-4">
              <p className="text-xs font-bold text-neutral-700 mb-2">
                Pilihan Cepat Menu {SLOT_META[activeSlot].label}:
              </p>
              <div className="space-y-1.5">
                {SLOT_META[activeSlot].presets.map((preset) => (
                  <button
                    key={preset.caption}
                    type="button"
                    onClick={() => handleSubmitSnap(preset)}
                    className="w-full text-left p-3 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 bg-white transition flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-xs text-neutral-700 font-medium block">
                        {preset.caption}
                      </span>
                      <span className="text-[10px] font-bold text-orange-600">
                        ~{preset.calories} kkal
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 shrink-0">
                      Pilih &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Caption Input */}
            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">
                Catatan Menu (Opsional)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Misal: Nasi merah separuh + dada ayam panggang + kopi susu..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs font-medium focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Dynamic Calorie Input & AI Estimator */}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-neutral-700">
                  Estimasi Kalori (kkal)
                </label>
                <button
                  type="button"
                  disabled={estimatingCalories}
                  onClick={handleAutoEstimateCalories}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition disabled:opacity-50"
                >
                  {estimatingCalories ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{estimatingCalories ? "Menghitung..." : "Hitung Otomatis / AI"}</span>
                </button>
              </div>
              <input
                type="number"
                min={0}
                max={3000}
                value={caloriesInput}
                onChange={(e) => setCaloriesInput(e.target.value)}
                placeholder="Contoh: 420"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="button"
              disabled={!photoUrl}
              onClick={() => handleSubmitSnap()}
              className="mt-5 w-full h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-md transition"
            >
              Simpan Piring ({activeSlot.toUpperCase()})
            </Button>
          </div>
        </div>
      )}

      {/* Streak Celebration Modal */}
      {celebration.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setCelebration((c) => ({ ...c, open: false }))}
          />
          <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 text-center border border-neutral-100 shadow-2xl">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 grid place-items-center text-amber-500 shadow-xs">
              <Flame className="w-8 h-8 fill-amber-500" />
            </div>
            <h2 className="mt-4 font-display font-black text-xl text-[#1A1A1A]">
              Streak {celebration.newStreak} Hari Tercatat! 🔥
            </h2>
            <p className="mt-1.5 text-xs text-neutral-500 leading-relaxed">
              Hebat! 3 piring nutrisi hari ini telah tuntas tercatat. Pola makan sadar kamu bertambah menjadi{" "}
              <b className="text-[#1A1A1A]">{celebration.newStreak} hari berturut-turut</b>.
            </p>

            <div className="mt-6 space-y-2">
              <Button
                type="button"
                onClick={() => setCelebration((c) => ({ ...c, open: false }))}
                className="w-full h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
              >
                Siap untuk Besok!
              </Button>
              <Link
                to="/"
                onClick={() => setCelebration((c) => ({ ...c, open: false }))}
                className="block w-full py-2.5 rounded-2xl border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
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
