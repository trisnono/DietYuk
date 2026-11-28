import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Flame,
  Heart,
  Scale,
  Sparkles,
  Target,
  User,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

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

interface OnboardingViewProps {
  onDone?: () => void;
}

const COMMON_ALLERGIES = [
  { id: "Kacang", label: "🥜 Kacang" },
  { id: "Seafood", label: "🦐 Seafood / Udang" },
  { id: "Susu", label: "🥛 Susu Sapi / Laktosa" },
  { id: "Telur", label: "🥚 Telur" },
  { id: "Gluten", label: "🌾 Gluten / Gandum" },
  { id: "Kedelai", label: "🫘 Kedelai" },
  { id: "Ikan", label: "🐟 Ikan Laut" },
];

const DIET_OPTIONS: Array<{ id: DietType; label: string; desc: string }> = [
  {
    id: "tidak_ada",
    label: "🍽️ Bebas / Masakan Rumahan",
    desc: "Makan apa saja porsi terkontrol, tanpa pantangan khusus.",
  },
  {
    id: "vegetarian",
    label: "🥗 Vegetarian",
    desc: "Bebas daging hewani, tetap konsumsi telur / susu nabati.",
  },
  {
    id: "vegan",
    label: "🌱 Vegan",
    desc: "100% bahan nabati nabati tanpa produk turunan hewani.",
  },
  {
    id: "keto",
    label: "🥑 Ketogenik",
    desc: "Tinggi lemak sehat, moderat protein, sangat rendah karbohidrat.",
  },
  {
    id: "low_carb",
    label: "🥦 Low Carb",
    desc: "Membatasi nasi/gula olahan untuk menjaga lonjakan gula darah.",
  },
  {
    id: "intermittent_fasting",
    label: "⏳ Intermittent Fasting",
    desc: "Pola jendela makan teratur (misal 16:8 atau 14:10).",
  },
];

