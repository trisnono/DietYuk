import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Scale,
  Sparkles,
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
  { id: "Kacang", label: "Kacang" },
  { id: "Seafood", label: "Seafood / Udang" },
  { id: "Susu", label: "Susu Sapi / Laktosa" },
  { id: "Telur", label: "Telur" },
  { id: "Gluten", label: "Gluten / Gandum" },
  { id: "Kedelai", label: "Kedelai" },
  { id: "Ikan", label: "Ikan Laut" },
];

const DIET_OPTIONS: Array<{ id: DietType; label: string; desc: string }> = [
  {
    id: "tidak_ada",
    label: "Bebas / Masakan Rumahan",
    desc: "Makan apa saja porsi terkontrol, tanpa pantangan khusus.",
  },
  {
    id: "vegetarian",
    label: "Vegetarian",
    desc: "Bebas daging hewani, tetap konsumsi telur / susu nabati.",
  },
  {
    id: "vegan",
    label: "Vegan",
    desc: "100% bahan nabati tanpa produk turunan hewani.",
  },
  {
    id: "keto",
    label: "Ketogenik",
    desc: "Tinggi lemak sehat, moderat protein, sangat rendah karbohidrat.",
  },
  {
    id: "low_carb",
    label: "Low Carb",
    desc: "Membatasi nasi dan gula olahan untuk menjaga kestabilan energi.",
  },
  {
    id: "intermittent_fasting",
    label: "Intermittent Fasting",
    desc: "Pola jendela makan teratur (misal 16:8 atau 14:10).",
  },
];

