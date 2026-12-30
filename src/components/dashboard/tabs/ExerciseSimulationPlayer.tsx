import React, { useState } from "react";
import {
  Play,
  ChevronLeft,
  ChevronRight,
  Shield,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
} from "lucide-react";
import { ExercisePoseAvatar } from "./ExercisePoseAvatars";

export interface ExerciseMeta {
  targetMuscle: string;
  category: "kardio" | "core" | "tubuh_bawah" | "peregangan";
  youtubeId?: string;
  steps: string[];
  mistakes: string[];
  lowImpactNote: string;
}

export const EXERCISE_DATABASE: Record<string, ExerciseMeta> = {
  "Arm Circles & Torso Twists": {
    targetMuscle: "Otot Pinggang, Bahu & Obliques",
    category: "core",
    youtubeId: "fxwa7edi4Y0",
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
    youtubeId: "hP-ol0LxLZ8",
    steps: [
      "Berbaring telentang di matras dengan lutut ditekuk 90 derajat.",
      "Letakkan jari tangan di samping kepala tanpa menarik leher.",
      "Putar tubuh atas bawa siku kanan menuju lutut kiri sambil meluruskan kaki kanan ke depan.",
      "Lakukan bergantian seperti gerakan mengayuh sepeda secara ritmis.",
    ],
    mistakes: ["Menarik kepala atau leher dengan tangan.", "Punggung bawah terangkat dari matras."],
    lowImpactNote: "Turunkan tumit ke lantai bergantian untuk mengurangi beban pinggang.",
  },
  "Russian Twists": {
    targetMuscle: "Otot Inti (Core) & Lingkar Pinggang",
    category: "core",
    youtubeId: "sDLEVsWcAP8",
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
    youtubeId: "rdukTXT-Uek",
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
    youtubeId: "pdjD_ifY8dU",
    steps: [
      "Mulai dari posisi plank bertumpu pada kedua siku lengan bawah.",
      "Kencangkan perut dan pantat, tubuh lurus satu garis.",
      "Turunkan pinggul ke sisi kanan hingga mendekati lantai, lalu kembali ke tengah.",
      "Lanjutkan dengan menurunkan pinggul ke sisi kiri.",
    ],
    mistakes: ["Pinggul jatuh melorot ke bawah.", "Siku diletakkan terlalu jauh di depan bahu."],
    lowImpactNote: "Lakukan plank statis tanpa memutar pinggul jika belum kuat.",
  },
  "Cobra Stretch": {
    targetMuscle: "Peregangan Perut & Fleksibilitas Punggung",
    category: "peregangan",
    youtubeId: "Flfco3KEokQ",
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
    youtubeId: "ttVmvj88Zwc",
    steps: [
      "Berdiri tegak dengan kedua kaki rapat dan tangan di samping paha.",
      "Lompat sambil membuka kaki selebar bahu dan tepuk tangan di atas kepala.",
      "Lompat kembali ke posisi semula secara berirama.",
    ],
    mistakes: ["Mendarat keras di tumit", "Lutut menekuk ke dalam"],
    lowImpactNote:
      "Gunakan Step Jacks: langkahkan kaki kanan ke samping bergantian tanpa melompat.",
  },
  "High Knees": {
    targetMuscle: "Paha Depan, Betis & Kardio Pembakar Lemak",
    category: "kardio",
    youtubeId: "gwYINsN9EuU",
    steps: [
      "Berdiri tegak dengan pandangan ke depan.",
      "Lari di tempat sambil mengangkat lutut setinggi pinggang secara bergantian.",
      "Ayunkan tangan secara sinkron mengikuti ayunan langkah.",
    ],
    mistakes: ["Condong ke belakang berlebihan", "Lutut diangkat terlalu rendah"],
    lowImpactNote: "Marching in place: jalan di tempat dengan angkat lutut tinggi tanpa lompatan.",
  },
  "Bodyweight Squats": {
    targetMuscle: "Paha Depan (Quads) & Pinggul (Glutes)",
    category: "tubuh_bawah",
    youtubeId: "P-yaD24bUE8",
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
    targetMuscle: "Paha Bagian Dalam (Adductors) & Pinggul",
    category: "tubuh_bawah",
    youtubeId: "kjlfpqXnyL8",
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
    youtubeId: "CQk4MHY2_Tc",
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
    youtubeId: "9yiWAgm3DSU",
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
    youtubeId: "cmJnMKl411E",
    steps: [
      "Posisikan kedua siku di bawah bahu, lengan bawah di lantai.",
      "Luruskan kaki ke belakang bertumpu pada jemari kaki.",
      "Kunci perut dan pinggul hingga tubuh lurus dari kepala ke tumit.",
    ],
    mistakes: ["Pinggul melorot ke bawah", "Menahan napas"],
    lowImpactNote: "Turunkan lutut ke matras (Knee Plank) jika lelah.",
  },
  "Jogging di Tempat": {
    targetMuscle: "Kardio Ringan & Pelumasan Sendi",
    category: "kardio",
    youtubeId: "xmkYBO85leM",
    steps: [
      "Berdiri tegak, rilekskan bahu dan leher.",
      "Lari santai di tempat dengan pendaratan ujung kaki yang empuk.",
      "Ayunkan kedua tangan mengikuti ritme langkah.",
    ],
    mistakes: ["Mendarat keras di tumit", "Bahu tegang"],
    lowImpactNote: "Jalan cepat di tempat (brisk marching) tanpa melayang.",
  },
  "Alternating Lunges": {
    targetMuscle: "Paha Depan, Pinggul & Keseimbangan",
    category: "tubuh_bawah",
    youtubeId: "imRhHqttvP8",
    steps: [
      "Berdiri tegak dengan kaki selebar pinggul, tangan di pinggang.",
      "Langkahkan satu kaki ke depan dan turunkan pinggul hingga lutut 90 derajat.",
      "Dorong tumit depan untuk kembali berdiri dan ganti kaki berikutnya.",
    ],
    mistakes: ["Lutut depan maju melewati ujung kaki", "Tubuh miring"],
    lowImpactNote: "Berpegangan pada dinding atau kursi untuk stabilitas.",
  },
  "Glute Bridges": {
    targetMuscle: "Pinggul (Gluteus Maximus) & Paha Belakang",
    category: "tubuh_bawah",
    youtubeId: "nuapk_-Q2BI",
    steps: [
      "Berbaring telentang, tekuk kedua lutut dengan telapak kaki menapak lantai.",
      "Tekan tumit dan angkat pinggul ke atas hingga lurus dari lutut ke bahu.",
      "Kencangkan otot pinggul di titik tertinggi selama 1 detik, lalu turunkan perlahan.",
    ],
    mistakes: ["Pinggang melengkung berlebihan", "Kaki terlalu jauh dari pinggul"],
    lowImpactNote: "Sangat ramah sendi, dorong murni menggunakan otot pinggul.",
  },
  "Calf Raises": {
    targetMuscle: "Otot Betis (Gastrocnemius & Soleus)",
    category: "tubuh_bawah",
    youtubeId: "-WqNyL2VryQ",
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
    youtubeId: "kzAsm4WQqvQ",
    steps: [
      "Berdiri tegak, tekuk satu lutut ke belakang.",
      "Pegang pergelangan kaki dengan tangan dan tarik tumit mendekati pinggul.",
      "Tahan dengan dada tegak dan rasakan peregangan nyaman di paha depan.",
    ],
    mistakes: ["Lutut terbuka lebar ke samping", "Membungkuk ke depan"],
    lowImpactNote: "Pegang dinding dengan satu tangan agar tidak goyah.",
  },
  "Peregangan Leher & Bahu": {
    targetMuscle: "Otot Leher, Bahu & Trapezius",
    category: "peregangan",
    youtubeId: "feNjNsD2Yls",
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
    youtubeId: "Fa4ZMS5M7xA",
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
    youtubeId: "EniGBCHAEVQ",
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
    youtubeId: "A4-9oLGRocY",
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
    youtubeId: "VCgICc7f83c",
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
    youtubeId: "LkpY7z02zpM",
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
            activeTab === "animasi"
              ? "text-neutral-900 font-extrabold"
              : "text-neutral-400 hover:text-neutral-600"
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
            activeTab === "video"
              ? "text-neutral-900 font-extrabold"
              : "text-neutral-400 hover:text-neutral-600"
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
            <ExercisePoseAvatar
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
          /* Video Tab: Embedded YouTube Form Tutorial + Direct Fallback Link */
          <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-950 text-white relative">
            {meta.youtubeId ? (
              <>
                <iframe
                  key={meta.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${meta.youtubeId}?rel=0&modestbranding=1&playsinline=1`}
                  title={`Tutorial ${exerciseName}`}
                  className="w-full h-full border-0"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <a
                  href={`https://www.youtube.com/watch?v=${meta.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black text-[11px] font-semibold text-white/90 backdrop-blur-xs transition"
                  title="Tonton langsung di YouTube"
                >
                  <span>YouTube</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </>
            ) : (
              <div className="text-center space-y-2.5 p-4">
                <p className="text-xs font-bold text-neutral-200">Video Panduan: {exerciseName}</p>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${exerciseName} exercise form tutorial`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition"
                >
                  <span>Cari Video di YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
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