export function OnboardingView({ onDone }: OnboardingViewProps) {
  const { db, completeOnboarding } = useDietYuk();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form Step 1: Data Diri
  const [fullName, setFullName] = useState(db.user.fullName || db.user.name || "");
  const [birthDate, setBirthDate] = useState(db.user.birthDate || "2001-05-14");
  const [gender, setGender] = useState<Gender | "">(db.user.gender || "perempuan");

  // Form Step 2: Data Tubuh
  const [heightCm, setHeightCm] = useState<string>(
    db.user.heightCm ? String(db.user.heightCm) : "160",
  );
  const [weightKg, setWeightKg] = useState<string>(
    db.user.weightKg ? String(db.user.weightKg) : "58",
  );
  const [targetWeightKg, setTargetWeightKg] = useState<string>(
    db.user.targetWeightKg ? String(db.user.targetWeightKg) : "52",
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | "">(
    db.user.activityLevel || "cukup_aktif",
  );

  // Form Step 3: Tujuan & Preferensi
  const [goal, setGoal] = useState<HealthGoal | "">((db.user.goal as HealthGoal) || "turun_berat");
  const [allergies, setAllergies] = useState<string[]>(db.user.allergies ?? []);
  const [customAllergyInput, setCustomAllergyInput] = useState("");
  const [dietType, setDietType] = useState<DietType>(db.user.dietType ?? "tidak_ada");

  // Form validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Computed health values
  const userAge = useMemo(() => calculateAge(birthDate), [birthDate]);
  const parsedWeight = parseFloat(weightKg) || 0;
  const parsedTargetWeight = parseFloat(targetWeightKg) || 0;
  const parsedHeight = parseFloat(heightCm) || 0;

  const bmiData = useMemo(
    () => calculateBmi(parsedWeight, parsedHeight),
    [parsedWeight, parsedHeight],
  );

  const bmrValue = useMemo(
    () => calculateBmr(parsedWeight, parsedHeight, userAge, gender || "perempuan"),
    [parsedWeight, parsedHeight, userAge, gender],
  );

  const calorieTarget = useMemo(
    () =>
      calculateDailyCalorieTarget(bmrValue, activityLevel || "cukup_aktif", goal || "turun_berat"),
    [bmrValue, activityLevel, goal],
  );

  const weightDelta = useMemo(() => {
    if (!parsedWeight || !parsedTargetWeight) return 0;
    return Number((parsedWeight - parsedTargetWeight).toFixed(1));
  }, [parsedWeight, parsedTargetWeight]);

  // Validation step-by-step
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) {
      errs.fullName = "Nama lengkap wajib diisi.";
    }
    if (!birthDate) {
      errs.birthDate = "Tanggal lahir wajib diisi.";
    } else {
      const age = calculateAge(birthDate);
      if (age < 12 || age > 95) {
        errs.birthDate = "Usia harus antara 12 hingga 95 tahun.";
      }
    }
    if (!gender) {
      errs.gender = "Pilih jenis kelamin kamu.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!parsedHeight || parsedHeight < 100 || parsedHeight > 250) {
      errs.heightCm = "Masukkan tinggi badan yang valid (100 - 250 cm).";
    }
    if (!parsedWeight || parsedWeight < 30 || parsedWeight > 250) {
      errs.weightKg = "Masukkan berat badan yang valid (30 - 250 kg).";
    }
    if (!parsedTargetWeight || parsedTargetWeight < 30 || parsedTargetWeight > 250) {
      errs.targetWeightKg = "Masukkan berat target yang valid (30 - 250 kg).";
    }
    if (!activityLevel) {
      errs.activityLevel = "Pilih level aktivitas harianmu.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!goal) {
      errs.goal = "Pilih tujuan utama kesehatanmu.";
    }
    if (!dietType) {
      errs.dietType = "Pilih pola diet yang kamu jalani.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    } else if (step === 3) {
      if (validateStep3()) setStep(4);
    }
  };

  const handleBack = () => {
    setErrors({});
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
  };

  const toggleAllergy = (item: string) => {
    setAllergies((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item],
    );
  };

  const handleAddCustomAllergy = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && customAllergyInput.trim()) {
      e.preventDefault();
      const val = customAllergyInput.trim();
      if (!allergies.includes(val)) {
        setAllergies((prev) => [...prev, val]);
      }
      setCustomAllergyInput("");
    }
  };

  const handleFinish = () => {
    completeOnboarding({
      fullName: fullName.trim(),
      name: fullName.trim().split(" ")[0] || fullName.trim(),
      birthDate,
      gender: (gender as Gender) || "perempuan",
      heightCm: parsedHeight,
      weightKg: parsedWeight,
      targetWeightKg: parsedTargetWeight,
      activityLevel: (activityLevel as ActivityLevel) || "cukup_aktif",
      goal: (goal as HealthGoal) || "turun_berat",
      allergies,
      dietType,
      bmi: bmiData.bmi,
      bmr: bmrValue,
      dailyCalorieTarget: calorieTarget,
    });

    onDone?.();
  };

  // Progress Bar Percentage
  const progressPercent = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 100;

  return (
    <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-3 sm:p-6 transition-all duration-300">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden relative">
        {/* Top Progress Indicator Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-display font-extrabold text-sm grid place-items-center shadow-xs">
                D
              </span>
              <div>
                <h1 className="font-display font-extrabold text-base sm:text-lg text-slate-900 leading-tight">
                  Profil Kesehatan DietYuk
                </h1>
                <p className="text-xs text-slate-500">
                  Langkah {step} dari 4: {step === 1 && "Data Diri"}
                  {step === 2 && "Data Tubuh"}
                  {step === 3 && "Tujuan & Pola Makan"}
                  {step === 4 && "Ringkasan Rencana"}
                </p>
              </div>
            </div>

            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              {progressPercent}% Selesai
            </span>
          </div>

          {/* Clean Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Form Body with Smooth Slide/Fade Feel */}
        <div className="p-5 sm:p-8">
          {/* ================= STEP 1: DATA DIRI ================= */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Halo Bestie! Kenalan Dulu Yuk 👋
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Nggak ada tes atau timbangan seram di sini. Ceritain sedikit tentang dirimu biar
                  kami bisa nemenin dengan nyaman!
                </p>
              </div>

              <div className="space-y-4">
                {/* Nama Lengkap */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Nama Panggilanmu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                    }}
                    placeholder="Contoh: Nadia"
                    className={cn(
                      "w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm font-semibold text-slate-900 transition focus:outline-hidden focus:ring-2",
                      errors.fullName
                        ? "border-rose-400 focus:ring-rose-200 bg-rose-50/20"
                        : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100",
                    )}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* Tanggal Lahir */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="birthDate"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                    >
                      Tanggal Lahir <span className="text-rose-500">*</span>
                    </label>
                    {birthDate && (
                      <span className="text-xs font-semibold text-emerald-700">
                        Usia: {userAge} tahun • Biar tahu energi harianmu
                      </span>
                    )}
                  </div>
                  <input
                    id="birthDate"
                    type="date"
                    value={birthDate}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => {
                      setBirthDate(e.target.value);
                      if (errors.birthDate) setErrors((prev) => ({ ...prev, birthDate: "" }));
                    }}
                    className={cn(
                      "w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm font-semibold text-slate-900 transition focus:outline-hidden focus:ring-2",
                      errors.birthDate
                        ? "border-rose-400 focus:ring-rose-200 bg-rose-50/20"
                        : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100",
                    )}
                  />
                  {errors.birthDate && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.birthDate}
                    </p>
                  )}
                </div>

                {/* Jenis Kelamin */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Kamu Lebih Nyaman Dipanggil <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setGender("perempuan");
                        if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
                      }}
                      className={cn(
                        "p-4 rounded-2xl border text-left transition flex items-center gap-3",
                        gender === "perempuan"
                          ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100/70",
                      )}
                    >
                      <span className="text-2xl">👩</span>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">Cewek</p>
                        <p className="text-[11px] text-slate-500">Perempuan</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGender("laki-laki");
                        if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
                      }}
                      className={cn(
                        "p-4 rounded-2xl border text-left transition flex items-center gap-3",
                        gender === "laki-laki"
                          ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100/70",
                      )}
                    >
                      <span className="text-2xl">👨</span>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">Cowok</p>
                        <p className="text-[11px] text-slate-500">Laki-laki</p>
                      </div>
                    </button>
                  </div>
                  {errors.gender && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.gender}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 2: DATA TUBUH ================= */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Ukuran tubuhmu saat ini 📏
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Santai, angka ini cuma buat patokan porsi makan yang pas buatmu kok.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Tinggi Badan */}
                  <div>
                    <label
                      htmlFor="heightCm"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Tinggi Badan (cm) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="heightCm"
                        type="number"
                        min="100"
                        max="250"
                        value={heightCm}
                        onChange={(e) => {
                          setHeightCm(e.target.value);
                          if (errors.heightCm) setErrors((prev) => ({ ...prev, heightCm: "" }));
                        }}
                        placeholder="160"
                        className={cn(
                          "w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm font-bold text-slate-900 pr-12 focus:outline-hidden focus:ring-2",
                          errors.heightCm
                            ? "border-rose-400 focus:ring-rose-200 bg-rose-50/20"
                            : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100",
                        )}
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                        cm
                      </span>
                    </div>
                    {errors.heightCm && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">{errors.heightCm}</p>
                    )}
                  </div>

                  {/* Berat Badan Saat Ini */}
                  <div>
                    <label
                      htmlFor="weightKg"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Berat Saat Ini <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="weightKg"
                        type="number"
                        step="0.1"
                        min="30"
                        max="250"
                        value={weightKg}
                        onChange={(e) => {
                          setWeightKg(e.target.value);
                          if (errors.weightKg) setErrors((prev) => ({ ...prev, weightKg: "" }));
                        }}
                        placeholder="58"
                        className={cn(
                          "w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm font-bold text-slate-900 pr-12 focus:outline-hidden focus:ring-2",
                          errors.weightKg
                            ? "border-rose-400 focus:ring-rose-200 bg-rose-50/20"
                            : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100",
                        )}
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                        kg
                      </span>
                    </div>
                    {errors.weightKg && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">{errors.weightKg}</p>
                    )}
                  </div>

                  {/* Berat Target */}
                  <div>
                    <label
                      htmlFor="targetWeightKg"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Target yang Bikin Pede <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="targetWeightKg"
                        type="number"
                        step="0.1"
                        min="30"
                        max="250"
                        value={targetWeightKg}
                        onChange={(e) => {
                          setTargetWeightKg(e.target.value);
                          if (errors.targetWeightKg)
                            setErrors((prev) => ({ ...prev, targetWeightKg: "" }));
                        }}
                        placeholder="52"
                        className={cn(
                          "w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm font-bold text-slate-900 pr-12 focus:outline-hidden focus:ring-2",
                          errors.targetWeightKg
                            ? "border-rose-400 focus:ring-rose-200 bg-rose-50/20"
                            : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100",
                        )}
                      />
                      <span className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400">
                        kg
                      </span>
                    </div>
                    {errors.targetWeightKg && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">
                        {errors.targetWeightKg}
                      </p>
                    )}
                  </div>
                </div>

                {/* Level Aktivitas */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Level Aktivitas Harian <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-2.5">
                    {[
                      {
                        id: "jarang_bergerak" as ActivityLevel,
                        icon: "🪑",
                        title: "Jarang Bergerak (Banyak Duduk)",
                        desc: "Banyak di meja, kuliah/kerja depan laptop, jarang olahraga rutin.",
                      },
                      {
                        id: "cukup_aktif" as ActivityLevel,
                        icon: "🚶",
                        title: "Cukup Aktif (Suka Gerak)",
                        desc: "Suka jalan kaki santai atau olahraga ringan 2–4 kali seminggu.",
                      },
                      {
                        id: "sangat_aktif" as ActivityLevel,
                        icon: "🏃",
                        title: "Sangat Aktif (Banyak Olahraga)",
                        desc: "Rutin workout 5+ kali seminggu atau punya mobilitas tinggi seharian.",
                      },
                    ].map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          setActivityLevel(act.id);
                          if (errors.activityLevel)
                            setErrors((prev) => ({ ...prev, activityLevel: "" }));
                        }}
                        className={cn(
                          "w-full p-3.5 rounded-2xl border text-left transition flex items-start gap-3",
                          activityLevel === act.id
                            ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100/70",
                        )}
                      >
                        <span className="text-2xl mt-0.5">{act.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-extrabold text-slate-900">{act.title}</p>
                          <p className="text-xs text-slate-500 leading-relaxed">{act.desc}</p>
                        </div>
                        {activityLevel === act.id && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    ))}
                  </div>
                  {errors.activityLevel && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.activityLevel}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: TUJUAN & PREFERENSI ================= */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Tujuan seru & makanan kesukaanmu 🎯
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Yukie AI bakal bantu nemenin menu makananmu biar tetep enak dan aman dari alergi.
                </p>
              </div>

              <div className="space-y-5">
                {/* Tujuan Utama */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Tujuan Utama Kamu <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        id: "turun_berat" as HealthGoal,
                        emoji: "🎯",
                        title: "Pengen Lebih Ramping & Ringan",
                        desc: "Porsi santai tanpa tersiksa lapar",
                      },
                      {
                        id: "naik_berat" as HealthGoal,
                        emoji: "💪",
                        title: "Pengen Lebih Berisi & Berotot",
                        desc: "Tambah asupan bergizi & padat protein",
                      },
                      {
                        id: "jaga_berat" as HealthGoal,
                        emoji: "⚖️",
                        title: "Jaga Bentuk Tubuh Sekarang",
                        desc: "Pertahankan ritme makan yang udah enak",
                      },
                      {
                        id: "hidup_sehat" as HealthGoal,
                        emoji: "🌿",
                        title: "Badan Fit & Selalu Segar",
                        desc: "Fokus bangun rutinitas makan mindful harian",
                      },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setGoal(item.id);
                          if (errors.goal) setErrors((prev) => ({ ...prev, goal: "" }));
                        }}
                        className={cn(
                          "p-3.5 rounded-2xl border text-left transition flex items-start gap-3",
                          goal === item.id
                            ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100/70",
                        )}
                      >
                        <span className="text-xl mt-0.5">{item.emoji}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                          <p className="text-[11px] text-slate-500">{item.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.goal && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.goal}
                    </p>
                  )}
                </div>

                {/* Alergi Makanan (Boleh dilewati) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Alergi Makanan (Bisa pilih banyak)
                    </label>
                    <span className="text-[11px] font-semibold text-slate-400">Boleh dilewati</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {COMMON_ALLERGIES.map((alg) => {
                      const isSelected = allergies.includes(alg.id);
                      return (
                        <button
                          key={alg.id}
                          type="button"
                          onClick={() => toggleAllergy(alg.id)}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border",
                            isSelected
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
                          )}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                          {alg.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Input Custom Alergi */}
                  <div className="relative">
                    <input
                      type="text"
                      value={customAllergyInput}
                      onChange={(e) => setCustomAllergyInput(e.target.value)}
                      onKeyDown={handleAddCustomAllergy}
                      placeholder="Punya alergi lain? Ketik lalu tekan Enter (misal: Madu, Kiwi)"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  {/* Custom Allergies Selected */}
                  {allergies.filter((a) => !COMMON_ALLERGIES.some((ca) => ca.id === a)).length >
                    0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {allergies
                        .filter((a) => !COMMON_ALLERGIES.some((ca) => ca.id === a))
                        .map((custom) => (
                          <span
                            key={custom}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200"
                          >
                            {custom}
                            <button
                              type="button"
                              onClick={() => toggleAllergy(custom)}
                              className="text-emerald-600 hover:text-emerald-900 ml-0.5"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                    </div>
                  )}
                </div>

                {/* Diet yang Dijalani */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Diet yang Sedang Dijalani <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {DIET_OPTIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setDietType(item.id);
                          if (errors.dietType) setErrors((prev) => ({ ...prev, dietType: "" }));
                        }}
                        className={cn(
                          "p-3 rounded-2xl border text-left transition",
                          dietType === item.id
                            ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100/70",
                        )}
                      >
                        <p className="text-xs font-bold text-slate-900">{item.label}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                  {errors.dietType && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.dietType}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: RINGKASAN & KALKULASI ================= */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Rencana Sehatmu Udah Siap ✨
                </span>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Target Porsi Seimbang Kamu ✨
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Hasil kalkulasi santai khusus buat tubuhmu. Nggak ada hitung gramasi yang bikin
                  stres!
                </p>
              </div>

              {/* 3 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* BMI Card */}
                <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Kondisi Tubuhmu
                    </span>
                    <Scale className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="font-display font-extrabold text-2xl text-slate-900">
                    {bmiData.bmi}
                  </p>
                  <span
                    className={cn(
                      "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                      bmiData.badgeBg,
                    )}
                  >
                    {bmiData.category}
                  </span>
                  <p className="text-[11px] text-slate-500 leading-tight pt-1">{bmiData.advice}</p>
                </div>

                {/* BMR Card */}
                <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Energi Alami Tubuh
                    </span>
                    <Zap className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="font-display font-extrabold text-2xl text-slate-900">
                    {bmrValue} <span className="text-xs font-semibold text-slate-500">kkal</span>
                  </p>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                    Mifflin-St Jeor
                  </span>
                  <p className="text-[11px] text-slate-500 leading-tight pt-1">
                    Kebutuhan kalori minimal tubuhmu setiap hari.
                  </p>
                </div>

                {/* Target Kalori Harian */}
                <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                      Target Porsi Seimbang
                    </span>
                    <Flame className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="font-display font-extrabold text-2xl text-emerald-950">
                    {calorieTarget}{" "}
                    <span className="text-xs font-bold text-emerald-700">kkal / hari</span>
                  </p>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-emerald-800 border border-emerald-300">
                    Makan Enak & Sadar Porsi
                  </span>
                  <p className="text-[11px] text-emerald-800 leading-tight pt-1">
                    Cukup jepret 3 piring makanmu tanpa harus menimbang makanan.
                  </p>
                </div>
              </div>

              {/* Data Summary Box */}
              <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
                <h3 className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-600" />
                  Data Diri & Preferensi Terpilih:
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Nama</span>
                    <span className="font-bold text-slate-800 truncate block">{fullName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Usia & Gender</span>
                    <span className="font-bold text-slate-800 block capitalize">
                      {userAge} thn • {gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tinggi / Berat</span>
                    <span className="font-bold text-slate-800 block">
                      {parsedHeight} cm / {parsedWeight} kg
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Target Berat</span>
                    <span className="font-bold text-emerald-700 block">
                      {parsedTargetWeight} kg{" "}
                      {weightDelta !== 0 && (
                        <span className="text-[10px] text-slate-500">
                          ({weightDelta > 0 ? `-${weightDelta}` : `+${Math.abs(weightDelta)}`} kg)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500">Pantangan Alergi:</span>
                  {allergies.length > 0 ? (
                    allergies.map((a) => (
                      <span
                        key={a}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800 font-semibold"
                      >
                        {a}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic">Tidak ada alergi</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {step === 3 && (
              <button
                type="button"
                onClick={() => {
                  if (validateStep3()) setStep(4);
                }}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-500 hover:text-slate-800 transition"
              >
                Lewati Alergi
              </button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition inline-flex items-center gap-1.5"
              >
                Lanjut
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleFinish}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md transition inline-flex items-center gap-2"
              >
                Mulai Perjalanan Seru Bareng Bestie
                <Sparkles className="w-4 h-4 text-emerald-200" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
