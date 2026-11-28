import { useState } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Scale, Check } from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { toast } from "sonner";

export function LaporkanTab() {
  const { db, activeDay, completedMissionsCount, recordWeightProgress } = useDietYuk();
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

  // Metrics
  const workoutCount = completedMissionsCount;
  const caloriesBurned = completedMissionsCount * 350;
  const activeMinutes = completedMissionsCount * 15;

  // Weight stats
  const currentWeight = db.user.weightKg ?? 60;
  const weightHistory = db.user.weightHistory ?? [];
  const avgWeight =
    weightHistory.length > 0
      ? (
          weightHistory.reduce((acc, curr) => acc + curr.weightKg, 0) / weightHistory.length
        ).toFixed(1)
      : currentWeight.toFixed(1);

  const weightDelta =
    weightHistory.length > 1
      ? (weightHistory[weightHistory.length - 1].weightKg - weightHistory[0].weightKg).toFixed(1)
      : "0.0";

  // Days of month generator
  const daysInMonth = 30; // standard 30-day view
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
    <div className="space-y-4 pb-8 animate-in fade-in duration-300">
      {/* Dark Slate Top Header (matching screenshot) */}
      <div className="relative overflow-hidden rounded-3xl bg-[#172033] text-white p-5 pt-6 shadow-md border border-slate-800">
        <div className="relative z-10 max-w-[65%] space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
            Laporkan
          </h1>

          {/* Sub-tabs: Kalender vs berat */}
          <div className="flex items-center gap-6 pt-1">
            <button
              onClick={() => setActiveSubTab("kalender")}
              className={`text-sm font-bold pb-1 transition relative ${
                activeSubTab === "kalender" ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Kalender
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
              berat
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

      {/* Floating 3-Metric Summary Card (White Card with 3 columns matching screenshot) */}
      <div className="rounded-2xl bg-white border border-[#EBEBEB] p-4 shadow-sm grid grid-cols-3 divide-x divide-neutral-100 text-center">
        <div className="px-2">
          <p className="text-[11px] text-neutral-400 font-medium">latihan</p>
          <p className="text-xl sm:text-2xl font-black text-[#1A1A1A] mt-0.5">
            {workoutCount}
          </p>
        </div>
        <div className="px-2">
          <p className="text-[11px] text-neutral-400 font-medium">Kalori</p>
          <p className="text-xl sm:text-2xl font-black text-[#1A1A1A] mt-0.5">
            {caloriesBurned.toFixed(1)}
          </p>
        </div>
        <div className="px-2">
          <p className="text-[11px] text-neutral-400 font-medium">Waktu(menit)</p>
          <p className="text-xl sm:text-2xl font-black text-[#1A1A1A] mt-0.5">
            {activeMinutes}
          </p>
        </div>
      </div>

      {/* View: Kalender */}
      {activeSubTab === "kalender" && (
        <div className="rounded-3xl bg-white border border-[#EBEBEB] p-5 shadow-xs space-y-4">
          {/* Calendar Month Header */}
          <div className="text-center">
            <h3 className="text-base font-extrabold text-[#1A1A1A] font-display">
              {currentMonthName}
            </h3>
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

          {/* Calendar Grid matching screenshot */}
          <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center">
            {daysArray.map((dayNum) => {
              const isToday = dayNum === currentDayNum;
              const isDoneDay = dayNum < activeDay.dayNumber;

              return (
                <div key={dayNum} className="flex flex-col items-center justify-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition ${
                      isToday
                        ? "bg-[#1A1A1A] text-white font-bold shadow-md"
                        : isDoneDay
                        ? "bg-emerald-50 text-emerald-800 font-bold"
                        : "text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {dayNum}
                  </div>
                  {isDoneDay && (
                    <span className="w-1 h-1 rounded-full bg-emerald-500 mt-1" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weight Section (Always visible below or prominent when berat tab active) */}
      <div className="rounded-3xl bg-white border border-[#EBEBEB] p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#1A1A1A] flex items-center gap-1.5 font-display">
            <span>berat</span>
            <span className="text-xs text-neutral-400 font-normal">({weightUnit})</span>
          </h3>
          <button
            onClick={() => setShowWeightModal(true)}
            className="w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 grid place-items-center transition active:scale-95"
            title="Catat Berat"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        {/* 3 Metrics: Saat ini, 30 hari terakhir, Rata-rata */}
        <div className="grid grid-cols-3 divide-x divide-neutral-100 text-center pt-1">
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">Saat ini</p>
            <p className="text-lg sm:text-xl font-black text-[#1A1A1A] mt-0.5">
              {currentWeight.toFixed(1)}
            </p>
          </div>
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">30 hari terakhir</p>
            <p className="text-lg sm:text-xl font-black text-[#1A1A1A] mt-0.5">
              {weightDelta}
            </p>
          </div>
          <div className="px-1">
            <p className="text-[11px] text-neutral-400">Rata-rata</p>
            <p className="text-lg sm:text-xl font-black text-[#1A1A1A] mt-0.5">
              {avgWeight}
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Input Berat Badan */}
      {showWeightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center">
                  <Scale className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A]">Catat Berat Badan</h3>
              </div>
              <button
                onClick={() => setShowWeightModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">
                  Angka Timbangan ({weightUnit})
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={inputWeight}
                    onChange={(e) => setInputWeight(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 text-lg font-bold text-center focus:border-emerald-500 outline-hidden"
                  />
                  <div className="flex rounded-xl border border-neutral-200 overflow-hidden text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setWeightUnit("kg")}
                      className={`px-3 py-2 ${
                        weightUnit === "kg" ? "bg-emerald-600 text-white" : "bg-neutral-50 text-neutral-600"
                      }`}
                    >
                      KG
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeightUnit("lbs")}
                      className={`px-3 py-2 ${
                        weightUnit === "lbs" ? "bg-emerald-600 text-white" : "bg-neutral-50 text-neutral-600"
                      }`}
                    >
                      LBS
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">
                  Catatan Singkat (opsional)
                </label>
                <input
                  type="text"
                  placeholder="Misal: Timbang pagi setelah buang air"
                  value={weightNote}
                  onChange={(e) => setWeightNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:border-emerald-500 outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingWeight}
                className="w-full py-3 rounded-2xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-bold shadow-md transition disabled:opacity-50"
              >
                {isSubmittingWeight ? "Menyimpan..." : "Simpan Berat Badan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
