import { useState, useEffect } from "react";
import { Search, Play, Pause, RotateCcw, X, Flame, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface WorkoutItem {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  calories: number;
  image: string;
  tag: string;
  exercises: { name: string; seconds: number; reps?: string }[];
}

const HERO_WORKOUT: WorkoutItem = {
  id: "hero-perut",
  title: "Singkirkan lemak perut",
  subtitle: "Latihan pembakar lemak perut berintensitas tinggi dengan efek afterburn optimal",
  durationMinutes: 10,
  calories: 125,
  image:
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=500&q=80",
  tag: "Intensif",
  exercises: [
    { name: "Jumping Jacks (Pemanasan)", seconds: 30 },
    { name: "Plank Hold", seconds: 45 },
    { name: "Bicycle Crunches", seconds: 40 },
    { name: "Mountain Climbers", seconds: 40 },
    { name: "Leg Raises", seconds: 35 },
    { name: "Russian Twists", seconds: 40 },
    { name: "Cobra Stretch (Pendinginan)", seconds: 30 },
  ],
};

const POPULAR_WORKOUTS: WorkoutItem[] = [
  {
    id: "pop-hiit",
    title: "HIIT seluruh tubuh",
    subtitle: "Kardio cepat tanpa alat",
    durationMinutes: 15,
    calories: 180,
    image:
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80",
    tag: "Seluruh Tubuh",
    exercises: [
      { name: "High Knees", seconds: 40 },
      { name: "Burpees Pemula", seconds: 30 },
      { name: "Bodyweight Squats", seconds: 45 },
      { name: "Push-ups / Knee Push-ups", seconds: 30 },
      { name: "Shadow Boxing", seconds: 45 },
    ],
  },
  {
    id: "pop-perut",
    title: "Singkirkan lemak perut",
    subtitle: "Fokus otot perut & pinggang",
    durationMinutes: 10,
    calories: 120,
    image:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=400&q=80",
    tag: "Core & Abs",
    exercises: [
      { name: "Plank", seconds: 45 },
      { name: "Crunches", seconds: 40 },
      { name: "Leg Drop", seconds: 35 },
      { name: "Side Plank Kiri", seconds: 30 },
      { name: "Side Plank Kanan", seconds: 30 },
    ],
  },
];

const QUICK_2MIN_WORKOUTS: WorkoutItem[] = [
  {
    id: "quick-kaki",
    title: "Latihan kaki 2 menit",
    subtitle: "Paha kencang & betis ramping",
    durationMinutes: 2,
    calories: 32,
    image:
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=400&q=80",
    tag: "2 Menit",
    exercises: [
      { name: "Sumo Squats", seconds: 40 },
      { name: "Lunges Bergantian", seconds: 40 },
      { name: "Calf Raises", seconds: 40 },
    ],
  },
  {
    id: "quick-bokong",
    title: "Latihan pinggul 2 menit",
    subtitle: "Glute lift & kencangkan pinggul",
    durationMinutes: 2,
    calories: 35,
    image:
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=400&q=80",
    tag: "2 Menit",
    exercises: [
      { name: "Glute Bridges", seconds: 45 },
      { name: "Donkey Kicks Kiri", seconds: 35 },
      { name: "Donkey Kicks Kanan", seconds: 35 },
    ],
  },
];

export function TemukanTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeWorkout, setActiveWorkout] = useState<WorkoutItem | null>(null);

  // Timer runner state
  const [currentExIndex, setCurrentExIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const startWorkout = (workout: WorkoutItem) => {
    setActiveWorkout(workout);
    setCurrentExIndex(0);
    setSecondsLeft(workout.exercises[0]?.seconds ?? 30);
    setIsRunning(true);
    setIsCompleted(false);
  };

  useEffect(() => {
    if (!isRunning || !activeWorkout || isCompleted) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (currentExIndex < activeWorkout.exercises.length - 1) {
            const nextIdx = currentExIndex + 1;
            setCurrentExIndex(nextIdx);
            return activeWorkout.exercises[nextIdx]?.seconds ?? 30;
          } else {
            setIsRunning(false);
            setIsCompleted(true);
            toast.success("Hebat! Latihan berhasil diselesaikan 🎉");
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, activeWorkout, currentExIndex, isCompleted]);

  // Filter based on search query
  const matchesSearch = (w: WorkoutItem) =>
    searchQuery.trim() === "" ||
    w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.subtitle.toLowerCase().includes(searchQuery.toLowerCase());

  const filteredPopular = POPULAR_WORKOUTS.filter(matchesSearch);
  const filteredQuick = QUICK_2MIN_WORKOUTS.filter(matchesSearch);

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="px-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] font-display">
          LATIHAN & WORKOUT
        </h1>
        <p className="text-xs text-neutral-500 font-medium">
          Koleksi sesi pembakar lemak, kardio cepat, dan pengencang otot tanpa alat
        </p>
      </div>

      {/* Search Input Bar (matching screenshot pill) */}
      <div className="relative">
        <Search className="w-5 h-5 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari latihan..."
          className="w-full bg-[#EDEDED]/70 hover:bg-[#EDEDED] focus:bg-white border-transparent focus:border-neutral-300 text-sm font-medium text-[#1A1A1A] placeholder:text-neutral-400 rounded-full pl-11 pr-4 py-3 outline-hidden transition shadow-xs"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Hero Banner: Singkirkan lemak perut (Pastel light cyan/mint card matching screenshot) */}
      {(!searchQuery || matchesSearch(HERO_WORKOUT)) && (
        <div
          onClick={() => startWorkout(HERO_WORKOUT)}
          className="relative overflow-hidden rounded-3xl bg-[#D6F0F2] p-5 sm:p-6 shadow-xs border border-cyan-100 cursor-pointer hover:shadow-md transition active:scale-[0.99] group"
        >
          <div className="relative z-10 max-w-[62%] sm:max-w-[65%] space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#113A3C] leading-tight font-display">
              {HERO_WORKOUT.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#275C5F] line-clamp-2 leading-relaxed">
              {HERO_WORKOUT.subtitle}
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-xs font-bold text-[#113A3C] shadow-xs group-hover:bg-[#113A3C] group-hover:text-white transition">
                <Play className="w-3 h-3 fill-current" />
                <span>Mulai</span>
              </span>
              <span className="text-[11px] font-semibold text-[#275C5F]">
                {HERO_WORKOUT.durationMinutes} menit • {HERO_WORKOUT.calories} kkal
              </span>
            </div>
          </div>

          {/* Fitness Photo on the Right */}
          <div className="absolute right-0 top-0 bottom-0 w-[42%] pointer-events-none flex items-center justify-end">
            <img
              src={HERO_WORKOUT.image}
              alt={HERO_WORKOUT.title}
              className="w-full h-full object-cover object-center rounded-l-full opacity-95 group-hover:scale-105 transition duration-300"
            />
          </div>
        </div>
      )}

      {/* Section: Populer */}
      {filteredPopular.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[#1A1A1A] font-display">Populer</h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {filteredPopular.map((workout) => (
              <div
                key={workout.id}
                onClick={() => startWorkout(workout)}
                className="cursor-pointer group space-y-2"
              >
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/60 shadow-xs group-hover:shadow-md transition">
                  <img
                    src={workout.image}
                    alt={workout.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {workout.durationMinutes} min
                  </div>
                </div>
                <h4 className="text-sm font-bold text-[#1A1A1A] leading-snug group-hover:text-cyan-700 transition">
                  {workout.title}
                </h4>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section: Latihan 2 Menit */}
      {filteredQuick.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[#1A1A1A] font-display">Latihan 2 Menit</h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {filteredQuick.map((workout) => (
              <div
                key={workout.id}
                onClick={() => startWorkout(workout)}
                className="cursor-pointer group space-y-2"
              >
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-pink-50 border border-pink-100 shadow-xs group-hover:shadow-md transition">
                  <img
                    src={workout.image}
                    alt={workout.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />2 min
                  </div>
                </div>
                <h4 className="text-sm font-bold text-[#1A1A1A] leading-snug group-hover:text-pink-700 transition">
                  {workout.title}
                </h4>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Workout Timer Modal */}
      {activeWorkout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-5 text-center">
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-800 bg-cyan-50 px-2.5 py-0.5 rounded-full">
                {activeWorkout.tag}
              </span>
              <button
                onClick={() => {
                  setActiveWorkout(null);
                  setIsRunning(false);
                }}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500 hover:text-black transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isCompleted ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs text-neutral-400">
                    Gerakan {currentExIndex + 1} dari {activeWorkout.exercises.length}
                  </p>
                  <h3 className="text-xl font-extrabold text-[#1A1A1A]">
                    {activeWorkout.exercises[currentExIndex]?.name}
                  </h3>
                </div>

                {/* Big Circular Countdown */}
                <div className="w-36 h-36 mx-auto rounded-full bg-cyan-50 border-4 border-cyan-500/20 grid place-items-center relative">
                  <div className="text-center">
                    <span className="text-4xl font-black text-cyan-800 font-display">
                      {secondsLeft}
                    </span>
                    <span className="block text-[11px] text-cyan-600 font-semibold uppercase">
                      Detik
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setIsRunning(!isRunning)}
                    className="px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-bold flex items-center gap-2 hover:bg-black transition active:scale-95"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-4 h-4" /> Jeda
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" /> Lanjut
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setSecondsLeft(activeWorkout.exercises[currentExIndex]?.seconds ?? 30);
                    }}
                    className="p-2.5 rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition"
                    title="Ulang Gerakan"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-4 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center">
                  <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold text-[#1A1A1A]">Latihan Selesai!</h3>
                  <p className="text-xs text-neutral-500">
                    Kamu baru saja membakar ~{activeWorkout.calories} kkal! Terus pertahankan
                    kebiasaan hebat ini.
                  </p>
                </div>
                <button
                  onClick={() => setActiveWorkout(null)}
                  className="w-full py-3 rounded-2xl bg-[#1A1A1A] text-white text-sm font-bold hover:bg-black transition"
                >
                  Selesai & Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
