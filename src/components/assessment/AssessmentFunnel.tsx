import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  Dumbbell,
  Heart,
  RotateCcw,
  Scale,
  Sparkles,
  Target,
  Trophy,
  User,
  Utensils,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";
import {
  calculateAge,
  calculateBmi,
  calculateBmr,
  calculateDailyCalorieTarget,
} from "@/services/dietyuk-db";
import type { ActivityLevel, DietType, Gender, HealthGoal } from "@/types/dietyuk";

interface AssessmentFunnelProps {
  onComplete: () => void;
}

export type FocusArea = "dada" | "lengan" | "perut" | "bokong" | "kaki" | "tubuh_penuh";

const MALE_FOCUS_OPTIONS: { id: FocusArea; label: string }[] = [
  { id: "dada", label: "Dada" },
  { id: "lengan", label: "Lengan" },
  { id: "perut", label: "Otot perut" },
  { id: "kaki", label: "Kaki" },
  { id: "tubuh_penuh", label: "Tubuh Penuh" },
];

const FEMALE_FOCUS_OPTIONS: { id: FocusArea; label: string }[] = [
  { id: "tubuh_penuh", label: "Tubuh Penuh" },
  { id: "lengan", label: "Lengan" },
  { id: "perut", label: "Otot perut" },
  { id: "bokong", label: "Pinggul" },
  { id: "kaki", label: "Kaki" },
];

const MOTIVATION_OPTIONS = [
  { id: "bentuk_tubuh", label: "Membentuk tubuh", emoji: "💪" },
  { id: "foto_bagus", label: "Terlihat lebih baik di foto", emoji: "⭐" },
  { id: "percaya_diri", label: "Merasa percaya diri", emoji: "😼" },
  { id: "atletik", label: "Kemampuan atletik yang lebih baik", emoji: "🏃" },
  { id: "kurang_stres", label: "Mengurangi stress", emoji: "😊" },
];

