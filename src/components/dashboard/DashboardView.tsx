import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Crown,
  Flame,
  HelpCircle,
  Scale,
  Sparkles,
  TrendingDown,
  Users,
  Zap,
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
const SLOT_INFO: Record<MissionSlot, { emoji: string; name: string; waktu: string }> = {
  pagi: { emoji: "🍳", name: "Sarapan Segar", waktu: "Pagi" },
  siang: { emoji: "🥗", name: "Makan Siang Asyik", waktu: "Siang" },
  malam: { emoji: "🍲", name: "Makan Malam Santai", waktu: "Malam" },
};

const SERVICES = [
  {
    title: "Jepret Piring 3x Sehari",
    desc: "Foto makananmu dalam 5 detik. Tanpa stres timbang porsi, tetap sadar makan enak.",
    icon: Camera,
    badge: "Metode Asyik",
    href: "/track",
  },
  {
    title: "Teman WhatsApp Yukie AI",
    desc: "Pengingat ramah pas jam makan, kasih masukan santai kayak chat sama sahabat sendiri.",
    icon: Bot,
    badge: "Yukie AI",
    href: "/yukie",
  },
  {
    title: "Circle Olahraga Santai",
    desc: "Temukan teman jalan sore atau workout tipis-tipis di kotamu tanpa dihakimi.",
    icon: Users,
    badge: "Anti Sendirian",
    href: "/circle",
  },
  {
    title: "Streak Anti Gagal",
    desc: "Kumpulin api streak harianmu! Ada fitur jeda mingguan kalo lagi pengen libur santai.",
    icon: Flame,
    badge: "Bikin Nagih",
    href: "/bestie",
  },
];

