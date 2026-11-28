import { Link } from "@tanstack/react-router";
import {
  Apple,
  ArrowRight,
  Bot,
  Camera,
  Check,
  Coffee,
  Crown,
  Flame,
  HelpCircle,
  Moon,
  Scale,
  Sparkles,
  Users,
  Utensils,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useDietYuk } from "@/context/dietyuk-context";
import { YUKIE_PERSONAS } from "@/config/dietyuk-constants";
import { cn, getUserInitials } from "@/lib/utils";
import { shouldShowRenewalReminder } from "@/services/dietyuk-db";
import type { MissionSlot } from "@/types/dietyuk";

const SLOT_ORDER: MissionSlot[] = ["pagi", "siang", "malam"];
const SLOT_CONFIG: Record<
  MissionSlot,
  { name: string; waktu: string; icon: typeof Coffee; estCalories: number }
> = {
  pagi: { name: "Sarapan", waktu: "Pagi", icon: Coffee, estCalories: 420 },
  siang: { name: "Makan Siang", waktu: "Siang", icon: Utensils, estCalories: 640 },
  malam: { name: "Makan Malam", waktu: "Malam", icon: Moon, estCalories: 540 },
};

const EXPLORE_SERVICES = [
  {
    title: "Jepret Piring 3x Sehari",
    desc: "Foto makanan dalam 5 detik. Tanpa stres timbang porsi, tetap sadar makan enak.",
    icon: Camera,
    badge: "Metode Asyik",
    href: "/track",
  },
  {
    title: "Teman AI Nutrisi Yukie",
    desc: "Tanya menu, evaluasi kalori, dan masukan santai seperti ngobrol bareng ahli gizi.",
    icon: Bot,
    badge: "Yukie AI",
    href: "/yukie",
  },
  {
    title: "Riwayat & Target Tubuh",
    desc: "Pantau perubahan berat badan, BMI, dan target mingguan Anda.",
    icon: Scale,
    badge: "Progres",
    href: "/track",
  },
  {
    title: "Perbarui Profil & Data",
    desc: "Sesuaikan preferensi menu atau ulangi kuis assessment jika ada perubahan target.",
    icon: Sparkles,
    badge: "Personalisasi",
    href: "/profile",
  },
];

const CURATED_PROGRAMS = [
  {
    id: "clean-eating-santai",
    title: "Clean Eating Santai",
    duration: "14 Hari",
    desc: "Fokus pada porsi seimbang, serat tinggi, dan hidrasi teratur tanpa pantangan ketat.",
    category: "Pemula",
  },
  {
    id: "mindful-portions",
    title: "Porsi Sadar & Kenyang",
    duration: "21 Hari",
    desc: "Latihan mengenali rasa lapar alami dan tetap bisa makan menu favorit bersama teman.",
    category: "Gaya Hidup",
  },
  {
    id: "jalan-santai-rutin",
    title: "Jalan 6.000 Langkah",
    duration: "30 Hari",
    desc: "Aktivitas fisik ringan setelah makan untuk menjaga kestabilan energi harian.",
    category: "Aktivitas",
  },
];

const FAQS = [
  {
    id: "faq-1",
    q: "Masih boleh makan nasi padang atau jajan boba nggak?",
    a: "Boleh banget. Di DietYuk tidak ada makanan terlarang. Kuncinya porsi sadar dan mindful, jadi kamu tetap bisa menikmati momen bersama teman.",
  },
  {
    id: "faq-2",
    q: "Kenapa cukup modal 3 foto sehari tanpa hitung kalori rumit?",
    a: "Karena menimbang makanan dan mencatat gramasi setiap hari memicu stres. Lewat 3 foto piring, kesadaran makan terbangun secara alami dan berkelanjutan.",
  },
  {
    id: "faq-3",
    q: "Bagaimana cara Yukie AI mendampingi di WhatsApp?",
    a: "Yukie mengirimkan sapaan ramah pada jam makan dengan tautan langsung membuka kamera. Begitu 3 piring tuntas, pengingat berhenti.",
  },
  {
    id: "faq-4",
    q: "Apa manfaat bergabung di Circle Diet Bareng?",
    a: "Kamu bisa terhubung dengan teman jalan santai atau olahraga ringan di kotamu dengan suasana yang suportif dan tanpa penghakiman.",
  },
  {
    id: "faq-5",
    q: "Apakah data foto dan profil tersimpan aman?",
    a: "Sangat aman. Data piring dan catatan kesehatan kamu bersifat privat, hanya dapat diakses oleh akun kamu dengan enkripsi Supabase RLS.",
  },
];

