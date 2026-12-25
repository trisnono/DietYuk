import { useState } from "react";
import {
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Scale,
  Check,
  Flame,
  TrendingDown,
  Target,
  Activity,
  Utensils,
} from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { getDayTotalCalories } from "@/services/dietyuk-db";
import { toast } from "sonner";

export function LaporkanTab() {
  const { db, activeDay, recordWeightProgress } = useDietYuk();
  const [activeSubTab, setActiveSubTab] = useState<"kalender" | "berat">("kalender");
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [inputWeight, setInputWeight] = useState(String(db.user.weightKg ?? 60));
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
  const [weightNote, setWeightNote] = useState("");
  const [isSubmittingWeight, setIsSubmittingWeight] = useState(false);

  // Month state
  const currentDate = new Date();
  const currentMonthName = currentDate.toLocaleString("id-ID", { month: "short", year: "numeric" });
  const currentDayNum = currentDate.getDate();

  // Completed workouts storage (synchronized with ProgramTab)
  const completedWorkoutDays: number[] = (() => {
    if (typeof window === "undefined") return [1];
    try {
      const saved = localStorage.getItem("dietyuk_completed_workout_days");
      return saved ? JSON.parse(saved) : [1];
    } catch {
      return [1];
    }
  })();

  // Synchronized Real Workout Metrics
  const workoutCount = completedWorkoutDays.length;
  const caloriesBurned = completedWorkoutDays.length * 185; // Rata-rata 185 kcal per sesi
  const activeMinutes = completedWorkoutDays.length * 16; // Rata-rata 16 menit per sesi

  // Weight stats
  const currentWeight = db.user.weightKg ?? 60;
  const targetWeight = db.user.targetWeightKg ?? 52;
  const weightHistory = db.user.weightHistory ?? [];
  const avgWeight =
    weightHistory.length > 0
      ? (
          weightHistory.reduce((acc, curr) => acc + curr.weightKg, 0) / weightHistory.length
        ).toFixed(1)
      : currentWeight.toFixed(1);

  const firstLog = weightHistory[0];
  const lastLog = weightHistory[weightHistory.length - 1];
  const weightDelta =
    weightHistory.length > 1 && firstLog && lastLog
      ? (lastLog.weightKg - firstLog.weightKg).toFixed(1)
      : currentWeight - targetWeight > 0
        ? `-${(currentWeight - targetWeight).toFixed(1)} target`
        : "0.0";

  // Calorie Deficit Calculation (Dinamis dari makanan yang dicatat hari ini)
  const isTodayWorkoutDone = completedWorkoutDays.includes(activeDay.dayNumber);
  const todayBurnKcal = isTodayWorkoutDone ? 210 : 0;
  const dailyTargetCalories = db.user.dailyCalorieTarget ?? 1500;
  const loggedCaloriesToday = getDayTotalCalories(activeDay);
  const netCaloriesToday = loggedCaloriesToday - todayBurnKcal;
  const isDeficitAchieved = loggedCaloriesToday > 0 && netCaloriesToday <= dailyTargetCalories;

  // Days of month generator
  const daysInMonth = 30; // standard 30-day program view
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleSaveWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(inputWeight);
    if (isNaN(val) || val <= 20 || val >= 300) {
      toast.error("Masukkan angka berat badan yang valid (20 - 300 kg)");
      return;
    }

    const weightInKg = weightUnit === "lbs" ? val * 0.453592 : val;

    try {
      setIsSubmittingWeight(true);
      await recordWeightProgress(weightInKg, weightNote.trim() || undefined);
      toast.success("Catatan berat badan berhasil disimpan! 🎯");
      setShowWeightModal(false);
      setWeightNote("");
    } catch {
      toast.error("Gagal menyimpan berat badan");
    } finally {
      setIsSubmittingWeight(false);
    }
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in duration-300">
      {/* Dark Slate Top Header */}
      <div className="relative overflow-hidden rounded-3xl bg-[#172033] text-white p-5 pt-6 shadow-md border border-slate-800">
        <div className="relative z-10 max-w-[65%] space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
            Laporan & Progres
          </h1>

          {/* Sub-tabs: Kalender vs Berat */}
          <div className="flex items-center gap-6 pt-1">
            <button
              onClick={() => setActiveSubTab("kalender")}
              className={`text-sm font-bold pb-1 transition relative ${
                activeSubTab === "kalender" ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Kalender Latihan
              {activeSubTab === "kalender" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F5C24D] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveSubTab("berat")}
              className={`text-sm font-bold pb-1 transition relative ${
                activeSubTab === "berat" ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Berat Badan
              {activeSubTab === "berat" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F5C24D] rounded-full" />
              )}
            </button>
          </div>
        </div>

        {/* Decorative Fitness Silhouette */}
        <div className="absolute right-0 top-0 bottom-0 w-[40%] pointer-events-none flex items-center justify-end">
          <img
            src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80"
            alt="Fitness illustration"
            className="w-full h-full object-cover object-center rounded-l-full opacity-80"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        </div>
      </div>

      {/* Floating 3-Metric Summary Card (Synchronized with Workout Data) */}
      <div className="rounded-2xl bg-white border border-[#EBEBEB] p-4 shadow-sm grid grid-cols-3 divide-x divide-neutral-100 text-center">
        <div className="px-2 space-y-0.5">
          <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-400 font-medium">
            <Activity className="w-3.5 h-3.5 text-indigo-500" />
            <span>Sesi Latihan</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1A1A1A]">
            {workoutCount} <span className="text-xs font-normal text-neutral-400">/30</span>
          </p>
        </div>
        <div className="px-2 space-y-0.5">
          <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-400 font-medium">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>Kalori Terbakar</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-orange-600">
            {caloriesBurned} <span className="text-xs font-normal text-neutral-400">kcal</span>
          </p>
        </div>
        <div className="px-2 space-y-0.5">
          <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-400 font-medium">
            <Scale className="w-3.5 h-3.5 text-emerald-500" />
            <span>Waktu Aktif</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#1A1A1A]">
            {activeMinutes} <span className="text-xs font-normal text-neutral-400">mnt</span>
          </p>
        </div>
      </div>

      {/* Net Calorie Deficit Card */}
      <div className="rounded-3xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/70 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white grid place-items-center">
              <Flame className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-neutral-900">
                Kalkulator Defisit Kalori Hari Ini
              </h3>
              <p className="text-[11px] text-neutral-500">
                Kunci penurunan berat badan: Kalori Masuk - Kalori Olahraga
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
              loggedCaloriesToday === 0
                ? "bg-neutral-100 text-neutral-600"
                : isDeficitAchieved
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
            }`}
          >
            {loggedCaloriesToday === 0
              ? "Belum Catat Makan"
              : isDeficitAchieved
                ? "Defisit Terjaga ✅"
                : "Perlu Tambah Kardio"}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-white/80 p-2.5 rounded-2xl border border-orange-100">
            <span className="text-[10px] text-neutral-400 block">Asupan Makanan</span>
            <span className="font-extrabold text-neutral-800">
              {loggedCaloriesToday > 0 ? `${loggedCaloriesToday} kcal` : "0 kcal"}
            </span>
          </div>
          <div className="bg-white/80 p-2.5 rounded-2xl border border-orange-100">
            <span className="text-[10px] text-orange-600 block">Bakar Olahraga</span>
            <span className="font-extrabold text-orange-600">-{todayBurnKcal} kcal</span>
          </div>
          <div className="bg-white/80 p-2.5 rounded-2xl border border-emerald-100">
            <span className="text-[10px] text-emerald-700 block">Kalori Bersih</span>
            <span className="font-extrabold text-emerald-700">
              {loggedCaloriesToday > 0 ? `${netCaloriesToday} kcal` : `-${todayBurnKcal} kcal`}
            </span>
          </div>
        </div>
        <p className="text-[11px] text-neutral-500">
          Target harianmu: <strong className="text-neutral-800">{dailyTargetCalories} kcal</strong>.{" "}
          {loggedCaloriesToday === 0
            ? "Catat foto makanan di Program 30H agar hitungan defisit akurat."
            : `Sisa jatah kalori hari ini: ${Math.max(0, dailyTargetCalories - netCaloriesToday)} kcal.`}
        </p>
      </div>

      {/* View: Kalender Latihan */}
      {activeSubTab === "kalender" && (
        <div className="rounded-3xl bg-white border border-[#EBEBEB] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#1A1A1A] font-display">
              Riwayat 30 Hari Olahraga • {currentMonthName}
            </h3>
            <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              ● Titik Hijau = Latihan Selesai
            </span>
          </div>

          {/* Days of week header */}
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-neutral-400">
            <span>Min</span>
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
          </div>

          {/* Calendar Grid with Workout Completion Dots */}
          <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center">
            {daysArray.map((dayNum) => {
              const isToday = dayNum === currentDayNum;
              const isWorkoutDone = completedWorkoutDays.includes(dayNum);

              return (
                <div key={dayNum} className="flex flex-col items-center justify-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition ${
                      isToday
                        ? "bg-[#1A1A1A] text-white font-bold shadow-md"
                        : isWorkoutDone
                          ? "bg-emerald-100 text-emerald-800 font-bold"
                          : "text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {dayNum}
                  </div>
                  {isWorkoutDone && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shadow-2xs" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weight Section (Visible in both or prominent in berat tab) */}
      <div className="rounded-3xl bg-white border border-[#EBEBEB] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#1A1A1A] flex items-center gap-1.5 font-display">
              <Scale className="w-4 h-4 text-emerald-600" />
              <span>Target Berat Badan</span>
              <span className="text-xs text-neutral-400 font-normal">({weightUnit})</span>
            </h3>
            <p className="text-xs text-neutral-400">
              Target Ideal: <strong>{targetWeight} kg</strong> (Sisa{" "}
              {(currentWeight - targetWeight).toFixed(1)} kg lagi)
            </p>
          </div>
          <button
            onClick={() => setShowWeightModal(true)}
            className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center gap-1 transition active:scale-95"
            title="Catat Berat"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Catat BB</span>
          </button>
        </div>

        {/* Target Progress Bar */}
        <div className="space-y-1.5 bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
          <div className="flex items-center justify-between text-xs text-neutral-600">
            <span>
              Saat Ini: <strong>{currentWeight.toFixed(1)} kg</strong>
            </span>
            <span>
              Target: <strong>{targetWeight} kg</strong>
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(15, Math.round((1 - (currentWeight - targetWeight) / 10) * 100)))}%`,
              }}
            />
          </div>
        </div>

        {/* 3 Metrics: Saat ini, Perubahan, Rata-rata */}
        <div className="grid grid-cols-3 divide-x divide-neutral-100 text-center pt-1">
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">Saat ini</p>
            <p className="text-lg sm:text-xl font-black text-[#1A1A1A] mt-0.5">
              {currentWeight.toFixed(1)}
            </p>
          </div>
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">Perubahan</p>
            <p className="text-lg sm:text-xl font-black text-emerald-600 mt-0.5">{weightDelta}</p>
          </div>
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">Rata-rata</p>
            <p className="text-lg sm:text-xl font-black text-[#1A1A1A] mt-0.5">{avgWeight}</p>
          </div>
        </div>
      </div>

      {/* Modal: Input Berat Badan */}
      {showWeightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Catat Berat Badan</h3>
              <button
                onClick={() => setShowWeightModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-500">Berat Badan</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={inputWeight}
                    onChange={(e) => setInputWeight(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-2xl border border-neutral-200 text-lg font-black outline-hidden focus:border-neutral-900"
                    placeholder="Contoh: 58.5"
                    autoFocus
                  />
                  <div className="flex rounded-2xl bg-neutral-100 p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setWeightUnit("kg")}
                      className={`px-3 py-1.5 rounded-xl transition ${
                        weightUnit === "kg" ? "bg-white text-black shadow-xs" : "text-neutral-500"
                      }`}
                    >
                      kg
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeightUnit("lbs")}
                      className={`px-3 py-1.5 rounded-xl transition ${
                        weightUnit === "lbs" ? "bg-white text-black shadow-xs" : "text-neutral-500"
                      }`}
                    >
                      lbs
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-500">Catatan (Opsional)</label>
                <input
                  type="text"
                  value={weightNote}
                  onChange={(e) => setWeightNote(e.target.value)}
                  placeholder="Misal: Ditimbang pagi hari sebelum sarapan"
                  className="w-full px-4 py-2.5 rounded-2xl border border-neutral-200 text-xs font-medium outline-hidden focus:border-neutral-900"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingWeight}
                className="w-full py-3 rounded-2xl bg-[#1A1A1A] hover:bg-neutral-800 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
              >
                {isSubmittingWeight ? "Menyimpan..." : "Simpan Catatan Berat"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