export function AssessmentFunnel({ onComplete }: AssessmentFunnelProps) {
  const { db, authUser, completeOnboarding, skipOnboarding } = useDietYuk();

  // Current step 0..15
  // 0: Welcome / Hero
  // 1: Gender
  // 2: Focus Area
  // 3: Motivation
  // 4: Prior Success (Ya/Tidak)
  // 5: Diet Type (Standar / Vegetarian)
  // 6: Regular Meal Times (Ya/Tidak)
  // 7: Current Body Shape (Slider 1..5)
  // 8: Target Body Shape (Slider 1..5)
  // 9: Encouragement Interstitial
  // 10: Birth Year
  // 11: Height (cm/ft)
  // 12: Weight (kg/lbs) + BMI
  // 13: Target Weight (kg/lbs)
  // 14: Pace / Speed confirmation
  // 15: Calculating Screen (0% -> 100%)
  // 16: Summary & Claim Plan (Name & WhatsApp / Submit)
  const [step, setStep] = useState<number>(0);

  // Form State
  const [gender, setGender] = useState<Gender>("perempuan");
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>(["perut"]);
  const [motivation, setMotivation] = useState<string>("percaya_diri");
  const [hasReachedBefore, setHasReachedBefore] = useState<boolean | null>(null);
  const [dietType, setDietType] = useState<"standar" | "vegetarian">("standar");
  const [eatsRegularHours, setEatsRegularHours] = useState<boolean | null>(null);

  // Sliders: 1 = Sangat Ramping, 3 = Sedang, 5 = Gemuk
  const [currentShape, setCurrentShape] = useState<number>(3);
  const [targetShape, setTargetShape] = useState<number>(2);

  // Birth Year
  const [birthYear, setBirthYear] = useState<number>(1998);

  // Height & Weight units
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [heightCm, setHeightCm] = useState<number>(db.user.heightCm || 162);

  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [weightKg, setWeightKg] = useState<number>(db.user.weightKg || 65);
  const [targetWeightKg, setTargetWeightKg] = useState<number>(db.user.targetWeightKg || 55);

  // Final confirmation details
  const [fullName, setFullName] = useState<string>(db.user.fullName || db.user.name || "");
  const [whatsapp, setWhatsapp] = useState<string>(db.user.whatsappNumber || "");

  // Calculation screen percentage
  const [calcProgress, setCalcProgress] = useState<number>(0);
  const [calcStatusText, setCalcStatusText] = useState<string>(
    "Menganalisis profil metabolisme...",
  );

  // Calculations
  const calculatedBmi = useMemo(() => {
    return calculateBmi(weightKg, heightCm);
  }, [weightKg, heightCm]);

  const targetBmi = useMemo(() => {
    return calculateBmi(targetWeightKg, heightCm);
  }, [targetWeightKg, heightCm]);

  const age = useMemo(() => {
    return new Date().getFullYear() - birthYear;
  }, [birthYear]);

  const dailyCalories = useMemo(() => {
    const goal: HealthGoal =
      targetWeightKg < weightKg
        ? "turun_berat"
        : targetWeightKg > weightKg
          ? "naik_berat"
          : "jaga_berat";
    const bmr = calculateBmr(weightKg, heightCm, age, gender);
    return calculateDailyCalorieTarget(bmr, "cukup_aktif", goal);
  }, [weightKg, targetWeightKg, heightCm, age, gender]);

  const weightDiff = Math.abs(weightKg - targetWeightKg);
  const isLoss = weightKg > targetWeightKg;
  const estimatedWeeks = Math.max(2, Math.round((weightDiff / 0.5) * 1)); // ~0.5kg per week safe deficit

  // Auto animation for step 15 (calculating)
  useEffect(() => {
    if (step !== 15) return;
    setCalcProgress(0);
    const interval = setInterval(() => {
      setCalcProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setStep(16), 400);
          return 100;
        }
        const next = prev + 3;
        if (next > 70) {
          setCalcStatusText("Membuat rancangan menu & pola makan personal...");
        } else if (next > 40) {
          setCalcStatusText("Menyesuaikan target defisit kalori yang aman...");
        } else {
          setCalcStatusText("Menganalisis indeks massa tubuh (BMI)...");
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [step]);

  // BMI status badge
  const bmiCategory = useMemo(() => {
    const val = calculatedBmi.bmi;
    if (val < 18.5) return { label: "Di bawah ideal", color: "text-sky-500", barPos: 15 };
    if (val <= 24.9) return { label: "Ideal & Keren", color: "text-emerald-500", barPos: 40 };
    if (val <= 29.9) return { label: "Kelebihan Sedikit", color: "text-amber-500", barPos: 65 };
    return { label: "Perlu Penyesuaian", color: "text-rose-500", barPos: 90 };
  }, [calculatedBmi.bmi]);

  const totalSteps = 15;
  const progressPercent = step === 0 ? 0 : Math.min(100, Math.round((step / totalSteps) * 100));

  const handleNext = () => {
    if (step < 16) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (step > 0 && step !== 15) {
      setStep((prev) => prev - 1);
    }
  };

  const handleFinish = async () => {
    const goal: HealthGoal =
      targetWeightKg < weightKg
        ? "turun_berat"
        : targetWeightKg > weightKg
          ? "naik_berat"
          : "jaga_berat";

    const trimmedName = fullName.trim();
    await completeOnboarding({
      name: trimmedName || (gender === "laki-laki" ? "Kawan Sehat" : "Bestie Sehat"),
      ...(trimmedName ? { fullName: trimmedName } : {}),
      gender,
      heightCm,
      weightKg,
      targetWeightKg,
      birthDate: `${birthYear}-01-01`,
      goal,
      dietType: dietType === "vegetarian" ? "vegetarian" : "tidak_ada",
      activityLevel: "cukup_aktif",
      whatsappNumber: whatsapp.trim() || "",
      bmi: calculatedBmi.bmi,
      dailyCalorieTarget: dailyCalories,
    });

    onComplete();
  };

  // Convert helpers
  const displayHeight =
    heightUnit === "cm"
      ? `${heightCm} cm`
      : `${Math.floor(heightCm / 30.48)}' ${Math.round((heightCm % 30.48) / 2.54)}"`;

  const displayWeight =
    weightUnit === "kg" ? `${weightKg} kg` : `${(weightKg * 2.20462).toFixed(1)} lbs`;

  const displayTargetWeight =
    weightUnit === "kg" ? `${targetWeightKg} kg` : `${(targetWeightKg * 2.20462).toFixed(1)} lbs`;

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex flex-col justify-between items-center text-[#1A1A1A] select-none">
      {/* Mobile-first Container */}
      <div className="w-full max-w-md min-h-screen flex flex-col justify-between px-5 py-6">
        {/* Top Bar (Progress & Back Button) */}
        {step > 0 && step < 16 && (
          <header className="w-full flex items-center justify-between gap-2 sm:gap-3 mb-6">
            <button
              onClick={handleBack}
              className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-[#2A2A2A] hover:bg-neutral-100 transition active:scale-95"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {/* Progress Bar */}
            <div className="flex-1 min-w-[60px] h-1.5 bg-neutral-200 rounded-full overflow-hidden mx-1 sm:mx-2">
              <div
                className="h-full bg-[#10B981] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                skipOnboarding();
                onComplete();
              }}
              className="shrink-0 whitespace-nowrap text-xs font-semibold text-neutral-400 hover:text-neutral-700 px-2 py-1"
            >
              <span className="sm:hidden">Lewati</span>
              <span className="hidden sm:inline">Lewati ke Dashboard</span>
            </button>
          </header>
        )}

        {/* STEP CONTENT BODY */}
        <main className="flex-1 flex flex-col justify-center">
          {/* STEP 0: WELCOME BANNER (Referens: 2026 Program personal untuk Anda) */}
          {step === 0 && (
            <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in zoom-in-95 duration-300">
              {/* Photo Collage / Visual Header */}
              <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-b from-emerald-50 to-neutral-100 p-6 flex flex-col items-center justify-center border border-neutral-100 shadow-sm">
                <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 grid place-items-center mb-4">
                  <Sparkles className="w-10 h-10 text-emerald-600" />
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-xs font-semibold">
                  <Target className="w-3.5 h-3.5" />
                  Rencana Nutrisi & Hidup Sehat
                </div>
              </div>

              <div>
                <span className="text-4xl font-extrabold text-[#111827] tracking-tight block">
                  {new Date().getFullYear()}
                </span>
                <h1 className="text-2xl font-black text-[#1A1A1A] mt-2">
                  Program personal untuk Anda
                </h1>
                <p className="text-sm italic font-medium text-neutral-500 mt-2">
                  Lebih Profesional • Lebih Tertuju • Tanpa Drama
                </p>
              </div>

              <div className="w-full pt-4 space-y-3">
                <Button
                  onClick={handleNext}
                  className="w-full h-14 rounded-full bg-black hover:bg-neutral-800 text-white font-bold text-base shadow-lg active:scale-[0.98] transition"
                >
                  Lanjut
                </Button>

                {authUser ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      skipOnboarding();
                      onComplete();
                    }}
                    className="w-full text-xs font-semibold text-neutral-500 hover:text-neutral-900"
                  >
                    Lewati & Langsung ke Dashboard &rarr;
                  </Button>
                ) : (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-center gap-3 text-xs text-neutral-500">
                      <Link to="/login" className="font-semibold text-emerald-600 hover:underline">
                        Sudah punya akun? Masuk
                      </Link>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => {
                          skipOnboarding();
                          onComplete();
                        }}
                        className="hover:text-neutral-800 underline"
                      >
                        Lewati ke Dashboard
                      </button>
                    </div>
                    <div>
                      <Link
                        to="/tentang"
                        className="text-xs font-medium text-neutral-500 hover:text-emerald-600 hover:underline"
                      >
                        Pelajari cara kerja DietYuk &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 1: GENDER */}
          {step === 1 && (
            <div className="flex flex-col items-center text-center space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Silakan pilih gender</h2>
                <p className="text-sm text-neutral-500 mt-1">
                  Buat program latihan & diet yang paling cocok bagi Anda
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full pt-4">
                {/* Laki-laki */}
                <button
                  type="button"
                  onClick={() => setGender("laki-laki")}
                  className={cn(
                    "flex flex-col items-center justify-between p-5 rounded-3xl border-2 transition-all active:scale-95 min-h-[220px]",
                    gender === "laki-laki"
                      ? "border-emerald-500 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <div className="w-20 h-28 rounded-2xl bg-neutral-100 flex flex-col items-center justify-center text-neutral-400">
                    <User className="w-12 h-12 text-emerald-600 mb-1" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                      Pria
                    </span>
                  </div>
                  <span className="font-bold text-base text-[#111827] mt-3">Laki-laki</span>
                </button>

                {/* Perempuan */}
                <button
                  type="button"
                  onClick={() => setGender("perempuan")}
                  className={cn(
                    "flex flex-col items-center justify-between p-5 rounded-3xl border-2 transition-all active:scale-95 min-h-[220px]",
                    gender === "perempuan"
                      ? "border-emerald-500 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <div className="w-20 h-28 rounded-2xl bg-neutral-100 flex flex-col items-center justify-center text-neutral-400">
                    <User className="w-12 h-12 text-rose-500 mb-1" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                      Wanita
                    </span>
                  </div>
                  <span className="font-bold text-base text-[#111827] mt-3">Perempuan</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="text-xs text-neutral-400 hover:text-neutral-600 pt-2"
              >
                Saya tidak ingin menjawab
              </button>
            </div>
          )}

          {/* STEP 2: FOCUS AREA (Dada, Lengan, Perut, Pinggul, Kaki, dll) */}
          {step === 2 && (
            <div className="flex flex-col items-center space-y-5 animate-in fade-in duration-300">
              <div className="text-center">
                <h2 className="text-2xl font-black text-[#111827]">
                  Bagian mana yang menjadi fokus Anda?
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Fokus pada area sasaran dan hemat 25% waktu Anda
                </p>
              </div>

              {/* Area options */}
              <div className="w-full space-y-2.5 pt-2">
                {(gender === "laki-laki" ? MALE_FOCUS_OPTIONS : FEMALE_FOCUS_OPTIONS).map(
                  (item) => {
                    const isSelected = focusAreas.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            if (focusAreas.length > 1) {
                              setFocusAreas(focusAreas.filter((a) => a !== item.id));
                            }
                          } else {
                            setFocusAreas([...focusAreas, item.id]);
                          }
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-5 py-4 rounded-2xl border-2 transition-all font-bold text-sm",
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/40 text-emerald-900"
                            : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300",
                        )}
                      >
                        <span className="text-base">{item.label}</span>
                        <div
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center transition",
                            isSelected
                              ? "bg-emerald-500 text-white"
                              : "border-2 border-neutral-300 text-transparent",
                          )}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          )}

          {/* STEP 3: MOTIVATION */}
          {step === 3 && (
            <div className="flex flex-col items-center space-y-5 animate-in fade-in duration-300">
              <div className="text-center">
                <h2 className="text-2xl font-black text-[#111827]">
                  Apa yang paling memotivasi Anda?
                </h2>
                <p className="text-xs text-neutral-500 mt-1">Pilih pemicu utama semangat Anda</p>
              </div>

              <div className="w-full space-y-3 pt-2">
                {MOTIVATION_OPTIONS.map((item) => {
                  const isSelected = motivation === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMotivation(item.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-5 py-4 rounded-2xl border-2 transition-all font-bold text-left",
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/40 text-emerald-950"
                          : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.emoji}</span>
                        <span className="text-sm font-semibold">{item.label}</span>
                      </div>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 transition",
                          isSelected
                            ? "border-emerald-500 bg-emerald-500 ring-4 ring-emerald-100"
                            : "border-neutral-300 bg-white",
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: PRIOR SUCCESS */}
          {step === 4 && (
            <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in duration-300">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Pernahkah Anda mencapai tujuan serupa sebelumnya?
                </h2>
              </div>

              {/* Dart graphic */}
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-600 grid place-items-center shadow-lg relative my-4">
                <Target className="w-16 h-16 text-white" />
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white rounded-full p-2 shadow">
                  <Zap className="w-5 h-5 fill-white" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setHasReachedBefore(false);
                    handleNext();
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition active:scale-95",
                    hasReachedBefore === false
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <span className="text-2xl mb-2">❌</span>
                  <span className="font-bold text-base text-[#111827]">Tidak</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHasReachedBefore(true);
                    handleNext();
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition active:scale-95",
                    hasReachedBefore === true
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <span className="text-2xl mb-2">✅</span>
                  <span className="font-bold text-base text-[#111827]">Ya</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: DIET TYPE */}
          {step === 5 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h2 className="text-2xl font-black text-[#111827]">Seperti apa tipe menu Anda?</h2>
                <p className="text-xs text-neutral-500 mt-1">Kami sesuaikan resep harian Anda</p>
              </div>

              <div className="w-full space-y-3 pt-2">
                {/* Standar */}
                <button
                  type="button"
                  onClick={() => setDietType("standar")}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all text-left",
                    dietType === "standar"
                      ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <div>
                    <span className="font-bold text-base text-[#111827] block">Standar</span>
                    <span className="text-xs text-neutral-500">Semua jenis makanan</span>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center text-3xl">
                    🥗
                  </div>
                </button>

                {/* Vegetarian */}
                <button
                  type="button"
                  onClick={() => setDietType("vegetarian")}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-3xl border-2 transition-all text-left",
                    dietType === "vegetarian"
                      ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <div>
                    <span className="font-bold text-base text-[#111827] block">Vegetarian</span>
                    <span className="text-xs text-neutral-500">Makanan tanpa daging atau ikan</span>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-3xl">
                    🥦
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: REGULAR MEAL TIMES */}
          {step === 6 && (
            <div className="flex flex-col items-center text-center space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Apakah Anda makan pada jam yang sama setiap hari?
                </h2>
              </div>

              <div className="w-28 h-28 rounded-full bg-neutral-100 flex items-center justify-center text-5xl my-4">
                ⏱️
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setEatsRegularHours(false);
                    handleNext();
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition active:scale-95",
                    eatsRegularHours === false
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <span className="text-2xl mb-2">❌</span>
                  <span className="font-bold text-base text-[#111827]">Tidak</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEatsRegularHours(true);
                    handleNext();
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition active:scale-95",
                    eatsRegularHours === true
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 bg-white hover:border-neutral-300",
                  )}
                >
                  <span className="text-2xl mb-2">✅</span>
                  <span className="font-bold text-base text-[#111827]">Ya</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: CURRENT BODY SHAPE (Slider Ramping - Gemuk) */}
          {step === 7 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Bagaimana bentuk tubuh Anda <span className="text-emerald-600">saat ini</span>?
                </h2>
              </div>

              {/* Visual Body Card */}
              <div className="w-full max-w-[280px] aspect-[4/3] rounded-3xl bg-neutral-100 border-2 border-emerald-500/50 flex flex-col items-center justify-center p-6 shadow-inner relative">
                <span className="text-5xl mb-2">
                  {currentShape <= 2 ? "🧍" : currentShape === 3 ? "🧍‍♂️" : "🏃‍♂️"}
                </span>
                <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full mt-2">
                  Tingkat {currentShape} of 5
                </span>
              </div>

              {/* Slider */}
              <div className="w-full px-4 pt-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={currentShape}
                  onChange={(e) => setCurrentShape(Number(e.target.value))}
                  className="w-full h-2.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-xs font-bold text-neutral-400 mt-2">
                  <span>Ramping</span>
                  <span>Sedang</span>
                  <span>Gemuk</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: TARGET BODY SHAPE (Slider Ramping - Gemuk) */}
          {step === 8 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Bagaimana bentuk tubuh yang Anda{" "}
                  <span className="text-emerald-600">inginkan</span>?
                </h2>
              </div>

              {/* Visual Body Card */}
              <div className="w-full max-w-[280px] aspect-[4/3] rounded-3xl bg-neutral-100 border-2 border-emerald-500/50 flex flex-col items-center justify-center p-6 shadow-inner relative">
                <span className="text-5xl mb-2">
                  {targetShape <= 2 ? "🏃‍♀️" : targetShape === 3 ? "🧘" : "💪"}
                </span>
                <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full mt-2">
                  Target {targetShape} of 5
                </span>
              </div>

              {/* Slider */}
              <div className="w-full px-4 pt-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={targetShape}
                  onChange={(e) => setTargetShape(Number(e.target.value))}
                  className="w-full h-2.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-xs font-bold text-neutral-400 mt-2">
                  <span>Ramping</span>
                  <span>Sedang</span>
                  <span>Gemuk</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: INTERSTITIAL ENCOURAGEMENT */}
          {step === 9 && (
            <div className="flex flex-col items-center text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-28 h-28 rounded-full bg-emerald-100 flex items-center justify-center text-5xl shadow-sm">
                🎉
              </div>

              <div>
                <h2 className="text-3xl font-black text-[#111827]">Kami bisa membantu!</h2>
                <p className="text-sm font-semibold text-neutral-600 mt-3 leading-relaxed px-4">
                  Turunkan atau atur berat dengan panduan profesional untuk mendapatkan hasil lebih
                  baik tanpa rasa lapar berlebih.
                </p>
                <p className="text-xs text-neutral-400 mt-3">
                  Selanjutnya, ayo mulai mempersonalisasi program Anda.
                </p>
              </div>
            </div>
          )}

          {/* STEP 10: BIRTH YEAR */}
          {step === 10 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Kapan tahun lahir Anda?</h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Ini akan membantu kami melakukan penyesuaian ke program pribadi Anda
                </p>
              </div>

              <div className="w-full max-w-[240px] py-4">
                <div className="flex flex-col items-center space-y-2">
                  <span className="text-sm font-bold text-neutral-300">{birthYear - 2}</span>
                  <span className="text-base font-bold text-neutral-400">{birthYear - 1}</span>
                  <div className="w-full py-3 bg-neutral-100 rounded-2xl border-2 border-emerald-500 text-3xl font-black text-[#111827]">
                    {birthYear}
                  </div>
                  <span className="text-base font-bold text-neutral-400">{birthYear + 1}</span>
                  <span className="text-sm font-bold text-neutral-300">{birthYear + 2}</span>
                </div>

                <div className="flex justify-center gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setBirthYear((prev) => Math.max(1950, prev - 1))}
                    className="px-4 py-2 rounded-xl bg-neutral-100 font-bold text-sm text-neutral-700"
                  >
                    - 1 Tahun
                  </button>
                  <button
                    type="button"
                    onClick={() => setBirthYear((prev) => Math.min(2010, prev + 1))}
                    className="px-4 py-2 rounded-xl bg-neutral-100 font-bold text-sm text-neutral-700"
                  >
                    + 1 Tahun
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 11: HEIGHT */}
          {step === 11 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">Berapa tinggi Anda?</h2>
              </div>

              {/* Toggle Unit */}
              <div className="inline-flex rounded-full bg-neutral-100 p-1 border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setHeightUnit("cm")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    heightUnit === "cm"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  cm
                </button>
                <button
                  type="button"
                  onClick={() => setHeightUnit("ft")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    heightUnit === "ft"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  ft.
                </button>
              </div>

              {/* Big Height Display */}
              <div className="text-4xl font-black text-[#111827] tracking-tight border-b-2 border-emerald-500 pb-2 px-6">
                {displayHeight}
              </div>

              {/* Slider Controller */}
              <div className="w-full px-4 pt-2">
                <input
                  type="range"
                  min="130"
                  max="210"
                  step="1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full h-2.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-xs text-neutral-400 mt-2 font-medium">
                  <span>130 cm</span>
                  <span>170 cm</span>
                  <span>210 cm</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 12: CURRENT WEIGHT + BMI GAUGE */}
          {step === 12 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Berapa berat Anda <span className="text-emerald-600">saat ini</span>?
                </h2>
              </div>

              {/* Toggle Unit */}
              <div className="inline-flex rounded-full bg-neutral-100 p-1 border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setWeightUnit("kg")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    weightUnit === "kg"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => setWeightUnit("lbs")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    weightUnit === "lbs"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  lbs
                </button>
              </div>

              {/* Big Weight Display */}
              <div className="text-4xl font-black text-[#111827] tracking-tight">
                {displayWeight}
              </div>

              {/* Weight Slider */}
              <div className="w-full px-4">
                <input
                  type="range"
                  min="40"
                  max="140"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full h-2.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* BMI Gauge Box (Seperti di Screenshot) */}
              <div className="w-full bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80 shadow-sm text-center">
                <div className="text-2xl font-black text-[#111827]">{calculatedBmi.bmi}</div>
                <div className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">
                  BMI Saat Ini
                </div>

                {/* BMI Gauge Bar */}
                <div className="w-full h-2.5 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-amber-400 to-rose-400 relative mb-3">
                  <div
                    className="absolute -top-1 w-2 h-4.5 bg-black rounded-full shadow transition-all duration-200"
                    style={{
                      left: `${Math.min(95, Math.max(5, (calculatedBmi.bmi / 35) * 100))}%`,
                    }}
                  />
                </div>

                <p className="text-xs font-semibold text-neutral-600">
                  {bmiCategory.label}! Kami buatkan panduan kalori yang tepat.
                </p>
              </div>
            </div>
          )}

          {/* STEP 13: TARGET WEIGHT */}
          {step === 13 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Berapa <span className="text-emerald-600">target berat</span> Anda?
                </h2>
              </div>

              {/* Toggle Unit */}
              <div className="inline-flex rounded-full bg-neutral-100 p-1 border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setWeightUnit("kg")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    weightUnit === "kg"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => setWeightUnit("lbs")}
                  className={cn(
                    "px-5 py-1.5 rounded-full text-xs font-bold transition",
                    weightUnit === "lbs"
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "text-neutral-500",
                  )}
                >
                  lbs
                </button>
              </div>

              {/* Big Target Weight Display */}
              <div className="text-4xl font-black text-[#111827] tracking-tight">
                {displayTargetWeight}
              </div>

              {/* Target Slider */}
              <div className="w-full px-4">
                <input
                  type="range"
                  min="40"
                  max="130"
                  step="0.5"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                  className="w-full h-2.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Target Info */}
              <div className="w-full bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80 shadow-sm text-center">
                <div className="text-xl font-black text-[#111827]">{targetBmi.bmi}</div>
                <div className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Target BMI
                </div>
                <p className="text-xs text-neutral-600">
                  {isLoss
                    ? `Turun ${weightDiff.toFixed(1)} kg menuju bentuk tubuh ideal`
                    : `Menyesuaikan postur tubuh yang sehat & bugar`}
                </p>
              </div>
            </div>
          )}

          {/* STEP 14: SPEED / PACE CONFIRMATION */}
          {step === 14 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300 text-center">
              <div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Seberapa cepat Anda ingin mencapai target Anda?
                </h2>
              </div>

              {/* Journey Indicator */}
              <div className="flex items-center justify-center gap-4 py-4">
                <div className="text-center">
                  <span className="text-xs text-neutral-400 block font-bold">Berat saat ini</span>
                  <span className="text-xl font-black text-[#111827]">{weightKg} kg</span>
                </div>
                <div className="text-emerald-500 text-xl font-black">➔</div>
                <div className="text-center">
                  <span className="text-xs text-neutral-400 block font-bold">
                    Berat yang dituju
                  </span>
                  <span className="text-xl font-black text-emerald-600">{targetWeightKg} kg</span>
                </div>
              </div>

              <div className="w-full bg-emerald-50/70 rounded-3xl p-6 border border-emerald-200 text-center space-y-2">
                <span className="text-2xl font-black text-emerald-700 block">Keren!</span>
                <p className="text-sm font-semibold text-emerald-900 leading-relaxed">
                  Ingin mencapai target dengan ritme sehat dan teratur? Estimasi waktu kami sekitar{" "}
                  <span className="font-bold underline">{estimatedWeeks} minggu</span> tanpa drama
                  kelaparan. Pilihan bagus!
                </p>
              </div>
            </div>
          )}

          {/* STEP 15: CALCULATING PROGRAM ANIMATION (Circular Progress 0% -> 100%) */}
          {step === 15 && (
            <div className="flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-500 py-10">
              <h2 className="text-2xl font-black text-[#111827]">
                Membuat program pribadi Anda...
              </h2>

              {/* Circular Animation */}
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="76"
                    className="text-neutral-100"
                    strokeWidth="12"
                    stroke="currentColor"
                    fill="transparent"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="76"
                    className="text-emerald-500 transition-all duration-100 ease-out"
                    strokeWidth="12"
                    strokeDasharray={477}
                    strokeDashoffset={477 - (477 * calcProgress) / 100}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute text-4xl font-black text-[#111827]">{calcProgress}%</div>
              </div>

              <p className="text-sm font-medium text-neutral-500 animate-pulse">{calcStatusText}</p>
            </div>
          )}

          {/* STEP 16: PROGRAM SUMMARY & CLAIM */}
          {step === 16 && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
                  <Trophy className="w-3.5 h-3.5" /> Program Siap!
                </div>
                <h2 className="text-2xl font-black text-[#111827]">
                  Program Nutrisi Personal Anda
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Disesuaikan dengan profil metabolisme & target tubuh Anda
                </p>
              </div>

              {/* Summary Cards */}
              <div className="w-full grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-neutral-200 text-center shadow-sm">
                  <span className="text-xs font-bold text-neutral-400 block">Kebutuhan Kalori</span>
                  <span className="text-xl font-black text-emerald-600">{dailyCalories} kkal</span>
                  <span className="text-[10px] text-neutral-400 block">per hari</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-neutral-200 text-center shadow-sm">
                  <span className="text-xs font-bold text-neutral-400 block">Estimasi Target</span>
                  <span className="text-xl font-black text-[#111827]">
                    ~{estimatedWeeks} Minggu
                  </span>
                  <span className="text-[10px] text-neutral-400 block">konsisten</span>
                </div>
              </div>

              {/* User Identity / WhatsApp */}
              <div className="w-full bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-3">
                <label className="block text-left">
                  <span className="text-xs font-bold text-neutral-700 block mb-1">
                    Nama Panggilan Anda
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="misal: Rian / Sasa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>

                <label className="block text-left">
                  <span className="text-xs font-bold text-neutral-700 block mb-1">
                    Nomor WhatsApp (opsional untuk pengingat)
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
              </div>
            </div>
          )}
        </main>

        {/* BOTTOM ACTION BUTTON */}
        <footer className="w-full pt-6">
          {step > 0 && step < 15 && (
            <Button
              type="button"
              onClick={handleNext}
              className="w-full h-14 rounded-full bg-black hover:bg-neutral-800 text-white font-bold text-base shadow-lg active:scale-[0.98] transition"
            >
              Lanjut
            </Button>
          )}

          {step === 16 && (
            <Button
              type="button"
              onClick={handleFinish}
              className="w-full h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition"
            >
              Mulai Program Saya Sekarang
            </Button>
          )}
        </footer>
      </div>
    </div>
  );
}