export function DashboardView() {
  const { db, activeDay, completedMissionsCount } = useDietYuk();

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const persona = YUKIE_PERSONAS[db.yukie.selectedPersona];
  const renewalAlert = shouldShowRenewalReminder(db.user);
  const initials = getUserInitials(db.user.name);

  const nextSlot: MissionSlot | null =
    SLOT_ORDER.find((slot) => !activeDay.missions[slot].completed) ?? null;

  const getGreetingHeadline = () => {
    if (completedMissionsCount === 3) return "Piring hari ini tuntas. Istirahat yang cukup ya";
    if (nextSlot === "malam") return "Waktunya makan malam santai, yuk catat piringmu";
    if (nextSlot === "siang") return "Sudah masuk jam makan siang, mau makan apa hari ini?";
    return "Selamat pagi, awali hari dengan sarapan bergizi";
  };

  const getButtonText = () => {
    if (completedMissionsCount === 3) return "Lihat Riwayat Piring Hari Ini";
    if (nextSlot === "malam") return "Jepret Makan Malam";
    if (nextSlot === "siang") return "Jepret Makan Siang";
    return "Jepret Sarapan";
  };

  const isProfileComplete = Boolean(
    db.user.heightCm && db.user.weightKg && db.user.targetWeightKg && db.user.goal,
  );

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Profil Belum Lengkap Banner (Sage Green Button) */}
      {!isProfileComplete && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-base text-[#1A1A1A]">
              Lengkapi Profil Kesehatan Kamu
            </h3>
            <p className="text-xs text-[#8A8A8A]">
              Isi data tinggi, berat badan, dan target untuk menghitung kebutuhan kalori harianmu
              secara akurat.
            </p>
          </div>
          <Link
            to="/onboarding"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold transition text-center"
          >
            Ayo Lengkapi Profil
          </Link>
        </section>
      )}

      {/* Subscription Renewal Reminder (Apple Health Clean Style) */}
      {renewalAlert.show && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] mb-1.5">
              Pengingat Perpanjangan H-{renewalAlert.daysLeft}
            </span>
            <p className="font-display font-bold text-sm text-[#1A1A1A]">
              Paket Bestie+ berakhir{" "}
              {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}.
            </p>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Lanjutkan akses pendampingan WhatsApp Yukie AI tanpa jeda.
            </p>
          </div>
          <Link
            to="/profile"
            className="shrink-0 px-4 py-2 rounded-xl border border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold text-center transition"
          >
            Pengaturan Akun
          </Link>
        </section>
      )}

      {/* 1. Header Ringkas: Clean White & Monochrome Streak */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-full bg-[#5A8F6E] text-white font-display font-bold text-sm grid place-items-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#8A8A8A] truncate">
              Hai, <span className="font-semibold text-[#1A1A1A]">{db.user.name}</span> •{" "}
              {db.user.city}
            </p>
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#1A1A1A] leading-tight truncate mt-0.5">
              {getGreetingHeadline()}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Badge Streak: Abu-abu dengan teks hitam */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold">
            <Flame className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
            {db.streak.currentStreak} Hari Beruntun
          </span>
        </div>
      </section>

      {/* 2. Target Kalori & Progress Berat Badan (Clean Metrics) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Target Kalori Harian Card */}
        <div className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider block">
              Target Kalori Harian
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-3xl text-[#1A1A1A]">
                {db.user.dailyCalorieTarget ?? 1600}
              </span>
              <span className="text-xs font-semibold text-[#5A8F6E]">kkal / hari</span>
            </div>
            <p className="text-xs text-[#8A8A8A]">
              Kebutuhan energi harian berdasarkan profil tubuhmu
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center shrink-0">
            <Utensils className="w-5 h-5 text-[#8A8A8A] stroke-[1.75]" />
          </div>
        </div>

        {/* Progress Berat Badan Card */}
        <div className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider block">
                Progres Berat Badan
              </span>
              {db.user.bmi && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                  BMI {db.user.bmi}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-3xl text-[#1A1A1A]">
                {db.user.weightKg ?? 58}
              </span>
              <span className="text-xs text-[#8A8A8A]">kg</span>
              <span className="text-xs font-medium text-[#8A8A8A] ml-1">
                → Target {db.user.targetWeightKg ?? 52} kg
              </span>
            </div>
            <Link
              to="/profile"
              className="text-xs font-semibold text-[#5A8F6E] hover:underline inline-flex items-center gap-1"
            >
              Update Berat di Profil &rarr;
            </Link>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center shrink-0">
            <Scale className="w-5 h-5 text-[#8A8A8A] stroke-[1.75]" />
          </div>
        </div>
      </section>

      {/* 3. Card "Makan Hari Ini": Line Icons Hitam-Putih & Angka Kalori Besar */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1A1A1A]">Makan Hari Ini</h3>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Catat 3 foto piring utama untuk menjaga konsistensi tanpa perlu timbangan.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] shrink-0">
            {completedMissionsCount} dari 3 Foto
          </span>
        </div>

        {/* 3 Food Slots with Thin Line Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SLOT_ORDER.map((slot) => {
            const mission = activeDay.missions[slot];
            const cfg = SLOT_CONFIG[slot];
            const Icon = cfg.icon;
            const isCompleted = mission.completed;
            const isNext = slot === nextSlot;

            return (
              <Link
                key={slot}
                to="/track"
                search={{ slot }}
                className={cn(
                  "rounded-xl p-4 border text-left transition-colors flex flex-col justify-between min-h-[130px] bg-white",
                  isCompleted
                    ? "border-[#5A8F6E]/40"
                    : isNext
                      ? "border-[#1A1A1A]"
                      : "border-[#EDEDED] hover:border-[#8A8A8A]",
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                    <Icon className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A8F6E]">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      Tercatat
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#8A8A8A]">+ Foto</span>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-xs font-medium text-[#8A8A8A]">{cfg.waktu}</p>
                  <p className="text-sm font-bold text-[#1A1A1A]">{cfg.name}</p>
                  <p className="font-display font-bold text-lg text-[#1A1A1A] mt-1">
                    ~{cfg.estCalories}{" "}
                    <span className="text-[11px] font-normal text-[#8A8A8A]">kkal</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Tombol Utama Hijau Sage */}
        <Link
          to="/track"
          search={{ slot: nextSlot ?? undefined }}
          className="w-full py-3.5 px-4 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          <Camera className="w-4 h-4 stroke-[1.75]" />
          <span>{getButtonText()}</span>
          <ArrowRight className="w-4 h-4 stroke-[1.75]" />
        </Link>
      </section>

      {/* 4. Card "Mulai Jelajahi DietYuk": Putih Polos, Border Tipis, Line Icons */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-lg text-[#1A1A1A]">Mulai Jelajahi DietYuk</h3>
          <p className="text-xs text-[#8A8A8A] mt-0.5">
            Fitur pendukung untuk membantumu hidup sehat tanpa rasa terbebani.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {EXPLORE_SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <Link
                key={srv.title}
                to={srv.href}
                className="p-4 rounded-xl border border-[#EDEDED] bg-white hover:border-[#1A1A1A] transition flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                    <Icon className="w-4 h-4 stroke-[1.75]" />
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#8A8A8A]">
                    {srv.badge}
                  </span>
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-[#1A1A1A] transition-colors">
                    {srv.title}
                  </h4>
                  <p className="text-xs text-[#8A8A8A] mt-1 leading-relaxed">{srv.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Card "Program Pilihan": Putih Polos, Filter Soft/Muted */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1A1A1A]">Program Pilihan</h3>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Panduan terstruktur untuk membiasakan ritme makan yang seimbang.
            </p>
          </div>
          <span className="text-xs text-[#8A8A8A] font-medium">3 Program Aktif</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {CURATED_PROGRAMS.map((prog) => (
            <div
              key={prog.id}
              className="p-4 rounded-xl border border-[#EDEDED] bg-white flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
                <span>{prog.category}</span>
                <span className="font-medium text-[#1A1A1A]">{prog.duration}</span>
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-[#1A1A1A]">{prog.title}</h4>
                <p className="text-xs text-[#8A8A8A] mt-1 leading-relaxed">{prog.desc}</p>
              </div>
              <div className="pt-2 border-t border-[#EDEDED]">
                <Link
                  to="/track"
                  className="text-xs font-semibold text-[#5A8F6E] hover:underline inline-flex items-center gap-1"
                >
                  Ikuti Program &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Catatan Pendamping dari Yukie AI (Clean White) */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-sm font-bold text-[#1A1A1A] shrink-0">
          AI
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs font-bold text-[#1A1A1A]">{persona.name}</p>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F7F7F7] text-[#8A8A8A] border border-[#EDEDED]">
              Pendamping Diet
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            {completedMissionsCount === 3
              ? "Hari ini 3 piring sudah tercatat rapi. Istirahat yang cukup agar metabolisme tubuh tetap optimal."
              : nextSlot === "malam"
                ? "Makan malam santai saja, utamakan porsi yang nyaman dan minum air putih sebelum tidur."
                : nextSlot === "siang"
                  ? "Pilih menu makan siang dengan sayur dan protein seimbang agar energimu terjaga sampai sore."
                  : "Awali hari dengan sarapan bergizi dan segelas air putih. Konsistensi kecil menghasilkan perubahan besar."}
          </p>
        </div>
      </section>

      {/* 7. Perjalanan Minggu Ini (Minimalist Dots / Day Pills) */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#1A1A1A]">Perjalanan Minggu Ini</h3>
          <span className="text-xs text-[#8A8A8A]">
            Rekor: <b className="text-[#1A1A1A]">{db.streak.longestStreak} hari</b>
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {db.days.slice(0, 6).map((day) => {
            const isToday = day.dayNumber === activeDay.dayNumber;
            const isCompleted = day.status === "completed";

            return (
              <div
                key={day.dayNumber}
                className={cn(
                  "p-3 rounded-xl border text-center transition flex flex-col items-center gap-1 bg-white",
                  isCompleted
                    ? "border-[#5A8F6E]/50"
                    : isToday
                      ? "border-[#1A1A1A]"
                      : "border-[#EDEDED] opacity-60",
                )}
              >
                <span className="text-[10px] font-medium text-[#8A8A8A]">Hari {day.dayNumber}</span>
                <span className="text-xs font-bold my-0.5">
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-[#5A8F6E] inline stroke-[2.5]" />
                  ) : isToday ? (
                    <span className="w-2 h-2 rounded-full bg-[#1A1A1A] inline-block" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#EDEDED] inline-block" />
                  )}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    isCompleted
                      ? "text-[#5A8F6E]"
                      : isToday
                        ? "text-[#1A1A1A] font-bold"
                        : "text-[#8A8A8A]",
                  )}
                >
                  {isCompleted ? "Selesai" : isToday ? "Hari Ini" : "Nanti"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. FAQ Accordion (Clean Minimalist) */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1A1A1A]">
              Pertanyaan yang Sering Ditanyakan
            </h3>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Jawaban seputar metode mindful eating dan cara kerja DietYuk.
            </p>
          </div>
          <HelpCircle className="w-5 h-5 text-[#8A8A8A] stroke-[1.75] shrink-0" />
        </div>

        <Accordion type="single" collapsible className="w-full space-y-2 pt-1">
          {FAQS.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="border border-[#EDEDED] rounded-xl px-4 py-1 data-[state=open]:bg-white transition-colors"
            >
              <AccordionTrigger className="text-left font-display font-semibold text-xs sm:text-sm text-[#1A1A1A] hover:no-underline hover:text-[#5A8F6E]">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed pt-1 pb-3">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
