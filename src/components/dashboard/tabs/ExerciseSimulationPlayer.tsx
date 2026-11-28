import React, { useState } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Shield,
  Volume2,
  VolumeX,
  X,
  RotateCcw,
} from "lucide-react";

export interface ExerciseMeta {
  targetMuscle: string;
  category: "kardio" | "core" | "tubuh_bawah" | "peregangan";
  steps: string[];
  mistakes: string[];
  lowImpactNote: string;
}

export const EXERCISE_DATABASE: Record<string, ExerciseMeta> = {
  "Arm Circles & Torso Twists": {
    targetMuscle: "Otot Pinggang, Bahu & Obliques",
    category: "core",
    steps: [
      "Berdiri tegak dengan kedua kaki dibuka selebar bahu.",
      "Rentangkan kedua tangan lurus ke samping setinggi bahu dan lakukan putaran kecil.",
      "Secara perlahan putar badan ke sisi kiri dan kanan secara bergantian untuk menghangatkan pinggang.",
      "Kembali ke posisi awal dan ulangi dengan ritme stabil.",
    ],
    mistakes: [
      "Memutar pinggang terlalu cepat tanpa kontrol.",
      "Bahu terangkat tegang mendekati telinga.",
    ],
    lowImpactNote: "Lakukan putaran dengan sudut lebih kecil dan gerakan perlahan.",
  },
  "Bicycle Crunches": {
    targetMuscle: "Otot Perut Bawah & Samping (Obliques)",
    category: "core",
    steps: [
      "Berbaring telentang di matras dengan lutut ditekuk 90 derajat.",
      "Letakkan jari tangan di samping kepala tanpa menarik leher.",
      "Putar tubuh atas bawa siku kanan menuju lutut kiri sambil meluruskan kaki kanan ke depan.",
      "Lakukan bergantian seperti gerakan mengayuh sepeda secara ritmis.",
    ],
    mistakes: [
      "Menarik kepala atau leher dengan tangan.",
      "Punggung bawah terangkat dari matras.",
    ],
    lowImpactNote: "Turunkan tumit ke lantai bergantian untuk mengurangi beban pinggang.",
  },
  "Russian Twists": {
    targetMuscle: "Otot Inti (Core) & Lingkar Pinggang",
    category: "core",
    steps: [
      "Duduk di lantai dengan lutut ditekuk dan tumit menapak di lantai.",
      "Condongkan badan sedikit ke belakang hingga otot perut mulai aktif.",
      "Rapatkan kedua telapak tangan di depan dada.",
      "Putar bahu dan torso ke kiri, lalu putar ke kanan secara bergantian.",
    ],
    mistakes: [
      "Hanya menggerakkan lengan tanpa memutar bahu dan torso.",
      "Punggung membungkuk ke depan.",
    ],
    lowImpactNote: "Pertahankan kedua kaki tetap menapak kuat di lantai.",
  },
  "Leg Raises": {
    targetMuscle: "Perut Bagian Bawah (Lower Abs)",
    category: "core",
    steps: [
      "Berbaring telentang di matras dengan kedua tangan di samping pinggul.",
      "Rapatkan kedua kaki dan angkat lurus ke atas hingga 90 derajat.",
      "Turunkan kaki perlahan ke bawah tanpa menyentuh lantai.",
      "Kunci perut dan ulangi gerakan ke atas.",
    ],
    mistakes: [
      "Punggung bawah melengkung terangkat dari lantai.",
      "Mengayunkan kaki secara terburu-buru.",
    ],
    lowImpactNote: "Tekuk lutut sedikit untuk meringankan tekanan pada tulang ekor.",
  },
  "Plank Hip Dips": {
    targetMuscle: "Perut Samping & Stabilisator Pinggul",
    category: "core",
    steps: [
      "Mulai dari posisi plank bertumpu pada kedua siku lengan bawah.",
      "Kencangkan perut dan pantat, tubuh lurus satu garis.",
      "Turunkan pinggul ke sisi kanan hingga mendekati lantai, lalu kembali ke tengah.",
      "Lanjutkan dengan menurunkan pinggul ke sisi kiri.",
    ],
    mistakes: [
      "Pinggul jatuh melorot ke bawah.",
      "Siku diletakkan terlalu jauh di depan bahu.",
    ],
    lowImpactNote: "Lakukan plank statis tanpa memutar pinggul jika belum kuat.",
  },
  "Cobra Stretch": {
    targetMuscle: "Peregangan Perut & Fleksibilitas Punggung",
    category: "peregangan",
    steps: [
      "Berbaring tengkurap dengan kedua telapak tangan di samping dada.",
      "Tekan telapak tangan ke lantai dan angkat dada perlahan ke atas.",
      "Tahan posisi sambil bernapas panjang dan rasakan peregangan nyaman di perut.",
    ],
    mistakes: ["Mengunci siku secara kasar", "Bahu tegang terangkat"],
    lowImpactNote: "Tumpukan pada siku lengan bawah (Sphinx Pose) jika pinggang sensitif.",
  },
  "Jumping Jacks (Pemanasan)": {
    targetMuscle: "Seluruh Tubuh (Kardio & Pembakaran Lemak)",
    category: "kardio",
    steps: [
      "Berdiri tegak dengan kedua kaki rapat dan tangan di samping paha.",
      "Lompat sambil membuka kaki selebar bahu dan tepuk tangan di atas kepala.",
      "Lompat kembali ke posisi semula secara berirama.",
    ],
    mistakes: ["Mendarat keras di tumit", "Lutut menekuk ke dalam"],
    lowImpactNote: "Gunakan Step Jacks: langkahkan kaki kanan ke samping bergantian tanpa melompat.",
  },
  "High Knees": {
    targetMuscle: "Paha Depan, Betis & Kardio Pembakar Lemak",
    category: "kardio",
    steps: [
      "Berdiri tegak dengan pandangan ke depan.",
      "Lari di tempat sambil mengangkat lutut setinggi pinggang secara bergantian.",
      "Ayunkan tangan secara sinkron mengikuti ayunan langkah.",
    ],
    mistakes: ["Condong ke belakang berlebihan", "Lutut diangkat terlalu rendah"],
    lowImpactNote: "Marching in place: jalan di tempat dengan angkat lutut tinggi tanpa lompatan.",
  },
  "Bodyweight Squats": {
    targetMuscle: "Paha Depan (Quads) & Bokong (Glutes)",
    category: "tubuh_bawah",
    steps: [
      "Buka kaki selebar bahu, ujung jari kaki mengarah sedikit keluar.",
      "Dorong pinggul ke belakang seperti hendak duduk, tekuk kedua lutut.",
      "Turunkan badan hingga paha sejajar lantai, dada tetap tegak.",
      "Tekan melalui tumit untuk kembali berdiri ke posisi awal.",
    ],
    mistakes: ["Lutut menekuk ke dalam", "Tumit terangkat dari lantai"],
    lowImpactNote: "Gunakan bantuan kursi sebagai batas kedalaman jongkok yang aman.",
  },
  "Sumo Squats": {
    targetMuscle: "Paha Bagian Dalam (Adductors) & Bokong",
    category: "tubuh_bawah",
    steps: [
      "Buka kaki lebih lebar dari bahu dengan jari kaki mengarah keluar 45 derajat.",
      "Kedua tangan di depan dada untuk menjaga keseimbangan.",
      "Turunkan pinggul ke bawah sambil menjaga lutut sejajar arah jari kaki.",
      "Dorong tumit ke lantai untuk berdiri kembali.",
    ],
    mistakes: ["Lutut jatuh ke dalam", "Badan terlalu membungkuk"],
    lowImpactNote: "Turunkan badan separuh kedalaman (half squat) jika panggul kaku.",
  },
  "Mountain Climbers": {
    targetMuscle: "Perut, Bahu & Metabolisme Kardio",
    category: "kardio",
    steps: [
      "Mulai dari posisi plank tinggi (telapak tangan di bawah bahu).",
      "Tarik lutut kanan ke arah dada secepat mungkin.",
      "Ganti dengan kaki kiri secara bergantian seperti berlari di lantai.",
    ],
    mistakes: ["Pinggul terangkat terlalu tinggi", "Tangan bergeser ke depan"],
    lowImpactNote: "Tarik lutut perlahan satu per satu dengan pijakan mantap.",
  },
  "Burpees Pemula": {
    targetMuscle: "Seluruh Tubuh (Kardio Intensif)",
    category: "kardio",
    steps: [
      "Dari posisi berdiri, jongkok dan letakkan tangan di lantai.",
      "Langkahkan kaki satu per satu ke belakang ke posisi plank.",
      "Langkahkan kaki kembali ke depan dekat tangan.",
      "Berdiri tegak dan rentangkan tangan ke atas.",
    ],
    mistakes: ["Pinggul amblas ke lantai", "Gerakan terburu-buru"],
    lowImpactNote: "Lakukan langkah kaki santai tanpa lompatan.",
  },
  "Plank Hold": {
    targetMuscle: "Kekuatan Otot Inti (Core Stability)",
    category: "core",
    steps: [
      "Posisikan kedua siku di bawah bahu, lengan bawah di lantai.",
      "Luruskan kaki ke belakang bertumpu pada jemari kaki.",
      "Kunci perut dan bokong hingga tubuh lurus dari kepala ke tumit.",
    ],
    mistakes: ["Pinggul melorot ke bawah", "Menahan napas"],
    lowImpactNote: "Turunkan lutut ke matras (Knee Plank) jika lelah.",
  },
  "Jogging di Tempat": {
    targetMuscle: "Kardio Ringan & Pelumasan Sendi",
    category: "kardio",
    steps: [
      "Berdiri tegak, rilekskan bahu dan leher.",
      "Lari santai di tempat dengan pendaratan ujung kaki yang empuk.",
      "Ayunkan kedua tangan mengikuti ritme langkah.",
    ],
    mistakes: ["Mendarat keras di tumit", "Bahu tegang"],
    lowImpactNote: "Jalan cepat di tempat (brisk marching) tanpa melayang.",
  },
  "Alternating Lunges": {
    targetMuscle: "Paha Depan, Bokong & Keseimbangan",
    category: "tubuh_bawah",
    steps: [
      "Berdiri tegak dengan kaki selebar pinggul, tangan di pinggang.",
      "Langkahkan satu kaki ke depan dan turunkan pinggul hingga lutut 90 derajat.",
      "Dorong tumit depan untuk kembali berdiri dan ganti kaki berikutnya.",
    ],
    mistakes: ["Lutut depan maju melewati ujung kaki", "Tubuh miring"],
    lowImpactNote: "Berpegangan pada dinding atau kursi untuk stabilitas.",
  },
  "Glute Bridges": {
    targetMuscle: "Bokong (Gluteus Maximus) & Paha Belakang",
    category: "tubuh_bawah",
    steps: [
      "Berbaring telentang, tekuk kedua lutut dengan telapak kaki menapak lantai.",
      "Tekan tumit dan angkat pinggul ke atas hingga lurus dari lutut ke bahu.",
      "Remas bokong di titik tertinggi selama 1 detik, lalu turunkan perlahan.",
    ],
    mistakes: ["Pinggang melengkung berlebihan", "Kaki terlalu jauh dari bokong"],
    lowImpactNote: "Sangat ramah sendi, dorong murni menggunakan otot bokong.",
  },
  "Calf Raises": {
    targetMuscle: "Otot Betis (Gastrocnemius & Soleus)",
    category: "tubuh_bawah",
    steps: [
      "Berdiri tegak dengan kedua kaki sejajar selebar pinggul.",
      "Jinjitkan kedua tumit setinggi mungkin dengan bertumpu pada jemari kaki.",
      "Tahan di puncak jinjit 1 detik, lalu turunkan perlahan ke lantai.",
    ],
    mistakes: ["Mengayunkan badan maju mundur", "Menjatuhkan tumit mendadak"],
    lowImpactNote: "Sentuhkan jari tangan ke dinding untuk menjaga keseimbangan.",
  },
  "Quad Stretch": {
    targetMuscle: "Peregangan Paha Depan (Quadriceps)",
    category: "peregangan",
    steps: [
      "Berdiri tegak, tekuk satu lutut ke belakang.",
      "Pegang pergelangan kaki dengan tangan dan tarik tumit mendekati bokong.",
      "Tahan dengan dada tegak dan rasakan peregangan nyaman di paha depan.",
    ],
    mistakes: ["Lutut terbuka lebar ke samping", "Membungkuk ke depan"],
    lowImpactNote: "Pegang dinding dengan satu tangan agar tidak goyah.",
  },
  "Peregangan Leher & Bahu": {
    targetMuscle: "Otot Leher, Bahu & Trapezius",
    category: "peregangan",
    steps: [
      "Duduk atau berdiri rileks dengan punggung tegak.",
      "Miringkan kepala perlahan ke kanan, rasakan regangan di leher kiri selama 15 detik.",
      "Ganti ke sisi kiri, lalu putar bahu ke belakang perlahan.",
    ],
    mistakes: ["Menarik kepala terlalu keras", "Bahu tegang"],
    lowImpactNote: "Sangat lembut dan aman untuk relaksasi otot leher.",
  },
  "Cat-Cow Stretch": {
    targetMuscle: "Fleksibilitas Tulang Belakang & Punggung",
    category: "peregangan",
    steps: [
      "Posisikan merangkak: telapak tangan di bawah bahu, lutut di bawah pinggul.",
      "Tarik napas: turunkan perut ke lantai dan angkat dada (Cow).",
      "Buang napas: lengkungkan punggung ke atas seperti kucing (Cat).",
    ],
    mistakes: ["Gerakan terlalu cepat", "Siku ditekuk berlebihan"],
    lowImpactNote: "Sangat melegakan ketegangan punggung bawah.",
  },
  "Child's Pose": {
    targetMuscle: "Peregangan Punggung Bawah & Pinggul",
    category: "peregangan",
    steps: [
      "Berlutut di matras, duduk di atas tumit kaki.",
      "Rebahkan dada ke depan dan tempelkan dahi di lantai.",
      "Luruskan kedua tangan ke depan dan bernapas panjang dengan tenang.",
    ],
    mistakes: ["Menahan ketegangan di leher", "Memaksakan jika lutut kaku"],
    lowImpactNote: "Gunakan bantal tipis di bawah pinggul jika lutut kaku.",
  },
  "Hamstring Standing Stretch": {
    targetMuscle: "Paha Belakang (Hamstring) & Betis",
    category: "peregangan",
    steps: [
      "Berdiri tegak, langkahkan satu kaki sedikit ke depan dengan tumit menapak.",
      "Condongkan dada ke depan dengan punggung lurus hingga paha belakang meregang.",
      "Tahan posisi sambil bernapas teratur, lalu ganti kaki lainnya.",
    ],
    mistakes: ["Membungkukkan punggung berlebihan", "Menekan sendi lutut"],
    lowImpactNote: "Bersandar di dinding jika butuh keseimbangan.",
  },
  "Pernapasan Diafragma Dalam": {
    targetMuscle: "Diafragma & Sistem Syaraf Relaksasi",
    category: "peregangan",
    steps: [
      "Duduk nyaman atau berbaring, letakkan satu tangan di perut.",
      "Tarik napas melalui hidung 4 detik, rasakan perut mengembang naik.",
      "Hembuskan napas perlahan melalui mulut 6 detik hingga rileks.",
    ],
    mistakes: ["Bernapas dangkal di dada atas", "Bahu tegang terangkat"],
    lowImpactNote: "Membantu menurunkan detak jantung dan mempercepat pemulihan.",
  },
  "Pendinginan & Tarik Napas": {
    targetMuscle: "Seluruh Tubuh (Pendinginan Detak Jantung)",
    category: "peregangan",
    steps: [
      "Berdiri santai dengan kaki terbuka selebar bahu.",
      "Tarik napas dalam sambil merentangkan kedua tangan ke atas.",
      "Buang napas perlahan sambil menurunkan tangan rileks.",
    ],
    mistakes: ["Langsung duduk tiba-tiba setelah latihan intensif"],
    lowImpactNote: "Menormalkan kembali sirkulasi darah dan pernapasan.",
  },
};

