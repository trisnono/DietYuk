import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Crown,
  Play,
  Pause,
  Check,
  Coffee,
  X,
  Flame,
  Clock,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Dumbbell,
  ExternalLink,
  HeartPulse,
  Trophy,
  Activity,
  CheckCircle2,
  Utensils,
  Volume2,
  VolumeX,
  Shield,
  ShieldCheck,
  FastForward,
  Lock,
} from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { getNextUnlockedWorkoutDay, isWorkoutDayLocked } from "@/services/dietyuk-db";
import { TodayMealTracker } from "@/components/track/TodayMealTracker";
import { playWorkoutAudio } from "@/lib/workout-sound";
import { ExerciseSimulationPlayer } from "./ExerciseSimulationPlayer";
import { CheckoutModal } from "@/components/bestie/CheckoutModal";
import { toast } from "sonner";

interface ExerciseStep {
  name: string;
  seconds: number;
  guide: string;
}

interface WorkoutDayPlan {
  day: number;
  title: string;
  focus: string;
  durationMinutes: number;
  calories: number;
  isRest: boolean;
  exercises: ExerciseStep[];
}

// 30 Hari Kurikulum Diet Olahraga Terstruktur untuk Menurunkan Berat Badan
const WORKOUT_PLANS: WorkoutDayPlan[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const isRest = day % 4 === 0;

  if (isRest) {
    return {
      day,
      title: "Pemulihan Aktif & Peregangan Otot",
      focus: "Relaksasi sendi, de-stress, dan hidrasi 2.5 liter",
      durationMinutes: 12,
      calories: 85,
      isRest: true,
      exercises: [
        {
          name: "Peregangan Leher & Bahu",
          seconds: 35,
          guide: "Putar bahu perlahan, tarik napas dalam",
        },
        { name: "Cat-Cow Stretch", seconds: 45, guide: "Lengkungkan dan ratakan punggung ritmis" },
        {
          name: "Child's Pose",
          seconds: 50,
          guide: "Tumpukan pinggul di tumit, rilekskan tulang belakang",
        },
        {
          name: "Hamstring Standing Stretch",
          seconds: 40,
          guide: "Luruskan satu kaki ke depan, condongkan dada",
        },
        {
          name: "Pernapasan Diafragma Dalam",
          seconds: 60,
          guide: "Tarik napas 4 detik, hembuskan 6 detik",
        },
      ],
    };
  }

  // Fokus bergantian untuk membakar lemak & mengencangkan tubuh
  const focusCycle = day % 3;
  if (focusCycle === 1) {
    return {
      day,
      title:
        day === 1
          ? "Full Body Fat Burn Kickoff"
          : `HIIT Pembakar Lemak Tubuh (Fase ${Math.ceil(day / 3)})`,
      focus: "Kardio pembakar kalori tinggi & percepat metabolisme",
      durationMinutes: 16 + (day % 4),
      calories: 180 + (day % 5) * 15,
      isRest: false,
      exercises: [
        {
          name: "Jumping Jacks (Pemanasan)",
          seconds: 35,
          guide: "Buka tutup kaki dan tangan dengan ritme stabil",
        },
        {
          name: "High Knees",
          seconds: 40,
          guide: "Angkat lutut setinggi pinggang, ayunkan tangan",
        },
        {
          name: "Bodyweight Squats",
          seconds: 45,
          guide: "Dorong pinggul ke belakang, dada tetap tegak",
        },
        {
          name: "Mountain Climbers",
          seconds: 40,
          guide: "Tarik lutut ke arah dada secepat mungkin",
        },
        {
          name: "Burpees Pemula",
          seconds: 35,
          guide: "Turun tangan ke lantai, langkahkan kaki, berdiri tegak",
        },
        {
          name: "Plank Hold",
          seconds: 45,
          guide: "Kencangkan perut dan pantat, tubuh lurus satu garis",
        },
        {
          name: "Pendinginan & Tarik Napas",
          seconds: 35,
          guide: "Regangkan kedua paha dan atur detak jantung",
        },
      ],
    };
  } else if (focusCycle === 2) {
    return {
      day,
      title: `Kikis Lemak Perut & Core Ramping (Hari ${day})`,
      focus: "Membakar lemak visceral di area lingkar pinggang",
      durationMinutes: 15 + (day % 3),
      calories: 165 + (day % 4) * 15,
      isRest: false,
      exercises: [
        {
          name: "Arm Circles & Torso Twists",
          seconds: 35,
          guide: "Putar badan santai untuk menghangatkan pinggang",
        },
        {
          name: "Bicycle Crunches",
          seconds: 40,
          guide: "Siku kanan ke lutut kiri bergantian, perut terkunci",
        },
        {
          name: "Russian Twists",
          seconds: 40,
          guide: "Duduk condong 45 derajat, putar bahu kiri kanan",
        },
        {
          name: "Leg Raises",
          seconds: 35,
          guide: "Angkat kaki lurus ke atas tanpa punggung melengkung",
        },
        {
          name: "Plank Hip Dips",
          seconds: 40,
          guide: "Dari posisi plank, sentuhkan pinggul ke kanan dan kiri",
        },
        {
          name: "Cobra Stretch",
          seconds: 40,
          guide: "Angkat dada dari matras, rasakan regangan di perut",
        },
      ],
    };
  } else {
    return {
      day,
      title: `Pengencangan Paha, Kaki & Pinggul (Hari ${day})`,
      focus: "Membakar kalori melalui aktivasi otot besar tubuh bawah",
      durationMinutes: 18,
      calories: 195 + (day % 3) * 15,
      isRest: false,
      exercises: [
        {
          name: "Jogging di Tempat",
          seconds: 40,
          guide: "Lari santai di tempat untuk melumasi sendi lutut",
        },
        {
          name: "Sumo Squats",
          seconds: 45,
          guide: "Buka kaki lebar, ujung kaki mengarah keluar 45 derajat",
        },
        {
          name: "Alternating Lunges",
          seconds: 40,
          guide: "Langkah ke depan, turunkan lutut belakang 90 derajat",
        },
        {
          name: "Glute Bridges",
          seconds: 45,
          guide: "Angkat pinggul ke atas, remas pantat di titik tertinggi",
        },
        {
          name: "Calf Raises",
          seconds: 40,
          guide: "Jinjitkan tumit setinggi mungkin, tahan 1 detik",
        },
        { name: "Quad Stretch", seconds: 40, guide: "Tarik tumit ke belakang mendekati pinggul" },
      ],
    };
  }
});