export function OnboardingView({ onDone }: OnboardingViewProps) {
  const { db, completeOnboarding, skipOnboarding } = useDietYuk();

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

  // Validation
  interface OnboardingErrors {
    fullName?: string;
    birthDate?: string;
    gender?: string;
    heightCm?: string;
    weightKg?: string;
    targetWeightKg?: string;
    activityLevel?: string;
    goal?: string;
    dietType?: string;
  }
  const [errors, setErrors] = useState<OnboardingErrors>({});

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

  const validateStep1 = () => {
    const errs: OnboardingErrors = {};
    if (!fullName.trim()) errs.fullName = "Nama lengkap wajib diisi.";
    if (!birthDate) {
      errs.birthDate = "Tanggal lahir wajib diisi.";
    } else {
      const age = calculateAge(birthDate);
      if (age < 12 || age > 95) errs.birthDate = "Usia harus antara 12 hingga 95 tahun.";
    }
    if (!gender) errs.gender = "Pilih jenis kelamin kamu.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: OnboardingErrors = {};
    if (!parsedHeight || parsedHeight < 100 || parsedHeight > 250) {
      errs.heightCm = "Tinggi badan valid: 100 - 250 cm.";
    }
    if (!parsedWeight || parsedWeight < 30 || parsedWeight > 250) {
      errs.weightKg = "Berat badan valid: 30 - 250 kg.";
    }
    if (!parsedTargetWeight || parsedTargetWeight < 30 || parsedTargetWeight > 250) {
      errs.targetWeightKg = "Berat target valid: 30 - 250 kg.";
    }
    if (!activityLevel) errs.activityLevel = "Pilih level aktivitas harianmu.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: OnboardingErrors = {};
    if (!goal) errs.goal = "Pilih tujuan utama kesehatanmu.";
    if (!dietType) errs.dietType = "Pilih pola diet yang kamu jalani.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
    else if (step === 3 && validateStep3()) setStep(4);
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

  const handleSkip = () => {
    const trimmedName = fullName.trim();
    skipOnboarding(
      trimmedName
        ? {
            fullName: trimmedName,
            name: trimmedName.split(" ")[0] || trimmedName,
          }
        : undefined,
    );
    onDone?.();
  };

  const progressPercent = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 100;

  return (
    <div className="min-h-dvh bg-white flex items-center justify-center p-4 sm:p-8 text-[#1A1A1A]">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-[#EDEDED] overflow-hidden">
        {/* Top Progress Header */}
        <div className="p-6 border-b border-[#EDEDED]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h1 className="font-display font-bold text-base sm:text-lg text-[#1A1A1A] leading-tight">
                Profil Kesehatan DietYuk
              </h1>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Langkah {step} dari 4: {step === 1 && "Data Diri"}
                {step === 2 && "Data Tubuh"}
                {step === 3 && "Tujuan & Preferensi"}
                {step === 4 && "Ringkasan Rencana"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-medium text-[#8A8A8A] hover:text-[#1A1A1A] px-2.5 py-1 rounded-lg border border-transparent hover:border-[#EDEDED] transition"
              >
                Lewati
              </button>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                {progressPercent}%
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#EDEDED] overflow-hidden">
            <div
              className="h-full bg-[#5A8F6E] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6 sm:p-8">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
                  Halo! Kenalan Dulu Yuk
                </h2>
                <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">
                  Masukkan informasi dasar agar aplikasi dapat mendampingi pola makanmu dengan
                  tepat.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Nama Lengkap <span className="text-[#5A8F6E]">*</span>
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
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-[#1A1A1A] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="birthDate"
                      className="block text-xs font-semibold text-[#1A1A1A]"
                    >
                      Tanggal Lahir <span className="text-[#5A8F6E]">*</span>
                    </label>
                    {birthDate && (
                      <span className="text-xs text-[#8A8A8A]">Usia: {userAge} tahun</span>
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
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                  {errors.birthDate && (
                    <p className="mt-1.5 text-xs text-[#1A1A1A] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.birthDate}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-2">
                    Jenis Kelamin <span className="text-[#5A8F6E]">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setGender("perempuan");
                        if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
                      }}
                      className={cn(
                        "p-4 rounded-xl border text-left transition flex items-center gap-3",
                        gender === "perempuan"
                          ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                          : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                      )}
                    >
                      <User className="w-4 h-4" />
                      <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Perempuan</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGender("laki-laki");
                        if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
                      }}
                      className={cn(
                        "p-4 rounded-xl border text-left transition flex items-center gap-3",
                        gender === "laki-laki"
                          ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                          : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                      )}
                    >
                      <User className="w-4 h-4" />
                      <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Laki-laki</p>
                      </div>
                    </button>
                  </div>
                  {errors.gender && (
                    <p className="mt-1.5 text-xs text-[#1A1A1A] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.gender}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
                  Data Tubuh & Aktivitas
                </h2>
                <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">
                  Digunakan untuk menghitung BMR dan kebutuhan kalori harianmu.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="heightCm"
                      className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                    >
                      Tinggi Badan (cm) <span className="text-[#5A8F6E]">*</span>
                    </label>
                    <input
                      id="heightCm"
                      type="number"
                      value={heightCm}
                      onChange={(e) => {
                        setHeightCm(e.target.value);
                        if (errors.heightCm) setErrors((prev) => ({ ...prev, heightCm: "" }));
                      }}
                      placeholder="160"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                    {errors.heightCm && (
                      <p className="mt-1 text-xs text-[#1A1A1A]">{errors.heightCm}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="weightKg"
                      className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                    >
                      Berat Saat Ini (kg) <span className="text-[#5A8F6E]">*</span>
                    </label>
                    <input
                      id="weightKg"
                      type="number"
                      step="0.1"
                      value={weightKg}
                      onChange={(e) => {
                        setWeightKg(e.target.value);
                        if (errors.weightKg) setErrors((prev) => ({ ...prev, weightKg: "" }));
                      }}
                      placeholder="58"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                    {errors.weightKg && (
                      <p className="mt-1 text-xs text-[#1A1A1A]">{errors.weightKg}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="targetWeightKg"
                      className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                    >
                      Target Berat (kg) <span className="text-[#5A8F6E]">*</span>
                    </label>
                    <input
                      id="targetWeightKg"
                      type="number"
                      step="0.1"
                      value={targetWeightKg}
                      onChange={(e) => {
                        setTargetWeightKg(e.target.value);
                        if (errors.targetWeightKg)
                          setErrors((prev) => ({ ...prev, targetWeightKg: "" }));
                      }}
                      placeholder="52"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                    {errors.targetWeightKg && (
                      <p className="mt-1 text-xs text-[#1A1A1A]">{errors.targetWeightKg}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-2">
                    Level Aktivitas Harian <span className="text-[#5A8F6E]">*</span>
                  </label>
                  <div className="space-y-2">
                    {[
                      {
                        id: "jarang_bergerak" as ActivityLevel,
                        title: "Jarang Bergerak",
                        desc: "Mayoritas duduk atau bekerja di depan komputer.",
                      },
                      {
                        id: "cukup_aktif" as ActivityLevel,
                        title: "Cukup Aktif",
                        desc: "Jalan kaki harian atau olahraga ringan 2-4 kali seminggu.",
                      },
                      {
                        id: "sangat_aktif" as ActivityLevel,
                        title: "Sangat Aktif",
                        desc: "Bekerja fisik berat atau berolahraga intens 5+ kali seminggu.",
                      },
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => {
                          setActivityLevel(lvl.id);
                          if (errors.activityLevel)
                            setErrors((prev) => ({ ...prev, activityLevel: "" }));
                        }}
                        className={cn(
                          "w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between",
                          activityLevel === lvl.id
                            ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                            : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                        )}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1A1A1A]">{lvl.title}</p>
                          <p className="text-[11px] text-[#8A8A8A] mt-0.5">{lvl.desc}</p>
                        </div>
                        {activityLevel === lvl.id && (
                          <Check className="w-4 h-4 text-[#5A8F6E] stroke-[2.5]" />
                        )}
                      </button>
                    ))}
                  </div>
                  {errors.activityLevel && (
                    <p className="mt-1.5 text-xs text-[#1A1A1A]">{errors.activityLevel}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
                  Tujuan & Preferensi
                </h2>
                <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">
                  Pilih target utama dan pantangan makanan jika ada.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-2">
                    Tujuan Utama <span className="text-[#5A8F6E]">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { id: "turun_berat" as HealthGoal, label: "Turun Berat Badan" },
                      { id: "jaga_berat" as HealthGoal, label: "Jaga Berat Ideal" },
                      { id: "naik_berat" as HealthGoal, label: "Naik Berat Badan" },
                      { id: "hidup_sehat" as HealthGoal, label: "Hidup Sehat & Bugar" },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setGoal(g.id);
                          if (errors.goal) setErrors((prev) => ({ ...prev, goal: "" }));
                        }}
                        className={cn(
                          "p-3 rounded-xl border text-left transition flex items-center justify-between",
                          goal === g.id
                            ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                            : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                        )}
                      >
                        <span className="text-xs font-semibold text-[#1A1A1A]">{g.label}</span>
                        {goal === g.id && <Check className="w-4 h-4 text-[#5A8F6E] stroke-[2.5]" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-2">
                    Pantangan Alergi (Boleh lewati jika tidak ada)
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {COMMON_ALLERGIES.map((alg) => {
                      const sel = allergies.includes(alg.id);
                      return (
                        <button
                          key={alg.id}
                          type="button"
                          onClick={() => toggleAllergy(alg.id)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-medium border transition",
                            sel
                              ? "bg-[#5A8F6E] text-white border-[#5A8F6E]"
                              : "bg-white text-[#1A1A1A] border-[#EDEDED] hover:border-[#8A8A8A]",
                          )}
                        >
                          {alg.label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={customAllergyInput}
                    onChange={(e) => setCustomAllergyInput(e.target.value)}
                    onKeyDown={handleAddCustomAllergy}
                    placeholder="Ketik alergi lain lalu tekan Enter..."
                    className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-2">
                    Pola Diet yang Dijalani <span className="text-[#5A8F6E]">*</span>
                  </label>
                  <div className="space-y-2">
                    {DIET_OPTIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setDietType(d.id);
                          if (errors.dietType) setErrors((prev) => ({ ...prev, dietType: "" }));
                        }}
                        className={cn(
                          "w-full p-3 rounded-xl border text-left transition flex items-center justify-between",
                          dietType === d.id
                            ? "border-[#5A8F6E] bg-[#5A8F6E]/5 text-[#1A1A1A]"
                            : "border-[#EDEDED] bg-white text-[#8A8A8A] hover:border-[#1A1A1A]",
                        )}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1A1A1A]">{d.label}</p>
                          <p className="text-[11px] text-[#8A8A8A] mt-0.5">{d.desc}</p>
                        </div>
                        {dietType === d.id && (
                          <Check className="w-4 h-4 text-[#5A8F6E] stroke-[2.5]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
                  Ringkasan Rencana Kesehatan
                </h2>
                <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">
                  Berikut perkiraan kebutuhan kalori dan profil tubuh berdasarkan data yang kamu
                  isi.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl border border-[#EDEDED] bg-white space-y-1">
                  <span className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider block">
                    BMI Saat Ini
                  </span>
                  <p className="font-display font-bold text-2xl text-[#1A1A1A]">{bmiData.bmi}</p>
                  <span className="inline-block text-[11px] font-medium text-[#5A8F6E]">
                    {bmiData.category}
                  </span>
                </div>

                <div className="p-4 rounded-xl border border-[#EDEDED] bg-white space-y-1">
                  <span className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider block">
                    BMR (Basal Met.)
                  </span>
                  <p className="font-display font-bold text-2xl text-[#1A1A1A]">
                    {bmrValue} <span className="text-xs font-normal text-[#8A8A8A]">kkal</span>
                  </p>
                  <span className="inline-block text-[11px] font-medium text-[#8A8A8A]">
                    Kebutuhan istirahat
                  </span>
                </div>

                <div className="p-4 rounded-xl border border-[#5A8F6E] bg-white space-y-1">
                  <span className="text-[11px] font-semibold text-[#5A8F6E] uppercase tracking-wider block">
                    Target Kalori
                  </span>
                  <p className="font-display font-bold text-2xl text-[#1A1A1A]">
                    {calorieTarget}{" "}
                    <span className="text-xs font-normal text-[#8A8A8A]">kkal/hari</span>
                  </p>
                  <span className="inline-block text-[11px] font-medium text-[#5A8F6E]">
                    Porsi Seimbang
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#EDEDED] bg-white space-y-2 text-xs">
                <p className="font-semibold text-[#1A1A1A]">Data Ringkas:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[#8A8A8A]">
                  <div>
                    <span>Nama: </span>
                    <b className="text-[#1A1A1A]">{fullName}</b>
                  </div>
                  <div>
                    <span>Usia: </span>
                    <b className="text-[#1A1A1A]">{userAge} thn</b>
                  </div>
                  <div>
                    <span>Tinggi/Berat: </span>
                    <b className="text-[#1A1A1A]">
                      {parsedHeight}cm / {parsedWeight}kg
                    </b>
                  </div>
                  <div>
                    <span>Target: </span>
                    <b className="text-[#5A8F6E]">{parsedTargetWeight} kg</b>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-6 bg-white border-t border-[#EDEDED] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#8A8A8A] hover:text-[#1A1A1A] border border-[#EDEDED] transition inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
              Kembali
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#8A8A8A] hover:text-[#1A1A1A] border border-[#EDEDED] transition inline-flex items-center gap-1.5"
            >
              Lewati untuk Sekarang
            </button>
          )}

          <div className="flex items-center gap-2">
            {step > 1 && step < 4 && (
              <button
                type="button"
                onClick={handleSkip}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-[#8A8A8A] hover:text-[#1A1A1A] transition"
              >
                Lewati
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={() => {
                  if (validateStep3()) setStep(4);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#8A8A8A] hover:text-[#1A1A1A] transition"
              >
                Lewati Alergi
              </button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs transition inline-flex items-center gap-1.5"
              >
                Lanjut
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm transition"
              >
                Mulai Perjalanan Sehat
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