interface ExerciseSimulationPlayerProps {
  exerciseName: string;
  isPlaying: boolean;
  secondsLeft: number;
  totalSeconds: number;
  currentIndex: number;
  totalExercises: number;
  isLowImpact: boolean;
  guide?: string;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onToggleLowImpact?: () => void;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onClose?: () => void;
}

export function ExerciseSimulationPlayer({
  exerciseName,
  isPlaying,
  secondsLeft,
  totalSeconds,
  currentIndex,
  totalExercises,
  isLowImpact,
  guide,
  soundEnabled = true,
  onToggleSound,
  onToggleLowImpact,
  onTogglePlay,
  onPrev,
  onNext,
  onClose,
}: ExerciseSimulationPlayerProps) {
  const [activeTab, setActiveTab] = useState<"animasi" | "video">("animasi");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const meta = EXERCISE_DATABASE[exerciseName] || {
    targetMuscle: "Otot Inti & Seluruh Tubuh",
    category: "kardio",
    steps: [
      "Berdiri tegak dengan kedua kaki lurus dan bahu rileks.",
      "Lakukan gerakan secara perlahan dengan rentang gerak yang stabil.",
      "Kembali ke posisi berdiri dan ulangi ke sisi lainnya.",
    ],
    mistakes: ["Gerakan terburu-buru", "Menahan napas saat bergerak"],
    lowImpactNote: "Lakukan dengan rentang gerak yang nyaman bagi sendi Anda.",
  };

  // Format seconds to mm:ss format (e.g. 00:20 or 00:35)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-white text-neutral-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-neutral-100 space-y-4 max-w-sm sm:max-w-md mx-auto select-none relative animate-in fade-in duration-200">
      {/* Top Header Icons: Low Impact, Sound & Close */}
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <button
          onClick={onToggleLowImpact}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
            isLowImpact
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-neutral-50 text-neutral-500 hover:text-neutral-700 border border-neutral-100"
          }`}
          title="Mode Ramah Sendi (Tanpa Lompatan)"
        >
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <span>{isLowImpact ? "Ramah Sendi: AKTIF" : "Ramah Sendi"}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {onToggleSound && (
            <button
              onClick={onToggleSound}
              className={`p-1.5 rounded-full transition ${
                soundEnabled ? "bg-neutral-100 text-neutral-700" : "bg-neutral-100 text-neutral-400"
              }`}
              title={soundEnabled ? "Matikan Suara" : "Aktifkan Suara"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900 transition"
              title="Tutup / Berhenti"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Top Tabs: Animasi | video (Exact match to reference) */}
      <div className="flex items-center justify-center gap-10 border-b border-neutral-100 pb-2">
        <button
          onClick={() => setActiveTab("animasi")}
          className={`relative pb-2 text-sm sm:text-base font-bold transition-colors ${
            activeTab === "animasi" ? "text-neutral-900 font-extrabold" : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          Animasi
          {activeTab === "animasi" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("video")}
          className={`relative pb-2 text-sm sm:text-base font-bold transition-colors ${
            activeTab === "video" ? "text-neutral-900 font-extrabold" : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          video
          {activeTab === "video" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
          )}
        </button>
      </div>

      {/* Stage Box: Light Grey Rounded Container (Exact Match to User Reference) */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-[#F4F5F7] border border-neutral-200/50 flex items-center justify-center overflow-hidden">
        {activeTab === "animasi" ? (
          <div
            onClick={onTogglePlay}
            className="w-full h-full flex flex-col items-center justify-center cursor-pointer group"
            title={isPlaying ? "Klik untuk jeda latihan" : "Klik untuk mulai latihan"}
          >
            {/* The Realistic 2D Illustrated Athlete Character */}
            <RealisticFitnessFemaleAvatar
              exerciseName={exerciseName}
              isPlaying={isPlaying}
              isLowImpact={isLowImpact}
            />

            {/* Subtle Play/Pause Overlay indicator on hover or when paused */}
            {!isPlaying && (
              <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center transition">
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Video Tab: Video Demo Simulation */
          <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-white relative">
            <div className="text-center space-y-2.5 p-4">
              <div
                onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 cursor-pointer text-white mx-auto flex items-center justify-center shadow-lg transition active:scale-95"
              >
                {isVideoPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
              </div>
              <p className="text-xs font-bold text-neutral-200">Video Panduan Praktik Form</p>
              <p className="text-[11px] text-neutral-400 max-w-xs mx-auto">
                {isVideoPlaying
                  ? "Video panduan form sedang diputar..."
                  : "Klik tombol putar untuk melihat video peraga instruktur melakukan gerakan secara nyata."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Exercise Title & Duration Row (Exact Match to User Reference) */}
      <div className="space-y-1 pt-1">
        <h3 className="text-lg sm:text-xl font-black text-neutral-900 tracking-tight">
          {exerciseName}
        </h3>

        <div className="flex items-center justify-between text-neutral-900 pt-0.5">
          <span className="text-sm font-bold text-neutral-800">Durasi</span>
          <span className="text-sm sm:text-base font-black font-mono tracking-tight text-neutral-900">
            {formatTime(secondsLeft)}
          </span>
        </div>
      </div>

      {/* Step-by-Step Exercise Description Paragraphs (Exact Match to User Reference) */}
      <div className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed space-y-2 pt-1 max-h-36 overflow-y-auto pr-1">
        {meta.steps.map((paragraph, idx) => (
          <p key={idx} className="text-neutral-600">
            {paragraph}
          </p>
        ))}

        {isLowImpact && (
          <p className="text-emerald-700 font-semibold bg-emerald-50 p-2 rounded-xl border border-emerald-100 flex items-center gap-1.5 text-xs">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>Versi Ramah Sendi: {meta.lowImpactNote}</span>
          </p>
        )}
      </div>

      {/* Bottom Navigation Controls (Exact Match to User Reference) */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
        {/* Left: Previous, Page Indicator (e.g. 1 / 6), Next */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onPrev}
            disabled={!onPrev || currentIndex === 0}
            className="w-9 h-9 rounded-full bg-emerald-100/70 hover:bg-emerald-200/80 active:scale-95 disabled:opacity-30 disabled:pointer-events-none text-emerald-800 flex items-center justify-center transition"
            title="Gerakan Sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-xs sm:text-sm font-bold text-neutral-700 font-mono tracking-wider px-1">
            {currentIndex + 1} / {totalExercises}
          </span>

          <button
            onClick={onNext}
            disabled={!onNext}
            className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center transition shadow-sm"
            title="Gerakan Berikutnya"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Right: Large Green Action Pill Button "TUTUP" or "JEDA" / "MULAI" */}
        <button
          onClick={onClose || onTogglePlay}
          className="px-7 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-sm transition"
        >
          {onClose ? "TUTUP" : isPlaying ? "JEDA" : "LANJUT"}
        </button>
      </div>
    </div>
  );
}

/**
 * Realistic 2D Illustrated Female Fitness Character
 * Matches the user's reference image:
 * - Brunette ponytail hair
 * - Coral/pink sports crop top
 * - Pink waistband accent
 * - Charcoal/dark grey fitted workout leggings
 * - Pink athletic sneakers with white soles
 * - Natural skin tones and anatomically proportioned female athletic body
 */
function RealisticFitnessFemaleAvatar({
  exerciseName,
  isPlaying,
  isLowImpact,
}: {
  exerciseName: string;
  isPlaying: boolean;
  isLowImpact: boolean;
}) {
  const isTorsoTwist = exerciseName.includes("Arm Circles") || exerciseName.includes("Torso Twists");
  const isSquat = exerciseName.includes("Squats") || exerciseName.includes("Lunges");
  const isBicycle = exerciseName.includes("Bicycle") || exerciseName.includes("Twists");
  const isJumpingJack = exerciseName.includes("Jumping") || exerciseName.includes("High Knees");

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full py-2">
      {/* Ground Shadow */}
      <div className="absolute bottom-5 w-28 h-3.5 rounded-full bg-neutral-300/60 blur-[2px]" />

      <svg
        viewBox="0 0 160 250"
        className="w-32 h-52 sm:w-36 sm:h-56 filter drop-shadow-xs"
        style={{
          animation: isPlaying
            ? isTorsoTwist
              ? "dy-avatar-twist 2.2s ease-in-out infinite"
              : isSquat
              ? "dy-avatar-squat 2.4s ease-in-out infinite"
              : isJumpingJack
              ? "dy-avatar-jack 1.2s ease-in-out infinite"
              : "dy-avatar-breathe 2.8s ease-in-out infinite"
            : "none",
          transformOrigin: "80px 220px",
        }}
      >
        <defs>
          {/* Natural Skin Gradient */}
          <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7C9A9" />
            <stop offset="100%" stopColor="#E5A684" />
          </linearGradient>

          {/* Hair Gradient */}
          <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5D3823" />
            <stop offset="100%" stopColor="#3B2012" />
          </linearGradient>

          {/* Pink Sports Bra Gradient */}
          <linearGradient id="braGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>

          {/* Charcoal Leggings Gradient */}
          <linearGradient id="leggingsGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3F3F46" />
            <stop offset="100%" stopColor="#18181B" />
          </linearGradient>
        </defs>

        {/* --- PONYTAIL (Behind Head) --- */}
        <path
          d="M 80 28 C 88 28, 96 36, 95 48 C 94 54, 88 60, 84 62 C 86 54, 86 42, 80 32 Z"
          fill="url(#hair)"
        />

        {/* --- LEGS (CHARCOAL LEGGINGS) --- */}
        {/* Left Leg */}
        <g>
          {/* Thigh to Calf */}
          <path
            d="M 68 112 C 67 125, 65 145, 67 165 C 68 178, 66 195, 68 212 C 70 215, 76 215, 76 212 C 78 195, 78 178, 77 165 C 76 145, 77 125, 75 112 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Inner contour shading */}
          <path
            d="M 70 120 C 69 140, 68 160, 70 180 C 71 190, 71 205, 71 212"
            stroke="#27272A"
            strokeWidth="1.2"
            fill="none"
          />
          {/* Left Ankle Skin */}
          <rect x="69" y="212" width="6" height="5" rx="2" fill="url(#skin)" />
          {/* Left Shoe (Pink Sneaker with White Sole) */}
          <path
            d="M 66 217 C 66 215, 74 215, 76 217 L 76 224 L 64 224 C 64 221, 65 218, 66 217 Z"
            fill="#F43F5E"
          />
          <rect x="63" y="223" width="14" height="2.5" rx="1.2" fill="#FFFFFF" />
        </g>

        {/* Right Leg */}
        <g>
          {/* Thigh to Calf */}
          <path
            d="M 85 112 C 83 125, 84 145, 83 165 C 82 178, 82 195, 84 212 C 84 215, 90 215, 92 212 C 94 195, 92 178, 93 165 C 95 145, 93 125, 92 112 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Inner contour shading */}
          <path
            d="M 90 120 C 89 140, 88 160, 90 180 C 90 190, 90 205, 90 212"
            stroke="#27272A"
            strokeWidth="1.2"
            fill="none"
          />
          {/* Right Ankle Skin */}
          <rect x="85" y="212" width="6" height="5" rx="2" fill="url(#skin)" />
          {/* Right Shoe (Pink Sneaker with White Sole) */}
          <path
            d="M 84 217 C 84 215, 92 215, 94 217 L 96 224 L 84 224 C 84 221, 84 218, 84 217 Z"
            fill="#F43F5E"
          />
          <rect x="83" y="223" width="14" height="2.5" rx="1.2" fill="#FFFFFF" />
        </g>

        {/* Pelvis / Hips (Leggings Upper) */}
        <path
          d="M 68 98 C 65 102, 65 110, 68 114 L 92 114 C 95 110, 95 102, 92 98 Z"
          fill="url(#leggingsGrad)"
        />

        {/* Waistband Accent (Vibrant Pink Band as in reference image) */}
        <rect x="68" y="96" width="24" height="3.5" rx="1.5" fill="#FB7185" />

        {/* --- TORSO & WAIST (FIT FEMALE ATHLETE) --- */}
        {/* Midriff / Abdomen Skin */}
        <path
          d="M 70 82 C 69 88, 68 94, 69 96 L 91 96 C 92 94, 91 88, 90 82 Z"
          fill="url(#skin)"
        />
        {/* Subtle Ab Line */}
        <line x1="80" y1="84" x2="80" y2="94" stroke="#DDA280" strokeWidth="0.8" strokeLinecap="round" />

        {/* Sports Bra (Crop Top Pink/Coral) */}
        <path
          d="M 68 64 C 67 70, 67 78, 69 82 L 91 82 C 93 78, 93 70, 92 64 C 88 66, 72 66, 68 64 Z"
          fill="url(#braGrad)"
        />
        {/* Bra Straps */}
        <path d="M 72 52 L 70 64 L 74 64 L 75 52 Z" fill="url(#braGrad)" />
        <path d="M 88 52 L 90 64 L 86 64 L 85 52 Z" fill="url(#braGrad)" />

        {/* Chest & Neck Skin */}
        <path
          d="M 74 50 L 71 64 C 74 65, 86 65, 89 64 L 86 50 Z"
          fill="url(#skin)"
        />
        {/* Neck */}
        <rect x="76" y="38" width="8" height="13" rx="3" fill="url(#skin)" />

        {/* --- ARMS --- */}
        {/* Left Arm */}
        <g
          style={{
            animation: isPlaying && isTorsoTwist ? "dy-avatar-arm-l 2.2s ease-in-out infinite" : "none",
            transformOrigin: "70px 52px",
          }}
        >
          <path
            d="M 70 52 C 67 65, 63 80, 62 96 C 61 104, 60 110, 62 118 C 63 120, 65 120, 66 118 C 66 110, 67 100, 68 85 C 69 75, 71 62, 72 54 Z"
            fill="url(#skin)"
          />
        </g>

        {/* Right Arm */}
        <g
          style={{
            animation: isPlaying && isTorsoTwist ? "dy-avatar-arm-r 2.2s ease-in-out infinite" : "none",
            transformOrigin: "90px 52px",
          }}
        >
          <path
            d="M 90 52 C 93 65, 97 80, 98 96 C 99 104, 100 110, 98 118 C 97 120, 95 120, 94 118 C 94 110, 93 100, 92 85 C 91 75, 89 62, 88 54 Z"
            fill="url(#skin)"
          />
        </g>

        {/* --- HEAD & FACE --- */}
        {/* Head Base */}
        <ellipse cx="80" cy="30" rx="9" ry="11" fill="url(#skin)" />

        {/* Hair Front & Bangs */}
        <path
          d="M 71 27 C 71 18, 89 18, 89 27 C 88 23, 85 22, 80 23 C 75 24, 72 25, 71 27 Z"
          fill="url(#hair)"
        />
        {/* Side Strands */}
        <path d="M 71 27 C 70 32, 72 36, 73 38 C 72 33, 72 30, 71 27 Z" fill="url(#hair)" />
        <path d="M 89 27 C 90 32, 88 36, 87 38 C 88 33, 88 30, 89 27 Z" fill="url(#hair)" />

        {/* Hair Tie / Bun Ring */}
        <ellipse cx="80" cy="20" rx="3.5" ry="2" fill="#FB7185" />
      </svg>
    </div>
  );
}
