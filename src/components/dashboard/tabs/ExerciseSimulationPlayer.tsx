import React, { useState } from "react";
import {
  Play,
  Pause,
  Info,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Sparkles,
  Maximize2,
  ChevronDown,
  X,
  Target,
  Flame,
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
      "Berdiri tegak, buka kaki selebar bahu dan lutut rileks (jangan dikunci).",
      "Rentangkan kedua tangan lurus ke samping sejajar bahu.",
      "Putar bahu membentuk lingkaran kecil 5 kali, lalu putar tubuh perlahan ke kiri dan ke kanan.",
      "Fokus pada perputaran di pinggang dan jaga pinggul tetap stabil menghadap ke depan.",
    ],
    mistakes: [
      "Memutar pinggang secara menghentak / terlalu cepat.",
      "Bahu terangkat tegang mendekati telinga.",
      "Menahan napas saat memutar badan.",
    ],
    lowImpactNote: "Lakukan gerakan perlahan dengan rentang putaran separuh jika pinggang terasa kaku.",
  },
  "Bicycle Crunches": {
    targetMuscle: "Otot Perut Bawah & Samping (Obliques)",
    category: "core",
    steps: [
      "Berbaring telentang di matras, letakkan ujung jari tangan di samping telinga (jangan menarik kepala).",
      "Angkat kedua kaki dengan lutut ditekuk membentuk sudut 90 derajat.",
      "Putar tubuh atas bawa siku kanan menuju lutut kiri sambil meluruskan kaki kanan ke depan.",
      "Ganti arah secara bergantian dengan irama kayuhan sepeda yang teratur.",
    ],
    mistakes: [
      "Menarik leher atau kepala ke atas (bisa membuat leher sakit).",
      "Mengayuh terlalu cepat tanpa mengunci otot perut.",
      "Punggung bawah terangkat dari matras.",
    ],
    lowImpactNote: "Bisa letakkan satu tumit di lantai saat kaki lainnya ditekuk untuk mengurangi tekanan punggung.",
  },
  "Russian Twists": {
    targetMuscle: "Otot Inti (Core) & Lingkar Pinggang",
    category: "core",
    steps: [
      "Duduk di lantai dengan lutut ditekuk dan kedua tumit menyentuh lantai.",
      "Condongkan badan ke belakang sekitar 45 derajat hingga otot perut terasa aktif.",
      "Rapatkan kedua telapak tangan di depan dada.",
      "Putar tubuh dari sisi ke sisi, sentuhkan tangan ke dekat lantai di samping pinggul.",
    ],
    mistakes: [
      "Membungkukkan punggung ke depan.",
      "Hanya menggerakkan lengan tanpa memutar torso/bahu.",
      "Bernapas pendek atau menahan napas.",
    ],
    lowImpactNote: "Pertahankan tumit tetap menapak di lantai agar pinggang bawah stabil.",
  },
  "Leg Raises": {
    targetMuscle: "Perut Bagian Bawah (Lower Abs)",
    category: "core",
    steps: [
      "Berbaring telentang rata di matras, kedua tangan di samping pinggul atau di bawah bokong.",
      "Rapatkan kedua kaki lurus ke depan.",
      "Angkat kedua kaki bersamaan ke atas hingga membentuk sudut 90 derajat.",
      "Turunkan kaki perlahan ke bawah tanpa menyentuh lantai, lalu angkat kembali.",
    ],
    mistakes: [
      "Punggung bawah melengkung terangkat dari lantai.",
      "Mengayunkan kaki dengan tenaga momentum, bukan kekuatan otot perut.",
      "Menjatuhkan kaki terlalu cepat saat turun.",
    ],
    lowImpactNote: "Tekuk lutut sedikit saat mengangkat jika hamstring atau punggung bawah terasa tegang.",
  },
  "Plank Hip Dips": {
    targetMuscle: "Perut Samping & Stabilisator Tulang Belakang",
    category: "core",
    steps: [
      "Mulai dari posisi forearm plank (tumpuan pada kedua lengan bawah dan ujung jari kaki).",
      "Kencangkan perut dan pantat, tubuh membentuk satu garis lurus.",
      "Turunkan pinggul ke sisi kanan hingga mendekati lantai, lalu kembali ke tengah.",
      "Lanjutkan dengan menurunkan pinggul ke sisi kiri secara terkontrol.",
    ],
    mistakes: [
      "Pantat terlalu menungging ke atas atau pinggul melorot ke lantai.",
      "Siku diletakkan terlalu jauh di depan bahu.",
      "Kepala menunduk ke bawah.",
    ],
    lowImpactNote: "Lakukan plank statis biasa tanpa gerakan memutar pinggul jika belum stabil.",
  },
  "Cobra Stretch": {
    targetMuscle: "Peregangan Perut & Fleksibilitas Punggung",
    category: "peregangan",
    steps: [
      "Berbaring tengkurap di matras dengan telapak tangan di samping dada.",
      "Tekan telapak tangan ke lantai dan angkat dada perlahan ke atas.",
      "Jaga bahu tetap rileks menjauhi telinga, pandangan lurus atau sedikit ke atas.",
      "Tahan posisi sambil bernapas panjang dan rasakan peregangan nyaman di dinding perut.",
    ],
    mistakes: [
      "Mengunci siku secara kasar.",
      "Memaksakan pinggang melengkung berlebihan jika ada rasa nyeri tajam.",
    ],
    lowImpactNote: "Tumpukan pada lengan bawah (Sphinx Pose) jika pergelangan tangan atau pinggang sensitif.",
  },
  "Jumping Jacks (Pemanasan)": {
    targetMuscle: "Seluruh Tubuh (Kardio & Pembakaran Kalori)",
    category: "kardio",
    steps: [
      "Berdiri tegak dengan kaki rapat dan kedua tangan di samping paha.",
      "Lompat sambil membuka kedua kaki selebar bahu dan ayunkan tangan ke atas kepala.",
      "Lompat kembali ke posisi semula secara berirama dan konsisten.",
      "Mendarat dengan ujung kaki terlebih dahulu secara lembut (soft landing).",
    ],
    mistakes: [
      "Mendarat keras di tumit (bisa membebani sendi lutut).",
      "Lengan tidak diayunkan penuh ke atas.",
    ],
    lowImpactNote: "Gunakan Step Jacks: langkahkan kaki kanan ke samping bergantian dengan kaki kiri tanpa melompat.",
  },
  "High Knees": {
    targetMuscle: "Paha Depan, Betis & Kardio Pembakar Lemak",
    category: "kardio",
    steps: [
      "Berdiri tegak dengan pandangan ke depan.",
      "Lari di tempat sambil mengangkat lutut setinggi pinggang secara bergantian.",
      "Ayunkan kedua lengan sinkron seperti gerakan berlari cepat.",
      "Jaga postur dada tetap tegak dan perut terkunci.",
    ],
    mistakes: [
      "Condong ke belakang berlebihan saat mengangkat lutut.",
      "Lutut diangkat terlalu rendah.",
    ],
    lowImpactNote: "Marching in place: angkat lutut tinggi bergantian dengan langkah mantap tanpa lompatan lari.",
  },
  "Bodyweight Squats": {
    targetMuscle: "Paha Depan (Quads), Bokong (Glutes) & Paha Belakang",
    category: "tubuh_bawah",
    steps: [
      "Buka kaki selebar bahu, ujung jari kaki mengarah sedikit keluar (15-30 derajat).",
      "Dorong pinggul ke belakang seperti hendak duduk di kursi, tekuk lutut.",
      "Turunkan badan hingga paha sejajar dengan lantai, dada tetap membusung tegak.",
      "Dorong melalui tumit kaki untuk kembali berdiri tegak dan remas bokong di atas.",
    ],
    mistakes: [
      "Lutut menekuk ke dalam (knee cave in).",
      "Punggung membungkuk atau tumit terangkat dari lantai.",
    ],
    lowImpactNote: "Gunakan bantuan kursi di belakang sebagai patokan kedalaman jongkok yang aman.",
  },
  "Sumo Squats": {
    targetMuscle: "Paha Bagian Dalam (Adductors) & Bokong",
    category: "tubuh_bawah",
    steps: [
      "Buka kaki lebih lebar dari bahu dengan jari kaki mengarah keluar 45 derajat.",
      "Kedua tangan di depan dada untuk keseimbangan.",
      "Turunkan pinggul ke bawah sambil menjaga lutut tetap sejajar dengan arah jari kaki.",
      "Dorong tumit ke lantai untuk berdiri kembali ke posisi awal.",
    ],
    mistakes: [
      "Lutut tidak terbuka sejajar dengan arah jemari kaki.",
      "Tubuh terlalu condong membungkuk ke depan.",
    ],
    lowImpactNote: "Turunkan badan separuh kedalaman (half squat) jika fleksibilitas panggul masih terbatas.",
  },
  "Mountain Climbers": {
    targetMuscle: "Perut, Bahu & Metabolisme Kardio",
    category: "kardio",
    steps: [
      "Mulai dari posisi high plank (telapak tangan di bawah bahu, kaki lurus ke belakang).",
      "Tarik satu lutut ke arah dada secepat mungkin tanpa menyentuh lantai.",
      "Kembalikan ke posisi semula sambil langsung menarik lutut sisi lainnya.",
      "Lakukan seperti berlari di posisi plank dengan punggung tetap rata.",
    ],
    mistakes: [
      "Pinggul terangkat terlalu tinggi ke atas seperti bukit.",
      "Tangan bergeser menjauh ke depan bahu.",
    ],
    lowImpactNote: "Tarik lutut perlahan satu per satu (slow mountain climbers) dengan pijakan mantap.",
  },
  "Burpees Pemula": {
    targetMuscle: "Seluruh Tubuh (Kardio Intensif)",
    category: "kardio",
    steps: [
      "Dari posisi berdiri, jongkok dan letakkan kedua telapak tangan di lantai.",
      "Langkahkan kaki kanan lalu kaki kiri ke belakang hingga posisi plank.",
      "Langkahkan kaki kembali ke depan dekat tangan satu per satu.",
      "Berdiri tegak dan rentangkan tangan ke atas.",
    ],
    mistakes: [
      "Pinggul jatuh amblas saat posisi plank.",
      "Melompat terburu-buru sebelum posisi kaki stabil.",
    ],
    lowImpactNote: "Versi tanpa lompatan: cukup langkah kaki santai (step back & step forward).",
  },
  "Plank Hold": {
    targetMuscle: "Kekuatan Otot Inti (Core Stability)",
    category: "core",
    steps: [
      "Posisikan siku sejajar di bawah bahu, lengan bawah menempel di lantai.",
      "Luruskan kedua kaki ke belakang bertumpu pada jemari kaki.",
      "Kunci perut, paha, dan bokong hingga tubuh lurus dari kepala hingga tumit.",
      "Bernapas teratur, jangan menahan napas selama hitungan detik.",
    ],
    mistakes: [
      "Pinggul jatuh melorot ke bawah sehingga membebani pinggang.",
      "Menahan napas.",
    ],
    lowImpactNote: "Turunkan lutut ke matras (Knee Plank) jika otot perut mulai bergetar lelah.",
  },
  "Jogging di Tempat": {
    targetMuscle: "Kardio Ringan & Pelumasan Sendi",
    category: "kardio",
    steps: [
      "Berdiri tegak, rilekskan bahu dan leher.",
      "Lari kecil di tempat dengan pendaratan ujung kaki yang empuk.",
      "Ayunkan kedua tangan mengikuti ritme langkah.",
    ],
    mistakes: [
      "Mendarat dengan benturan keras di tumit.",
      "Bahu tegang terangkat.",
    ],
    lowImpactNote: "Lakukan jalan cepat di tempat (brisk marching) tanpa ada fase melayang.",
  },
  "Alternating Lunges": {
    targetMuscle: "Paha Depan, Bokong & Keseimbangan",
    category: "tubuh_bawah",
    steps: [
      "Berdiri tegak dengan kaki selebar pinggul, tangan di pinggang.",
      "Langkahkan satu kaki jauh ke depan dan turunkan pinggul.",
      "Kedua lutut ditekuk sekitar 90 derajat; lutut belakang melayang dekat lantai.",
      "Dorong tumit depan untuk kembali berdiri, lalu ganti kaki lainnya.",
    ],
    mistakes: [
      "Lutut depan maju melewati ujung jari kaki secara ekstrem.",
      "Tubuh miring atau kehilangan keseimbangan.",
    ],
    lowImpactNote: "Bisa berpegangan pada dinding atau kursi untuk menjaga keseimbangan.",
  },
  "Glute Bridges": {
    targetMuscle: "Bokong (Gluteus Maximus) & Paha Belakang",
    category: "tubuh_bawah",
    steps: [
      "Berbaring telentang, tekuk kedua lutut dengan telapak kaki menapak rata selebar pinggul.",
      "Kedua tangan di samping badan.",
      "Tekan tumit dan angkat pinggul ke atas hingga membentuk garis lurus dari lutut ke dada.",
      "Remas bokong di puncak gerakan selama 1 detik, lalu turunkan perlahan.",
    ],
    mistakes: [
      "Mendorong terlalu tinggi hingga punggung bawah melengkung nyeri.",
      "Jarak kaki terlalu jauh dari bokong.",
    ],
    lowImpactNote: "Gerakan ini sangat ramah sendi, pastikan dorongan berasal dari tumit.",
  },
  "Calf Raises": {
    targetMuscle: "Otot Betis (Gastrocnemius & Soleus)",
    category: "tubuh_bawah",
    steps: [
      "Berdiri tegak dengan kaki sejajar selebar pinggul.",
      "Jinjitkan kedua tumit setinggi mungkin dengan bertumpu pada jemari kaki.",
      "Tahan di puncak jinjit selama 1 detik, rasakan kontraksi di betis.",
      "Turunkan tumit perlahan ke lantai secara terkontrol.",
    ],
    mistakes: [
      "Mengayunkan badan maju mundur menggunakan momentum.",
      "Menjatuhkan tumit ke lantai secara tiba-tiba.",
    ],
    lowImpactNote: "Sentuhkan jari ke dinding untuk menjaga keseimbangan tubuh.",
  },
  "Quad Stretch": {
    targetMuscle: "Peregangan Paha Depan (Quadriceps)",
    category: "peregangan",
    steps: [
      "Berdiri tegak, tekuk satu lutut ke belakang.",
      "Pegang pergelangan kaki dengan tangan dari sisi yang sama.",
      "Tarik tumit perlahan mendekati bokong sambil menjaga kedua paha tetap sejajar.",
      "Tahan posisi dengan dada tegak dan rasakan peregangan nyaman di paha depan.",
    ],
    mistakes: [
      "Lutut yang ditekuk terbuka lebar ke samping.",
      "Membungkukkan punggung ke depan.",
    ],
    lowImpactNote: "Pegang sandaran kursi atau dinding dengan satu tangan agar tidak goyah.",
  },
  "Peregangan Leher & Bahu": {
    targetMuscle: "Otot Trapezius, Bahu & Leher",
    category: "peregangan",
    steps: [
      "Duduk atau berdiri rileks dengan punggung tegak.",
      "Tundukkan kepala perlahan ke arah kanan, rasakan regangan di leher kiri selama 15 detik.",
      "Ulangi untuk sisi kiri, lalu putar bahu ke belakang perlahan 5 kali.",
      "Bernapas perlahan dan dalam.",
    ],
    mistakes: [
      "Menarik kepala terlalu keras dengan tangan.",
      "Memutar leher dengan gerakan patah-patah.",
    ],
    lowImpactNote: "Sangat lembut dan aman untuk relaksasi ketegangan otot leher akibat gadget/kerja.",
  },
  "Cat-Cow Stretch": {
    targetMuscle: "Fleksibilitas Tulang Belakang & Punggung",
    category: "peregangan",
    steps: [
      "Posisikan merangkak di matras: telapak tangan di bawah bahu, lutut di bawah pinggul.",
      "Tarik napas: turunkan perut ke arah lantai, angkat dada dan tatap sedikit ke atas (Cow).",
      "Buang napas: lengkungkan punggung ke atas seperti kucing, masukkan dagu ke dada (Cat).",
      "Ulangi gerakan ritmis selaras dengan tarikan dan hembusan napas.",
    ],
    mistakes: [
      "Menggerakkan punggung terlalu cepat tanpa sinkronisasi napas.",
      "Siku ditekuk berlebihan.",
    ],
    lowImpactNote: "Sangat aman dan melegakan ketegangan punggung bawah setelah seharian duduk.",
  },
  "Child's Pose": {
    targetMuscle: "Peregangan Punggung Bawah, Bahu & Pinggul",
    category: "peregangan",
    steps: [
      "Berlutut di matras, buka lutut selebar matras dan pertemukan kedua jempol kaki.",
      "Duduk di atas tumit kaki, lalu rebahkan dada ke depan di antara paha.",
      "Luruskan kedua tangan jauh ke depan di lantai, tempelkan dahi di matras.",
      "Bernapas panjang dan rilekskan seluruh tubuh.",
    ],
    mistakes: [
      "Menahan ketegangan di leher atau bahu.",
      "Memaksakan bokong menyentuh tumit jika sendi lutut kaku.",
    ],
    lowImpactNote: "Gunakan bantal tipis di bawah lutut atau pinggul jika lutut terasa tegang.",
  },
  "Hamstring Standing Stretch": {
    targetMuscle: "Paha Belakang (Hamstring) & Betis",
    category: "peregangan",
    steps: [
      "Berdiri tegak, langkahkan satu kaki sedikit ke depan dengan tumit menapak dan jemari mengarah ke atas.",
      "Tekuk lutut kaki belakang sedikit dan dorong pinggul ke belakang.",
      "Condongkan dada ke depan dengan punggung tetap lurus hingga terasa regangan di paha belakang.",
      "Tahan posisi sambil bernapas teratur, lalu ganti kaki lainnya.",
    ],
    mistakes: [
      "Membungkukkan punggung secara ekstrem.",
      "Menekan langsung pada sendi lutut depan.",
    ],
    lowImpactNote: "Lakukan dengan bersandar di dinding jika membutuhkan kestabilan ekstra.",
  },
  "Pernapasan Diafragma Dalam": {
    targetMuscle: "Diafragma & Sistem Syaraf Parasimpatis (Relaksasi)",
    category: "peregangan",
    steps: [
      "Duduk nyaman atau berbaring telentang, letakkan satu tangan di perut dan satu tangan di dada.",
      "Tarik napas perlahan melalui hidung selama 4 detik, rasakan perut mengembang naik.",
      "Tahan sejenak selama 2 detik.",
      "Hembuskan napas perlahan melalui mulut selama 6 detik hingga perut mengempis rileks.",
    ],
    mistakes: [
      "Bernapas dangkal hanya di dada bagian atas.",
      "Bahu terangkat tegang saat menarik napas.",
    ],
    lowImpactNote: "Membantu menormalkan denyut jantung, menurunkan hormon kortisol stres, dan mempercepat pemulihan.",
  },
  "Pendinginan & Tarik Napas": {
    targetMuscle: "Seluruh Tubuh (Pendinginan & Pemulihan Detak Jantung)",
    category: "peregangan",
    steps: [
      "Berdiri santai dengan kaki terbuka selebar bahu.",
      "Tarik napas dalam sambil merentangkan kedua tangan ke atas membentuk lingkaran besar.",
      "Buang napas perlahan sambil menurunkan tangan dan sedikit membungkuk rileks.",
      "Goyangkan kaki dan tangan santai untuk mengalirkan sirkulasi darah kembali normal.",
    ],
    mistakes: [
      "Langsung duduk atau berbaring mendadak setelah latihan intensif.",
    ],
    lowImpactNote: "Penting dilakukan agar tidak pusing atau mual setelah detak jantung meningkat.",
  },
};