const FAQS = [
  {
    id: "faq-1",
    q: "Masih boleh makan nasi padang atau jajan boba nggak?",
    a: "Boleh banget! Di DietYuk nggak ada makanan musuh. Kuncinya porsi santai & sadar piring, jadi kamu tetap bisa nongkrong asyik bareng teman.",
  },
  {
    id: "faq-2",
    q: "Kenapa cuma modal 3 foto sehari tanpa hitung kalori ribet?",
    a: "Karena nimbang makanan dan ngetik gramasi setiap hari itu bikin capek mental. Lewat 3 jepretan piring, otakmu otomatis mindful tanpa rasa tertekan.",
  },
  {
    id: "faq-3",
    q: "Gimana cara Yukie AI nemenin di WhatsApp?",
    a: "Yukie bakal nge-chat ramah pas jam makan dengan link 1-klik buka kamera. Begitu 3 piringmu beres, Yukie otomatis berhenti biar waktu istirahatmu tenang.",
  },
  {
    id: "faq-4",
    q: "Apa serunya gabung Diet Bareng?",
    a: "Kamu bisa ketemu circle jalan santai CFD atau gym pemula di kotamu. Semuanya suportif, anti-judge, dan tujuannya have fun bareng!",
  },
  {
    id: "faq-5",
    q: "Foto piring makananku aman & privat nggak?",
    a: "Sangat aman dan privat! Foto kamu cuma bisa dilihat sama kamu sendiri dan dilindungi enkripsi database Supabase.",
  },
  {
    id: "faq-6",
    q: "Gimana cara langganan Bestie+?",
    a: "Cukup sekali scan QRIS (GoPay, ShopeePay, BCA, dll). Tanpa kartu kredit dan tanpa potong saldo diam-diam!",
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
    if (completedMissionsCount === 3)
      return "Piring hari ini tuntas! Perut kenyang, hati senang 🎉";
    if (nextSlot === "malam") return "Makan malam santai dulu yuk, jangan lupa dijepret ya 🌙";
    if (nextSlot === "siang") return "Udah masuk jam makan siang nih, mau makan apa hari ini? ☀️";
    return "Pagi bestie! Awali hari dengan sarapan yang bikin happy 🌅";
  };

  const getButtonText = () => {
    if (completedMissionsCount === 3) return "Cek Piring Enak Hari Ini";
    if (nextSlot === "malam") return "Jepret Makan Malam Santai Sekarang 🍲";
    if (nextSlot === "siang") return "Jepret Makan Siang Asyik Sekarang 🥗";
    return "Jepret Sarapan Segar Sekarang 🍳";
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-4">
      {/* H-2 Subscription Renewal Reminder Banner */}
      {renewalAlert.show && (
        <section className="rounded-3xl bg-slate-900 text-white p-4 sm:p-5 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/20 mb-1">
              Pengingat Perpanjangan H-{renewalAlert.daysLeft}
            </span>
            <p className="font-display font-extrabold text-sm sm:text-base">
              Paket Bestie+ berakhir{" "}
              {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}.
            </p>
          </div>
          <Link
            to="/bestie"
            className="shrink-0 px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold text-center transition"
          >
            Perpanjang QRIS
          </Link>
        </section>
      )}

      {/* 1. Header Ringkas & Human */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full dy-grad text-white font-display font-extrabold text-sm grid place-items-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              Hai, <span className="font-semibold text-slate-800">{db.user.name}</span> •{" "}
              {db.user.city}
            </p>
            <h2 className="font-display font-extrabold text-lg text-slate-900 leading-tight truncate">
              {getGreetingHeadline()}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold">
            <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
            {db.streak.currentStreak} Hari Beruntun
          </span>
        </div>
      </section>

      {/* Target Kalori & Progress Berat Badan (Live Health Sync) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Target Kalori Harian Card */}
        <div className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Target Kalori Harian
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-2xl text-slate-900">
                {db.user.dailyCalorieTarget ?? 1600}
              </span>
              <span className="text-xs font-bold text-emerald-600">kkal / hari</span>
            </div>
            <p className="text-[11px] text-slate-500">Porsi seimbang tanpa ribet timbang gramasi</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100/80 text-emerald-600 grid place-items-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        {/* Progress Berat Badan Card */}
        <div className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Progres Berat Badan
              </span>
              {db.user.bmi && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  BMI {db.user.bmi}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-2xl text-slate-900">
                {db.user.weightKg ?? 58} kg
              </span>
              <span className="text-xs font-semibold text-slate-400">
                → Target {db.user.targetWeightKg ?? 52} kg
              </span>
            </div>
            <Link
              to="/profile"
              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Update Berat di Profil &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-700 grid place-items-center shrink-0">
            <Scale className="w-6 h-6 text-emerald-600" />
          </div>
        </div>
      </section>

      {/* 2. Kartu Piring Hari Ini (Clean, Real Human Copy, Eye Catching) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-extrabold text-lg text-slate-900">
              Piring Enak Hari Ini 🍽️
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cukup jepret 3x pas makan. Nasi padang, ayam geprek, atau es boba tetep sah dinikmati!
            </p>
          </div>
          <span
            className={cn(
              "font-display font-extrabold text-xs px-3 py-1 rounded-full shrink-0",
              completedMissionsCount === 3
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-indigo-50 border border-indigo-100 text-indigo-700",
            )}
          >
            {completedMissionsCount} dari 3 Foto
          </span>
        </div>

        {/* 3 Food Slots */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {SLOT_ORDER.map((slot) => {
            const mission = activeDay.missions[slot];
            const info = SLOT_INFO[slot];
            const isCompleted = mission.completed;
            const isNext = slot === nextSlot;

            return (
              <Link
                key={slot}
                to="/track"
                search={{ slot }}
                className={cn(
                  "rounded-2xl p-3.5 sm:p-4 border text-center transition flex flex-col items-center justify-between min-h-[110px]",
                  isCompleted
                    ? "bg-emerald-50/50 border-emerald-200 text-slate-900"
                    : isNext
                      ? "bg-indigo-50/40 border-indigo-400 text-slate-900 ring-2 ring-indigo-500/15"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300",
                )}
              >
                <div className="flex items-center justify-between w-full text-[11px] font-bold text-slate-500">
                  <span>{info.waktu}</span>
                  {isCompleted && <span className="text-emerald-600 text-xs">✓</span>}
                </div>

                <div className="my-1.5 text-2xl">
                  {isCompleted ? (
                    (mission.photoEmoji ?? info.emoji)
                  ) : (
                    <span className="opacity-75">{info.emoji}</span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">{info.name}</p>
                  <span
                    className={cn(
                      "text-[10px] font-extrabold block mt-0.5",
                      isCompleted
                        ? "text-emerald-700"
                        : isNext
                          ? "text-indigo-600"
                          : "text-slate-400",
                    )}
                  >
                    {isCompleted ? "Tercatat" : "+ Foto"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Big Human Primary Action Button */}
        <Link
          to="/track"
          search={{ slot: nextSlot ?? undefined }}
          className="w-full py-3.5 px-4 rounded-2xl dy-grad text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition"
        >
          <Camera className="w-4 h-4" />
          <span>{getButtonText()}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 3. Catatan Teman Diet dari Yukie (Warm, Friendly, Zero AI Slop) */}
      <section className="rounded-3xl bg-slate-100/70 border border-slate-200/90 p-4 sm:p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 grid place-items-center text-xl shrink-0 shadow-xs">
          {persona.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs font-bold text-slate-900">{persona.name}</p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-slate-200">
              Teman Dietmu
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {completedMissionsCount === 3
              ? "Hari ini keren banget, 3 piring udah tercatat rapi! Istirahat yang cukup ya biar metabolisme tetap optimal. 🌟"
              : nextSlot === "malam"
                ? "Makan malam santai aja, nggak usah takut nasi. Kuncinya makan sebelum jam 8 malam dan minum air putih segelas dulu."
                : nextSlot === "siang"
                  ? "Kalau makan di luar, pilih yang ada sayur dan lauk berprotein. Santai aja, nggak ada makanan yang dilarang!"
                  : "Mulai pagimu dengan sarapan ringan dan air hangat. Nggak perlu diet menyiksa buat dapet hasil yang konsisten!"}
          </p>
        </div>
      </section>

      {/* 4. Konsistensi Minggu Ini (Sederhana, Bersih, Manusiawi) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-base text-slate-900">
            Perjalanan Minggu Ini
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Rekor: <b className="text-slate-800">{db.streak.longestStreak} hari</b>
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-6 gap-2">
          {db.days.slice(0, 6).map((day) => {
            const isToday = day.dayNumber === activeDay.dayNumber;
            const isCompleted = day.status === "completed";

            return (
              <div
                key={day.dayNumber}
                className={cn(
                  "p-2.5 rounded-2xl border text-center transition flex flex-col items-center gap-1",
                  isCompleted
                    ? "bg-emerald-50/60 border-emerald-200 text-slate-900"
                    : isToday
                      ? "bg-indigo-50/60 border-indigo-400 text-indigo-900 ring-2 ring-indigo-500/15"
                      : "bg-slate-50 border-slate-200 text-slate-500 opacity-80",
                )}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Hari {day.dayNumber}
                </span>
                <span className="text-base my-0.5">
                  {isCompleted ? "✅" : isToday ? "📸" : "⏳"}
                </span>
                <span className="text-[10px] font-extrabold">
                  {isCompleted ? "Selesai" : isToday ? "Hari Ini" : "Nanti"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Menu Pendukung (Diet Bareng & Bestie+) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 dy-scroll-fade dy-delay-1">
        <Link
          to="/circle"
          className="rounded-3xl bg-white border border-slate-200/90 p-4 hover:border-slate-300 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 grid place-items-center text-slate-800 shrink-0">
              <Users className="w-5 h-5 text-indigo-600" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900 truncate">Diet Bareng</p>
              <p className="text-xs text-slate-500 truncate">
                Cari teman lari atau gym santai di {db.user.city}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          to="/bestie"
          className="rounded-3xl bg-slate-900 text-white p-4 hover:bg-slate-800 transition flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-white/10 grid place-items-center text-amber-300 shrink-0">
              <Crown className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold truncate">
                {isBestiePlus ? "Bestie+ VIP Aktif" : "Upgrade Bestie+"}
              </p>
              <p className="text-xs text-slate-300 truncate">
                {isBestiePlus
                  ? "Pengingat WA & Streak Freeze"
                  : "Pengingat WA & Komunitas Eksklusif"}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
        </Link>
      </div>

      {/* 6. Layanan & Fitur DietYuk (Eye-Catching & Scroll Animated) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs dy-scroll-fade dy-delay-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100 mb-1">
              Kenapa DietYuk Beda? ✨
            </span>
            <h3 className="font-display font-extrabold text-lg text-slate-900">
              Semua Jadi Ringan Kalo Bareng-Bareng 🌿
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cara santai yang bikin perjalanan sehatmu anti bosen dan anti ribet.
            </p>
          </div>
          <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {SERVICES.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <Link
                key={srv.title}
                to={srv.href}
                className={cn(
                  "p-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-indigo-300 transition flex flex-col justify-between gap-3 group dy-scroll-fade",
                  idx === 1 && "dy-delay-1",
                  idx === 2 && "dy-delay-2",
                  idx === 3 && "dy-delay-3",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 grid place-items-center text-indigo-600 shadow-2xs group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                    {srv.badge}
                  </span>
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {srv.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{srv.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ / Tanya Jawab (Accordion Interaktif) */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs dy-scroll-fade dy-delay-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 mb-1">
              FAQ • Tanya Jawab
            </span>
            <h3 className="font-display font-extrabold text-lg text-slate-900">
              Pertanyaan yang Sering Ditanyakan
            </h3>
          </div>
          <HelpCircle className="w-5 h-5 text-slate-400 shrink-0" />
        </div>

        <Accordion type="single" collapsible className="w-full space-y-2 pt-1">
          {FAQS.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="border border-slate-200 rounded-2xl px-4 py-1 data-[state=open]:bg-slate-50/70 transition-colors"
            >
              <AccordionTrigger className="text-left font-display font-bold text-xs sm:text-sm text-slate-800 hover:no-underline hover:text-indigo-600">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1 pb-3">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