interface ProgramTabProps {
  onGoToTrack?: () => void;
  onGoToSaya?: () => void;
  onGoToLatihan?: () => void;
}

export function ProgramTab({ onGoToTrack, onGoToSaya, onGoToLatihan }: ProgramTabProps) {
  const navigate = useNavigate();
  const {
    db,
    authUser,
    activeDay,
    progressRatioLabel,
    completedWorkoutDays,
    markWorkoutDayCompleted,
    resetWorkoutDays,
  } = useDietYuk();
  const [selectedDayPlan, setSelectedDayPlan] = useState<WorkoutDayPlan | null>(null);
  const [previewExerciseIndex, setPreviewExerciseIndex] = useState<number | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showNutritionSection, setShowNutritionSection] = useState(false);
  const [showCompletedDays, setShowCompletedDays] = useState(false);
  const [selectedPlanCycle, setSelectedPlanCycle] = useState<"monthly" | "quarterly">("quarterly");

  const markWorkoutCompleted = (day: number) => {
    markWorkoutDayCompleted(day);
  };

  const resetWorkoutCycle = () => {
    resetWorkoutDays();
    setShowCompletedDays(false);
    toast.success("Siklus baru dimulai dari Hari 1!");
  };

  // Workout Player State & Audio / Rest Intervals
  const [playingWorkout, setPlayingWorkout] = useState<WorkoutDayPlan | null>(null);
  const [currentExIndex, setCurrentExIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isLowImpact, setIsLowImpact] = useState(false);
  const [workoutFinishedCelebration, setWorkoutFinishedCelebration] =
    useState<WorkoutDayPlan | null>(null);

  const REST_DURATION = 15; // 15 detik jeda istirahat antar gerakan

  const nextUnlockedDay = getNextUnlockedWorkoutDay(completedWorkoutDays, WORKOUT_PLANS.length);

  const startWorkoutPlayer = (plan: WorkoutDayPlan) => {
    if (isWorkoutDayLocked(plan.day, completedWorkoutDays, WORKOUT_PLANS.length)) {
      toast.info(
        `Selesaikan Hari ${nextUnlockedDay} terlebih dahulu sebelum lanjut ke Hari ${plan.day}.`,
      );
      return;
    }
    setSelectedDayPlan(null);
    setPlayingWorkout(plan);
    setCurrentExIndex(0);
    setIsResting(false);
    setSecondsLeft(plan.exercises[0]?.seconds || 30);
    setIsTimerRunning(true);
    if (soundEnabled) playWorkoutAudio("start");
  };

  const skipRest = () => {
    if (!playingWorkout || !isResting) return;
    const nextIdx = currentExIndex + 1;
    if (nextIdx < playingWorkout.exercises.length) {
      setIsResting(false);
      setCurrentExIndex(nextIdx);
      setSecondsLeft(playingWorkout.exercises[nextIdx]?.seconds ?? 30);
      if (soundEnabled) playWorkoutAudio("start");
    }
  };

  useEffect(() => {
    if (!isTimerRunning || !playingWorkout) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        // Countdown sound for last 3 seconds
        if ((prev === 3 || prev === 2 || prev === 1) && soundEnabled) {
          playWorkoutAudio("countdown");
        }

        if (prev <= 1) {
          // If we are currently in rest mode, transition to next exercise
          if (isResting) {
            const nextIdx = currentExIndex + 1;
            if (nextIdx < playingWorkout.exercises.length) {
              setIsResting(false);
              setCurrentExIndex(nextIdx);
              if (soundEnabled) playWorkoutAudio("start");
              return playingWorkout.exercises[nextIdx]?.seconds ?? 30;
            }
          }

          // If we just finished an exercise
          if (!isResting) {
            // Check if there are more exercises ahead
            if (currentExIndex < playingWorkout.exercises.length - 1) {
              // Trigger 15-second rest
              setIsResting(true);
              if (soundEnabled) playWorkoutAudio("rest");
              return REST_DURATION;
            } else {
              // Workout finished completely!
              setIsTimerRunning(false);
              const finishedPlan = playingWorkout;
              setPlayingWorkout(null);
              markWorkoutCompleted(finishedPlan.day);
              setWorkoutFinishedCelebration(finishedPlan);
              if (soundEnabled) playWorkoutAudio("finish");
              toast.success(`Selamat! Latihan Hari ${finishedPlan.day} berhasil diselesaikan 🎉`);
              return 0;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning, playingWorkout, currentExIndex, isResting, soundEnabled]);

  const activeDayNumber = activeDay?.dayNumber ?? 1;
  const activeTodayPlan = WORKOUT_PLANS[activeDayNumber - 1] ??
    WORKOUT_PLANS[0] ?? {
      day: 1,
      title: "Full Body Fat Burn Kickoff",
      focus: "Kardio pembakar kalori tinggi",
      durationMinutes: 15,
      calories: 180,
      isRest: false,
      exercises: [],
    };
  const isTodayWorkoutDone = (completedWorkoutDays || []).includes(activeTodayPlan.day);

  // Total stats
  const totalBurnedCalories = (completedWorkoutDays || []).reduce((sum, day) => {
    const plan = WORKOUT_PLANS[day - 1];
    return sum + (plan ? plan.calories : 0);
  }, 0);

  const totalWorkoutMinutes = (completedWorkoutDays || []).reduce((sum, day) => {
    const plan = WORKOUT_PLANS[day - 1];
    return sum + (plan ? plan.durationMinutes : 0);
  }, 0);

  const completionPercentage = Math.round(((completedWorkoutDays || []).length / 30) * 100);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Header: PROGRAM DIET OLAHRAGA + PRO Badge */}
      <div className="flex flex-col gap-3 rounded-2xl bg-[#5A8F6E]/5 border border-[#5A8F6E]/20 p-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[11px] font-bold mb-1">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>Fokus Penurunan Lemak</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] font-display">
            PROGRAM DIET OLAHRAGA
          </h1>
          <p className="text-xs text-neutral-500 font-medium">
            30 Hari Latihan Kardio & Defisit Kalori Penurun Berat Badan
          </p>
        </div>

        <div className="flex flex-col items-start gap-2">
          <button
            onClick={() => setShowPromoModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E] border border-[#5A8F6E]/20 text-xs font-bold tracking-wide hover:bg-[#5A8F6E]/15 active:scale-95 transition"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Upgrade ke Paket VIP &amp; Yukie AI</span>
          </button>
          <a
            href="https://wa.me/6283148116733?text=Halo%20Admin%20DietYuk%2C%20saya%20ingin%20tanya-tanya%20dulu%20seputar%20DietYuk%20Bestie%2B."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E] border border-[#5A8F6E]/20 text-[13px] font-semibold hover:bg-[#5A8F6E]/15 active:scale-95 transition"
          >
            Butuh bantuan? Chat WA
          </a>
        </div>
      </div>

      {/* Checklist Hari Ini (Fokus 3 Aksi Utama) */}
      <div className="bg-white rounded-2xl border border-[#EDEDED] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#1A1A1A]">Checklist Hari Ini</span>
          <span className="text-[11px] font-medium text-[#8A8A8A]">3 langkah simpel</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Link
            to="/track"
            className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition ${
              progressRatioLabel === "3/3"
                ? "bg-[#F4F8F5] border-[#5A8F6E]/40"
                : "bg-[#F7F7F7] border-[#EDEDED] hover:border-[#5A8F6E]/35 hover:bg-[#5A8F6E]/5"
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1A]">
              <span
                className={`w-4 h-4 rounded-full grid place-items-center text-[10px] ${
                  progressRatioLabel === "3/3"
                    ? "bg-[#5A8F6E] text-white"
                    : "border border-[#CCCCCC] bg-white text-transparent"
                }`}
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              Foto Makan ({progressRatioLabel})
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
          </Link>

          <button
            type="button"
            onClick={() => startWorkoutPlayer(activeTodayPlan)}
            className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition text-left ${
              isTodayWorkoutDone
                ? "bg-[#F4F8F5] border-[#5A8F6E]/40"
                : "bg-[#F7F7F7] border-[#EDEDED] hover:border-[#5A8F6E]/35 hover:bg-[#5A8F6E]/5"
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1A]">
              <span
                className={`w-4 h-4 rounded-full grid place-items-center text-[10px] ${
                  isTodayWorkoutDone
                    ? "bg-[#5A8F6E] text-white"
                    : "border border-[#CCCCCC] bg-white text-transparent"
                }`}
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              Latihan ({activeTodayPlan.durationMinutes} mnt)
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
          </button>

          <Link
            to="/yukie"
            className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F7F7F7] hover:bg-[#5A8F6E]/5 border border-[#EDEDED] hover:border-[#5A8F6E]/35 transition"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1A]">
              <Sparkles className="w-4 h-4 text-[#5A8F6E] shrink-0" />
              Tanya Yukie AI
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#8A8A8A]" />
          </Link>
        </div>
      </div>

      {/* Metric Cards Bar */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-2xl p-2.5 sm:p-3.5 border border-[#EDEDED] space-y-1 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#5A8F6E]">
            <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-[11px] font-bold text-[#8A8A8A] truncate">Terbakar</span>
          </div>
          <p className="text-base sm:text-xl font-extrabold text-[#1A1A1A] whitespace-nowrap">
            {totalBurnedCalories}{" "}
            <span className="text-[11px] sm:text-xs font-medium text-[#8A8A8A]">kcal</span>
          </p>
          <p className="text-[10px] text-[#8A8A8A] truncate">Dari sesi workout</p>
        </div>

        <div className="bg-white rounded-2xl p-2.5 sm:p-3.5 border border-[#EDEDED] space-y-1 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#5A8F6E]">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-[11px] font-bold text-[#8A8A8A] truncate">Waktu</span>
          </div>
          <p className="text-base sm:text-xl font-extrabold text-[#1A1A1A] whitespace-nowrap">
            {totalWorkoutMinutes}{" "}
            <span className="text-[11px] sm:text-xs font-medium text-[#8A8A8A]">mnt</span>
          </p>
          <p className="text-[10px] text-[#8A8A8A] truncate">Latihan terlaksana</p>
        </div>

        <div className="bg-white rounded-2xl p-2.5 sm:p-3.5 border border-[#EDEDED] space-y-1 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#5A8F6E]">
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-[11px] font-bold text-[#8A8A8A] truncate">Selesai</span>
          </div>
          <p className="text-base sm:text-xl font-extrabold text-[#1A1A1A] whitespace-nowrap">
            {completedWorkoutDays.length}/30
          </p>
          <p className="text-[10px] text-[#8A8A8A] truncate">{completionPercentage}% target</p>
        </div>
      </div>

      {/* Hero Card: Workout Hari Ini */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F4F8F5] via-white to-white text-[#1A1A1A] p-5 sm:p-6 border border-[#5A8F6E]/25">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E] text-xs font-bold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Latihan Hari Ini • Hari {activeTodayPlan.day}
            </span>
            {isTodayWorkoutDone && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#5A8F6E] text-white text-[11px] font-bold flex items-center gap-1">
                <Check className="w-3 h-3 stroke-[3]" /> Selesai
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight font-display text-[#1A1A1A]">
              {activeTodayPlan.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
              {activeTodayPlan.focus}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#666666] pt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#5A8F6E]" />
              <span>{activeTodayPlan.durationMinutes} Menit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#5A8F6E]" />
              <span>~{activeTodayPlan.calories} kcal terbakar</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Dumbbell className="w-4 h-4 text-[#5A8F6E]" />
              <span>{activeTodayPlan.exercises.length} Gerakan</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => startWorkoutPlayer(activeTodayPlan)}
              className="px-6 py-2.5 rounded-full bg-[#5A8F6E] hover:bg-[#4B785D] active:scale-95 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-2 transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {isTodayWorkoutDone ? "Ulangi Latihan Hari Ini" : "Mulai Latihan Sekarang"}
              </span>
            </button>

            <button
              onClick={() => setSelectedDayPlan(activeTodayPlan)}
              className="px-4 py-2.5 rounded-full bg-white hover:bg-[#F7F7F7] active:scale-95 text-[#1A1A1A] border border-[#EDEDED] text-xs font-bold transition"
            >
              Lihat Daftar Gerakan
            </button>
          </div>
        </div>
      </div>

      {/* Section: Kalender Program 30 Hari Olahraga */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-[#1A1A1A] font-display">
              Jadwal 30 Hari Diet Olahraga
            </h3>
            <p className="text-xs text-neutral-500">
              Latihan dirancang progresif membakar timbunan lemak tubuh & mengencangkan otot
            </p>
          </div>
          <span className="text-xs font-bold text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
            {completedWorkoutDays.length}/30 Selesai
          </span>
        </div>

        {/* Days List */}
        {(() => {
          const completedPlans = WORKOUT_PLANS.filter((p) => completedWorkoutDays.includes(p.day));
          const upcomingPlans = WORKOUT_PLANS.filter((p) => !completedWorkoutDays.includes(p.day));

          const renderPlanCard = (plan: WorkoutDayPlan) => {
            const isCompleted = completedWorkoutDays.includes(plan.day);
            const isActive = plan.day === activeTodayPlan.day;
            const isLocked = isWorkoutDayLocked(
              plan.day,
              completedWorkoutDays,
              WORKOUT_PLANS.length,
            );

            return (
              <div
                key={plan.day}
                onClick={() => setSelectedDayPlan(plan)}
                className={`rounded-2xl p-4 transition cursor-pointer border flex items-center justify-between gap-3 ${
                  isActive
                    ? "bg-[#F4F8F5] border-[#5A8F6E]/40 hover:border-[#5A8F6E]/60"
                    : isLocked
                      ? "bg-[#FAFAFA] border-[#EDEDED] opacity-80 hover:border-neutral-300"
                      : isCompleted
                        ? "bg-white border-[#EDEDED] hover:border-[#5A8F6E]/30"
                        : "bg-white border-[#EDEDED] hover:border-[#5A8F6E]/35"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl grid place-items-center shrink-0 font-extrabold text-sm ${
                      isCompleted
                        ? "bg-[#5A8F6E]/15 text-[#5A8F6E]"
                        : isActive
                          ? "bg-[#5A8F6E] text-white shadow-xs"
                          : isLocked
                            ? "bg-[#F0F0F0] text-[#9A9A9A]"
                            : plan.isRest
                              ? "bg-[#F7F7F7] text-[#5A8F6E]"
                              : "bg-[#F7F7F7] text-[#666666]"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    ) : isLocked ? (
                      <Lock className="w-4 h-4" />
                    ) : plan.isRest ? (
                      <Coffee className="w-5 h-5" />
                    ) : (
                      plan.day
                    )}
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm sm:text-base font-bold text-[#1A1A1A] truncate">
                        Hari {plan.day}: {plan.title}
                      </h4>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-[#5A8F6E] text-white text-[10px] font-bold shrink-0">
                          Hari Ini
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#8A8A8A] truncate">
                      {plan.isRest ? (
                        <span className="text-[#5A8F6E] font-medium">
                          Hari Istirahat & Peregangan Otot
                        </span>
                      ) : (
                        <span>
                          {plan.durationMinutes} mnt • ~{plan.calories} kcal •{" "}
                          {plan.exercises.length} gerakan
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={(e) => {
                      e.stopPropagation();
                      startWorkoutPlayer(plan);
                    }}
                    className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                      isLocked
                        ? "bg-[#F0F0F0] text-[#9A9A9A] cursor-not-allowed"
                        : isCompleted
                          ? "bg-[#5A8F6E]/10 text-[#5A8F6E] hover:bg-[#5A8F6E]/20"
                          : isActive
                            ? "bg-[#5A8F6E] text-white hover:bg-[#4B785D]"
                            : "bg-[#F7F7F7] text-[#1A1A1A] hover:bg-[#EDEDED]"
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Terkunci</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span className="hidden sm:inline">Latihan</span>
                      </>
                    )}
                  </button>
                  <ChevronRight className="w-4 h-4 text-[#8A8A8A]" />
                </div>
              </div>
            );
          };

          return (
            <div className="space-y-2.5">
              {completedPlans.length > 0 && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCompletedDays((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F4F8F5] hover:bg-[#5A8F6E]/10 border border-[#5A8F6E]/25 text-xs font-semibold text-[#1A1A1A] transition"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5A8F6E] text-white grid place-items-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{completedPlans.length} Hari Sudah Selesai</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#5A8F6E] font-bold">
                      {showCompletedDays ? "Sembunyikan" : "Lihat Riwayat"}
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          showCompletedDays ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>

                  {showCompletedDays && (
                    <div className="space-y-2.5">{completedPlans.map(renderPlanCard)}</div>
                  )}
                </div>
              )}

              {upcomingPlans.length === 0 ? (
                <div className="rounded-3xl bg-[#F4F8F5] border border-[#5A8F6E]/30 p-6 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#5A8F6E] text-white grid place-items-center mx-auto">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-bold text-base sm:text-lg text-[#1A1A1A]">
                      Selamat! Program 30 Hari Tuntas 🎉
                    </h4>
                    <p className="text-xs text-[#666666] max-w-md mx-auto">
                      Semua 30 sesi latihan sudah kamu selesaikan. Kamu bisa mengulang gerakan di
                      riwayat atau mulai siklus baru dari Hari 1.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetWorkoutCycle}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-bold transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Mulai Siklus Baru (Hari 1)</span>
                  </button>
                </div>
              ) : (
                upcomingPlans.map(renderPlanCard)
              )}
            </div>
          );
        })()}
      </div>

      {/* Section: Nutrisi Pendukung Olahraga (Pola Makan Defisit Kalori) */}
      <div className="bg-[#FAF8F5] rounded-3xl p-5 border border-amber-200/50 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 grid place-items-center">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A]">
                Nutrisi Pendukung Olahraga
              </h3>
              <p className="text-xs text-neutral-500">
                Pola makan seimbang & defisit kalori agar tenaga fit dan lemak terbakar
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowNutritionSection(!showNutritionSection)}
            className="text-xs font-bold text-amber-800 hover:underline"
          >
            {showNutritionSection ? "Sembunyikan" : "Buka Catatan Piring"}
          </button>
        </div>

        {showNutritionSection ? (
          <div className="pt-2 border-t border-amber-200/40 animate-in fade-in">
            <TodayMealTracker standalone={false} />
          </div>
        ) : (
          <div className="p-3 bg-white rounded-2xl border border-amber-100 flex items-center justify-between text-xs text-neutral-600">
            <span>Pastikan makan tinggi protein dan cukup minum air setelah latihan.</span>
            <button
              onClick={() => setShowNutritionSection(true)}
              className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold hover:bg-amber-200 transition"
            >
              Catat Piring
            </button>
          </div>
        )}
      </div>

      {/* Modal: Detail Rencana Latihan Hari Terpilih */}
      {selectedDayPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded-md">
                  Hari ke-{selectedDayPlan.day} dari 30
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#1A1A1A] mt-1">
                  {selectedDayPlan.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDayPlan(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-500 leading-relaxed">{selectedDayPlan.focus}</p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                <span className="text-neutral-400 block text-[10px]">Durasi Target</span>
                <span className="font-bold text-neutral-800">
                  {selectedDayPlan.durationMinutes} Menit
                </span>
              </div>
              <div className="bg-orange-50 p-2.5 rounded-xl border border-orange-100">
                <span className="text-orange-400 block text-[10px]">Estimasi Kalori</span>
                <span className="font-bold text-orange-700">~{selectedDayPlan.calories} kcal</span>
              </div>
            </div>

            {/* List of movements */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                  Daftar Gerakan ({selectedDayPlan.exercises.length})
                </h4>
                <span className="text-[10px] text-emerald-600 font-medium">
                  Klik untuk lihat animasi
                </span>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {selectedDayPlan.exercises.map((ex, idx) => (
                  <div
                    key={idx}
                    onClick={() => setPreviewExerciseIndex(idx)}
                    className="p-3 rounded-xl bg-neutral-50 hover:bg-neutral-100/90 border border-neutral-100/80 flex items-center justify-between gap-2 cursor-pointer transition active:scale-[0.99]"
                    title="Klik untuk melihat simulasi gerakan"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-neutral-800">
                          {idx + 1}. {ex.name}
                        </p>
                        <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.2 rounded-full">
                          Animasi
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate">{ex.guide}</p>
                    </div>
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg shrink-0">
                      {ex.seconds}s
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-2">
              {isWorkoutDayLocked(
                selectedDayPlan.day,
                completedWorkoutDays,
                WORKOUT_PLANS.length,
              ) ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 rounded-2xl bg-neutral-200 text-neutral-500 text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <Lock className="w-4 h-4" />
                  <span>Selesaikan Hari {nextUnlockedDay} Terlebih Dahulu</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startWorkoutPlayer(selectedDayPlan)}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Mulai Workout Ini Sekarang</span>
                </button>
              )}
              <button
                onClick={() => setSelectedDayPlan(null)}
                className="w-full py-2.5 rounded-2xl bg-neutral-100 text-neutral-700 text-xs font-bold hover:bg-neutral-200 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Exercise Preview (Simulation & Form Inspection) */}
      {selectedDayPlan && previewExerciseIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <ExerciseSimulationPlayer
            exerciseName={selectedDayPlan.exercises[previewExerciseIndex]?.name || ""}
            isPlaying={true}
            secondsLeft={selectedDayPlan.exercises[previewExerciseIndex]?.seconds || 30}
            totalSeconds={selectedDayPlan.exercises[previewExerciseIndex]?.seconds || 30}
            currentIndex={previewExerciseIndex}
            totalExercises={selectedDayPlan.exercises.length}
            isLowImpact={isLowImpact}
            guide={selectedDayPlan.exercises[previewExerciseIndex]?.guide ?? ""}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            onToggleLowImpact={() => setIsLowImpact(!isLowImpact)}
            onTogglePlay={() => {}}
            onPrev={() => {
              if (previewExerciseIndex > 0) {
                setPreviewExerciseIndex(previewExerciseIndex - 1);
              }
            }}
            onNext={() => {
              if (previewExerciseIndex < selectedDayPlan.exercises.length - 1) {
                setPreviewExerciseIndex(previewExerciseIndex + 1);
              }
            }}
            onClose={() => setPreviewExerciseIndex(null)}
          />
        </div>
      )}

      {/* Modal: Interactive Workout Player (Countdown Timer, Audio & Rest Intervals) */}
      {playingWorkout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          {isResting ? (
            <div className="bg-white text-neutral-900 w-full max-w-sm sm:max-w-md rounded-3xl p-6 shadow-2xl border border-neutral-100 text-center space-y-4">
              <div className="relative w-40 h-40 mx-auto rounded-full bg-cyan-50 border-4 border-cyan-400 flex flex-col items-center justify-center shadow-inner">
                <span className="text-5xl font-black font-display tracking-tight text-cyan-600">
                  {secondsLeft}
                </span>
                <span className="text-xs font-bold text-cyan-600/80 uppercase tracking-widest mt-1">
                  Detik Istirahat
                </span>
                <span className="absolute -bottom-2.5 px-3 py-0.5 rounded-full bg-cyan-500 text-white text-[10px] font-black uppercase shadow-sm">
                  Tarik Napas & Minum 💧
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-black text-neutral-900">Waktu Pemulihan Otot</h2>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  Rilekskan otot, ambil napas dalam, dan bersiap untuk gerakan berikutnya:
                </p>
                {currentExIndex < playingWorkout.exercises.length - 1 && (
                  <p className="text-xs font-bold text-emerald-700 bg-emerald-50 py-1 px-3 rounded-full inline-block mt-1">
                    Berikutnya: {playingWorkout.exercises[currentExIndex + 1]?.name} (
                    {playingWorkout.exercises[currentExIndex + 1]?.seconds}s)
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={skipRest}
                  className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shadow-sm active:scale-98"
                >
                  Lewati Istirahat (Mulai Sekarang)
                </button>
              </div>
            </div>
          ) : (
            <ExerciseSimulationPlayer
              exerciseName={playingWorkout.exercises[currentExIndex]?.name || ""}
              isPlaying={isTimerRunning}
              secondsLeft={secondsLeft}
              totalSeconds={playingWorkout.exercises[currentExIndex]?.seconds || 40}
              currentIndex={currentExIndex}
              totalExercises={playingWorkout.exercises.length}
              isLowImpact={isLowImpact}
              guide={playingWorkout.exercises[currentExIndex]?.guide ?? ""}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled(!soundEnabled)}
              onToggleLowImpact={() => setIsLowImpact(!isLowImpact)}
              onTogglePlay={() => setIsTimerRunning(!isTimerRunning)}
              onPrev={() => {
                if (currentExIndex > 0) {
                  const prevIdx = currentExIndex - 1;
                  setCurrentExIndex(prevIdx);
                  setIsResting(false);
                  setSecondsLeft(playingWorkout.exercises[prevIdx]?.seconds ?? 30);
                }
              }}
              onNext={() => {
                if (currentExIndex < playingWorkout.exercises.length - 1) {
                  const nextIdx = currentExIndex + 1;
                  setCurrentExIndex(nextIdx);
                  setIsResting(false);
                  setSecondsLeft(playingWorkout.exercises[nextIdx]?.seconds ?? 30);
                } else {
                  setIsTimerRunning(false);
                  const finishedPlan = playingWorkout;
                  setPlayingWorkout(null);
                  markWorkoutCompleted(finishedPlan.day);
                  setWorkoutFinishedCelebration(finishedPlan);
                  if (soundEnabled) playWorkoutAudio("finish");
                }
              }}
              onClose={() => {
                const shouldExit =
                  typeof window !== "undefined" && window.confirm
                    ? window.confirm("Ingin menghentikan latihan saat ini?")
                    : true;
                if (shouldExit) {
                  setPlayingWorkout(null);
                  setIsTimerRunning(false);
                  setIsResting(false);
                }
              }}
            />
          )}
        </div>
      )}

      {/* Modal: Workout Finished Celebration */}
      {workoutFinishedCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl border border-neutral-100 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto grid place-items-center shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Target Latihan Berhasil! 🎉
              </span>
              <h3 className="text-xl font-extrabold text-[#1A1A1A]">
                Hari {workoutFinishedCelebration.day} Tuntas!
              </h3>
              <p className="text-xs text-neutral-500">
                Kamu telah menyelesaikan sesi "{workoutFinishedCelebration.title}".
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-around text-xs">
              <div>
                <span className="text-neutral-400 block text-[10px]">Kalori Terbakar</span>
                <span className="text-base font-extrabold text-orange-600">
                  ~{workoutFinishedCelebration.calories} kcal
                </span>
              </div>
              <div className="w-px h-8 bg-orange-200/60" />
              <div>
                <span className="text-neutral-400 block text-[10px]">Waktu Latihan</span>
                <span className="text-base font-extrabold text-neutral-800">
                  {workoutFinishedCelebration.durationMinutes} mnt
                </span>
              </div>
            </div>

            <button
              onClick={() => setWorkoutFinishedCelebration(null)}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition"
            >
              Simpan & Lanjutkan
            </button>
          </div>
        </div>
      )}

      {/* Modal: Pilihan Paket Berlangganan PRO (Bulanan, 3 Bulan, 1 Tahun) */}
      {showPromoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-[#141416] text-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-neutral-800 space-y-4 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#F5C24D]">
                <Crown className="w-5 h-5 fill-current" />
                <span className="text-sm font-extrabold tracking-wider">DIETYUK PRO VIP</span>
              </div>
              <button
                onClick={() => setShowPromoModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-800 grid place-items-center text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-white">Pilih Paket Berlangganan</h3>
              <p className="text-xs text-neutral-400">
                Akses program latihan terarah, bimbingan Yukie AI WhatsApp, dan komunitas VIP.
              </p>
            </div>

            {/* Pilihan 2 Paket Resmi: Bulanan & 3 Bulan */}
            <div className="space-y-2.5 pt-1">
              {/* Opsi 1: Paket Bulanan */}
              <div
                onClick={() => setSelectedPlanCycle("monthly")}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                  selectedPlanCycle === "monthly"
                    ? "bg-amber-400/10 border-[#F5C24D] ring-1 ring-[#F5C24D]/50"
                    : "bg-neutral-900 border-neutral-800 hover:border-neutral-700"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-white">Paket Bulanan</span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                      Fleksibel
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Bebas stop kapan saja • Cuma <strong>Rp 967/hari</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-[#F5C24D]">Rp 29.000</p>
                  <p className="text-[10px] text-neutral-500">/ bulan</p>
                </div>
              </div>

              {/* Opsi 2: Paket 3 Bulan */}
              <div
                onClick={() => setSelectedPlanCycle("quarterly")}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                  selectedPlanCycle === "quarterly"
                    ? "bg-amber-400/10 border-[#F5C24D] ring-1 ring-[#F5C24D]/50"
                    : "bg-neutral-900 border-neutral-800 hover:border-neutral-700"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-white">Paket 3 Bulan</span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      Hemat 33%
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Setara <strong>Rp 19.667/bln</strong> (Total Rp 59.000)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-[#F5C24D]">Rp 59.000</p>
                  <p className="text-[10px] text-neutral-500">/ 3 bulan</p>
                </div>
              </div>
            </div>

            {/* Benefit Bulanan / VIP */}
            <div className="p-3 bg-neutral-900/80 rounded-2xl border border-neutral-800 space-y-1.5 text-xs text-neutral-300">
              <span className="font-bold text-white block">Termasuk di Semua Paket PRO:</span>
              <p className="flex items-center gap-1.5 text-neutral-300 text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Semua Program Latihan Olahraga 30 Hari & Timer Interaktif
              </p>
              <p className="flex items-center gap-1.5 text-neutral-300 text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Semua Persona Yukie AI WhatsApp Coach (Suportif, Sassy, Kalem)
              </p>
              <p className="flex items-center gap-1.5 text-neutral-300 text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Fitur Komunitas Diet Bareng & Lencana VIP Emas
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowPromoModal(false);
                  if (!authUser) {
                    toast.info("Silakan masuk atau daftar akun terlebih dahulu sebelum checkout.");
                    void navigate({ to: "/login" });
                    return;
                  }
                  setCheckoutOpen(true);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#F5C24D] to-[#E3A824] hover:brightness-110 active:scale-98 text-[#141416] text-xs font-black tracking-wide shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>
                  {selectedPlanCycle === "monthly"
                    ? "Bayar Paket Bulanan via Mayar (Rp 29.000)"
                    : "Bayar Paket 3 Bulan via Mayar (Rp 59.000)"}
                </span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Pembayaran aman dengan Mayar</span>
              </p>

              <div className="text-center pt-1">
                <Link
                  to="/bestie"
                  onClick={() => setShowPromoModal(false)}
                  className="text-[11px] text-neutral-400 hover:text-[#F5C24D] transition"
                >
                  Pelajari paket lengkap di Halaman DietYuk Bestie+ →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mayar Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        billingCycle={selectedPlanCycle}
        onPaymentVerifiedSuccess={() => {
          void navigate({ to: "/circle", search: { upgraded: "bestie_plus" } });
        }}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