interface ExerciseSimulationPlayerProps {
  exerciseName: string;
  isPlaying: boolean;
  secondsLeft: number;
  totalSeconds: number;
  isLowImpact: boolean;
  guide?: string;
  onTogglePlay: () => void;
}

export function ExerciseSimulationPlayer({
  exerciseName,
  isPlaying,
  secondsLeft,
  totalSeconds,
  isLowImpact,
  guide,
  onTogglePlay,
}: ExerciseSimulationPlayerProps) {
  const [showTipsModal, setShowTipsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"simulation" | "steps">("simulation");

  const meta = EXERCISE_DATABASE[exerciseName] || {
    targetMuscle: "Otot Inti & Seluruh Tubuh",
    category: "kardio",
    steps: [
      "Posisikan tubuh dalam postur tegak dan stabil.",
      "Lakukan gerakan secara konsisten selaras dengan ritme napas.",
      "Pertahankan kontrol gerakan tanpa mengorbankan postur.",
    ],
    mistakes: ["Gerakan terburu-buru", "Menahan napas saat bergerak"],
    lowImpactNote: "Lakukan dengan rentang gerak yang nyaman bagi persendian Anda.",
  };

  const progressPercent = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  return (
    <div className="space-y-3.5">
      {/* Simulation Stage Container */}
      <div className="relative rounded-3xl bg-gradient-to-b from-neutral-900 via-[#141417] to-neutral-950 border border-neutral-800/90 shadow-2xl overflow-hidden p-3.5 sm:p-4 text-center">
        {/* Top Badges & Controls Header */}
        <div className="flex items-center justify-between mb-2">
          {/* Status Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 border border-neutral-800 text-[11px] font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                isPlaying ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" : "bg-amber-400"
              }`}
            />
            <span className="text-neutral-300 font-mono text-[10px] uppercase tracking-wider">
              {isPlaying ? "Simulasi Gerak" : "Jeda"}
            </span>
          </div>

          {/* Muscle Target Tag */}
          <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20 max-w-[200px] truncate">
            <Target className="w-3 h-3 shrink-0 text-amber-400" />
            <span className="truncate">{meta.targetMuscle}</span>
          </div>

          {/* Tips Info Button */}
          <button
            onClick={() => setShowTipsModal(true)}
            className="flex items-center gap-1 text-[11px] font-bold text-indigo-300 bg-indigo-500/20 hover:bg-indigo-500/30 px-2.5 py-1 rounded-full border border-indigo-500/30 transition active:scale-95"
            title="Buka Tips Gerakan Lengkap"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tips Form</span>
          </button>
        </div>

        {/* Animated Visual Rig / Simulation View */}
        <div
          onClick={onTogglePlay}
          className="relative w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-b from-neutral-950/80 to-black border border-neutral-800/80 flex items-center justify-center overflow-hidden cursor-pointer group"
          title={isPlaying ? "Klik untuk jeda latihan" : "Klik untuk lanjutkan"}
        >
          {/* Subtle Ambient Background Lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />

          {/* Mat or Ground Shadow */}
          <div className="absolute bottom-4 w-44 sm:w-52 h-4 rounded-full bg-indigo-500/10 blur-sm pointer-events-none" />

          {/* SVG Character Animation Rig based on Exercise */}
          <div
            className={`transition-all duration-300 transform ${
              isPlaying ? "scale-100" : "scale-95 opacity-85"
            }`}
          >
            <AnimatedExerciseFigure
              exerciseName={exerciseName}
              isPlaying={isPlaying}
              isLowImpact={isLowImpact}
            />
          </div>

          {/* Floating Timer Ring in Top-Right Corner */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-neutral-700/80 shadow-md">
            <div className="relative w-5 h-5 flex items-center justify-center">
              <svg className="w-5 h-5 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-neutral-700"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-emerald-400 transition-all duration-300"
                  strokeWidth="12"
                  strokeDasharray="264"
                  strokeDashoffset={264 - (264 * progressPercent) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
            </div>
            <span className="text-sm font-black font-display text-white">{secondsLeft}s</span>
          </div>

          {/* Play/Pause Hover Overlay Cue */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-lg">
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </div>
          </div>

          {/* Low Impact Active Floating Badge */}
          {isLowImpact && (
            <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full shadow-sm">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Mode Ramah Sendi Aktif</span>
            </div>
          )}
        </div>

        {/* Exercise Name & Primary Instruction */}
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-amber-300 tracking-tight">
              {exerciseName}
            </h2>
          </div>
          <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
            {isLowImpact ? meta.lowImpactNote : guide || meta.steps[0]}
          </p>
        </div>
      </div>

      {/* Modal: Full Form & Execution Guide (Do's & Don'ts) */}
      {showTipsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-[#18181b] text-white w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl border border-neutral-700 space-y-4 max-h-[85vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-neutral-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-2 py-0.5 rounded-md">
                  Panduan Postur Gerakan
                </span>
                <h3 className="text-lg font-black text-white mt-1">{exerciseName}</h3>
                <p className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  Target: <strong className="text-neutral-200">{meta.targetMuscle}</strong>
                </p>
              </div>
              <button
                onClick={() => setShowTipsModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white grid place-items-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Cara Melakukan yang Benar:
              </h4>
              <div className="space-y-2 text-xs text-neutral-300">
                {meta.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2 rounded-xl bg-neutral-900/80 border border-neutral-800"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black grid place-items-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Common Mistakes */}
            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Hindari Kesalahan Ini:
              </h4>
              <ul className="space-y-1.5 text-xs text-neutral-300">
                {meta.mistakes.map((mistake, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-neutral-300">
                    <span className="text-rose-400 font-bold">•</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Low Impact Variation Box */}
            <div className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-indigo-300">
                <Shield className="w-4 h-4 text-indigo-400" />
                Pilihan Ramah Sendi (Low-Impact):
              </div>
              <p className="text-[11px] text-indigo-200/90 leading-relaxed">
                {meta.lowImpactNote}
              </p>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowTipsModal(false)}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-bold text-xs hover:brightness-110 transition active:scale-98"
            >
              Saya Paham, Lanjutkan Latihan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Animated SVG Figure for each exercise with smooth CSS keyframes
 */
function AnimatedExerciseFigure({
  exerciseName,
  isPlaying,
  isLowImpact,
}: {
  exerciseName: string;
  isPlaying: boolean;
  isLowImpact: boolean;
}) {
  const playStyle = isPlaying ? "running" : "paused";

  // Check exercise category or name to render tailored motion
  if (exerciseName.includes("Arm Circles") || exerciseName.includes("Torso Twists")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg
          className="w-36 h-36"
          viewBox="0 0 160 160"
          style={{ animationPlayState: playStyle }}
        >
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <linearGradient id="limbGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Dynamic Rotation Arc Guide */}
          <path
            d="M 35 88 Q 80 105 125 88"
            fill="none"
            stroke="#6366f1"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            className={isPlaying ? "animate-pulse" : ""}
          />
          <polygon points="127,87 122,83 124,93" fill="#6366f1" />

          {/* Group that twists with CSS animation */}
          <g
            className="origin-bottom"
            style={{
              animation: isPlaying ? "dy-torso-twist 2.2s ease-in-out infinite" : "none",
              transformOrigin: "80px 115px",
            }}
          >
            {/* Head */}
            <circle cx="80" cy="36" r="13" fill="#fbbf24" />
            <circle cx="80" cy="30" r="14" fill="#fbbf24" opacity="0.3" />

            {/* Torso */}
            <rect x="71" y="52" width="18" height="42" rx="9" fill="url(#bodyGrad)" />

            {/* Outstretched Arms */}
            <g
              style={{
                animation: isPlaying ? "dy-arm-circle 1.8s linear infinite" : "none",
                transformOrigin: "80px 60px",
              }}
            >
              {/* Left Arm & Circles */}
              <line
                x1="71"
                y1="60"
                x2="28"
                y2="60"
                stroke="url(#limbGrad)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle
                cx="28"
                cy="60"
                r="7"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="3 3"
              />

              {/* Right Arm & Circles */}
              <line
                x1="89"
                y1="60"
                x2="132"
                y2="60"
                stroke="url(#limbGrad)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle
                cx="132"
                cy="60"
                r="7"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            </g>
          </g>

          {/* Legs (Standing Stable) */}
          <line
            x1="74"
            y1="94"
            x2="60"
            y2="142"
            stroke="url(#limbGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <line
            x1="86"
            y1="94"
            x2="100"
            y2="142"
            stroke="url(#limbGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Feet */}
          <line x1="56" y1="142" x2="48" y2="142" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <line x1="100" y1="142" x2="108" y2="142" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        </svg>

        {/* Direction Indicator */}
        <span className="text-[10px] font-bold text-indigo-400/90 tracking-wider uppercase mt-1">
          Putar Kiri ⇄ Putar Kanan
        </span>
      </div>
    );
  }

  if (exerciseName.includes("Bicycle Crunches") || exerciseName.includes("Russian Twists")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg className="w-40 h-32" viewBox="0 0 180 130">
          {/* Exercise Mat */}
          <rect x="15" y="105" width="150" height="6" rx="3" fill="#334155" />

          {/* Supine / Angled Figure Cycling */}
          <g
            style={{
              animation: isPlaying ? "dy-bicycle-pedal 1.6s ease-in-out infinite" : "none",
              transformOrigin: "75px 85px",
            }}
          >
            {/* Head */}
            <circle cx="50" cy="70" r="11" fill="#fbbf24" />

            {/* Torso Elevated */}
            <line x1="50" y1="78" x2="80" y2="92" stroke="#818cf8" strokeWidth="14" strokeLinecap="round" />

            {/* Arm to Head */}
            <line x1="60" y1="78" x2="70" y2="68" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />

            {/* Left Leg (Knee driving up) */}
            <path
              d="M 80 92 L 105 72 L 95 50"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Right Leg (Extended straight) */}
            <path
              d="M 80 92 L 125 90 L 150 88"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Motion Swirls */}
          <circle
            cx="110"
            cy="70"
            r="16"
            fill="none"
            stroke="#a855f7"
            strokeWidth="2"
            strokeDasharray="4 4"
            className={isPlaying ? "animate-spin" : ""}
          />
        </svg>
        <span className="text-[10px] font-bold text-amber-400 tracking-wider uppercase mt-1">
          Kayuh Kaki & Kunci Otot Perut
        </span>
      </div>
    );
  }

  if (exerciseName.includes("Squats") || exerciseName.includes("Lunges")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg className="w-36 h-36" viewBox="0 0 160 160">
          {/* Ground */}
          <line x1="25" y1="145" x2="135" y2="145" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

          {/* Squatting Body Motion */}
          <g
            style={{
              animation: isPlaying ? "dy-squat-cycle 2s ease-in-out infinite" : "none",
              transformOrigin: "80px 140px",
            }}
          >
            {/* Head */}
            <circle cx="80" cy="42" r="12" fill="#fbbf24" />

            {/* Torso */}
            <line x1="80" y1="54" x2="80" y2="92" stroke="#818cf8" strokeWidth="14" strokeLinecap="round" />

            {/* Arms reaching forward for balance */}
            <line x1="80" y1="62" x2="120" y2="64" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />

            {/* Thighs */}
            <line x1="80" y1="92" x2="58" y2="114" stroke="#0ea5e9" strokeWidth="8" strokeLinecap="round" />
            <line x1="80" y1="92" x2="102" y2="114" stroke="#0ea5e9" strokeWidth="8" strokeLinecap="round" />

            {/* Calves & Feet */}
            <line x1="58" y1="114" x2="54" y2="144" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
            <line x1="102" y1="114" x2="106" y2="144" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Down & Up Arrow Indicator */}
          <path
            d="M 132 75 L 132 110 M 127 105 L 132 110 L 137 105"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase mt-1">
          Dorong Pinggul ke Belakang • Dada Tegak
        </span>
      </div>
    );
  }

  if (exerciseName.includes("Plank") || exerciseName.includes("Mountain Climbers")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg className="w-40 h-32" viewBox="0 0 180 120">
          {/* Mat */}
          <rect x="15" y="98" width="150" height="5" rx="2.5" fill="#334155" />

          {/* High Plank / Mountain Climber Figure */}
          <g
            style={{
              animation: isPlaying && exerciseName.includes("Mountain Climbers")
                ? "dy-climber-stride 0.8s ease-in-out infinite"
                : isPlaying && exerciseName.includes("Dips")
                ? "dy-hip-dip 1.5s ease-in-out infinite"
                : "none",
              transformOrigin: "85px 80px",
            }}
          >
            {/* Head */}
            <circle cx="135" cy="48" r="10" fill="#fbbf24" />

            {/* Arms supporting */}
            <line x1="130" y1="56" x2="130" y2="98" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />

            {/* Body Plank Line */}
            <line x1="130" y1="56" x2="48" y2="78" stroke="#818cf8" strokeWidth="12" strokeLinecap="round" />

            {/* Legs */}
            <line x1="48" y1="78" x2="35" y2="98" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" />

            {/* Climber Knee Drive */}
            {exerciseName.includes("Mountain") && (
              <path
                d="M 48 78 L 85 75 L 95 90"
                fill="none"
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* Tension / Stability Glow */}
          <circle cx="85" cy="68" r="14" fill="#6366f1" opacity="0.2" className="animate-ping" />
        </svg>
        <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase mt-1">
          {exerciseName.includes("Mountain") ? "Tarik Lutut Cepat ke Dada" : "Kencangkan Perut & Tubuh Rata"}
        </span>
      </div>
    );
  }

  if (exerciseName.includes("Jumping Jacks") || exerciseName.includes("High Knees") || exerciseName.includes("Jogging")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg className="w-36 h-36" viewBox="0 0 160 160">
          {/* Floor Shadow */}
          <ellipse cx="80" cy="146" rx="35" ry="6" fill="#334155" />

          {/* Jumping Jack / Cardio Avatar */}
          <g
            style={{
              animation: isPlaying ? "dy-jumping-jack 1.1s ease-in-out infinite" : "none",
              transformOrigin: "80px 100px",
            }}
          >
            {/* Head */}
            <circle cx="80" cy="38" r="12" fill="#fbbf24" />

            {/* Torso */}
            <rect x="72" y="50" width="16" height="42" rx="8" fill="#818cf8" />

            {/* Arms Arcing */}
            <path
              d="M 72 58 Q 50 40 38 32"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M 88 58 Q 110 40 122 32"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Legs Spreading */}
            <line x1="74" y1="92" x2="52" y2="142" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" />
            <line x1="86" y1="92" x2="108" y2="142" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Dynamic Motion Curves */}
          <path
            d="M 40 50 Q 30 35 45 20"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <path
            d="M 120 50 Q 130 35 115 20"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
        </svg>
        <span className="text-[10px] font-bold text-amber-400 tracking-wider uppercase mt-1">
          {isLowImpact ? "Langkah Kaki Samping Mantap" : "Buka Tutup Tangan & Kaki Berirama"}
        </span>
      </div>
    );
  }

  if (exerciseName.includes("Pernapasan") || exerciseName.includes("Pendinginan")) {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative w-32 h-32 flex items-center justify-center">
          {/* Expanding Inhale/Exhale Breathing Ring */}
          <div
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/20 to-emerald-500/30 border-2 border-cyan-400/60"
            style={{
              animation: isPlaying ? "dy-breath-pulse 4.5s ease-in-out infinite" : "none",
            }}
          />
          <div
            className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-600 to-emerald-500 flex flex-col items-center justify-center text-white text-center shadow-lg shadow-cyan-500/30"
            style={{
              animation: isPlaying ? "dy-breath-pulse 4.5s ease-in-out infinite reverse" : "none",
            }}
          >
            <Sparkles className="w-5 h-5 text-cyan-200 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-wider mt-0.5">Napas</span>
          </div>
        </div>
        <span className="text-[10px] font-bold text-cyan-300 tracking-wider uppercase mt-2">
          Tarik Napas Dalam 4s • Hembuskan 6s
        </span>
      </div>
    );
  }

  // Default Universal Athletic Figure
  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg className="w-36 h-36" viewBox="0 0 160 160">
        <ellipse cx="80" cy="144" rx="35" ry="6" fill="#334155" />
        <g
          style={{
            animation: isPlaying ? "dy-stretch-pulse 2s ease-in-out infinite" : "none",
            transformOrigin: "80px 100px",
          }}
        >
          <circle cx="80" cy="40" r="12" fill="#fbbf24" />
          <rect x="72" y="52" width="16" height="42" rx="8" fill="#818cf8" />
          <line x1="72" y1="60" x2="48" y2="85" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <line x1="88" y1="60" x2="112" y2="85" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          <line x1="74" y1="94" x2="65" y2="142" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" />
          <line x1="86" y1="94" x2="95" y2="142" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" />
        </g>
      </svg>
      <span className="text-[10px] font-bold text-indigo-300 tracking-wider uppercase mt-1">
        Jaga Postur Tegak & Fokus
      </span>
    </div>
  );
}
