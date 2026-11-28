import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Camera,
  Check,
  Coffee,
  Crown,
  Flame,
  HelpCircle,
  Moon,
  ShieldCheck,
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
import { AppFooter } from "@/components/layout/AppFooter";

const SERVICES = [
  {
    title: "Jepret Piring 3x Sehari",
    desc: "Cukup foto makanan dalam 5 detik. Tanpa stres timbang porsi, tetap sadar makan enak.",
    icon: Camera,
    badge: "Metode Asyik",
  },
  {
    title: "Teman WhatsApp Yukie AI",
    desc: "Pengingat pas jam makan, kasih masukan santai seperti ngobrol bareng bestie.",
    icon: Bot,
    badge: "Yukie AI",
  },
  {
    title: "Circle Olahraga Santai",
    desc: "Temukan teman jalan sore atau workout ringan di sekitarmu tanpa dihakimi.",
    icon: Users,
    badge: "Komunitas",
  },
  {
    title: "Streak Tanpa Tekanan",
    desc: "Bangun konsistensi harian dengan opsi jeda santai saat kamu butuh istirahat.",
    icon: Flame,
    badge: "Bebas Cemas",
  },
];

const PROGRAMS = [
  {
    id: "clean-eating-santai",
    title: "Clean Eating Santai",
    duration: "14 Hari",
    desc: "Fokus pada porsi seimbang, serat alami, dan hidrasi teratur tanpa pantangan ketat.",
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
    desc: "Aktivitas fisik ringan setelah makan untuk menjaga kestabilan energi harianmu.",
    category: "Aktivitas",
  },
];

const FAQS = [
  {
    id: "faq-1",
    q: "Masih boleh makan nasi padang atau jajan boba nggak?",
    a: "Boleh banget! Di DietYuk tidak ada makanan yang dilarang. Kuncinya adalah porsi sadar dan mindful, jadi kamu tetap bisa menikmati momen seru makan bareng teman tanpa rasa bersalah.",
  },
  {
    id: "faq-2",
    q: "Kenapa cukup modal 3 foto sehari tanpa hitung kalori ribet?",
    a: "Karena menimbang makanan dan mencatat gramasi setiap hari bikin stres dan cepat jenuh. Lewat 3 foto piring, kesadaran porsi terbangun secara alami dan jauh lebih bertahan lama.",
  },
  {
    id: "faq-3",
    q: "Bagaimana cara Yukie AI mendampingi di WhatsApp?",
    a: "Yukie mengirimkan sapaan ramah pada jam makan dengan link cepat untuk membuka kamera. Begitu 3 piring tuntas, pengingat berhenti otomatis.",
  },
  {
    id: "faq-4",
    q: "Apa manfaat bergabung di Circle Diet Bareng?",
    a: "Kamu bisa terhubung dengan teman jalan santai atau olahraga ringan di kotamu dengan suasana yang suportif, ramah, dan tanpa penghakiman.",
  },
  {
    id: "faq-5",
    q: "Apakah data foto dan catatan kesehatan tersimpan aman?",
    a: "Sangat aman. Data piring dan catatan kesehatan kamu bersifat privat, hanya dapat diakses oleh akun kamu dengan enkripsi Supabase Row Level Security (RLS).",
  },
];

export function LandingPageView() {
  return (
    <div className="min-h-dvh bg-white text-[#1A1A1A]">
      {/* 1. Header / Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#EDEDED]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#5A8F6E] text-white font-display font-bold text-sm grid place-items-center shrink-0">
              D
            </span>
            <div>
              <span className="font-display font-bold text-base tracking-tight text-[#1A1A1A] block leading-tight">
                DietYuk
              </span>
              <span className="text-[10px] font-medium text-[#8A8A8A]">with Yukie AI</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#8A8A8A]">
            <a href="#layanan" className="hover:text-[#1A1A1A] transition">
              Layanan
            </a>
            <a href="#program" className="hover:text-[#1A1A1A] transition">
              Program
            </a>
            <a href="#faq" className="hover:text-[#1A1A1A] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F7F7] border border-[#EDEDED] transition"
            >
              Masuk
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#5A8F6E] hover:bg-[#4B785D] text-white transition inline-flex items-center gap-1.5"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Landing Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-20 sm:space-y-28">
        {/* 2. Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[11px] font-semibold text-[#1A1A1A]">
            <Sparkles className="w-3.5 h-3.5 text-[#5A8F6E]" />
            <span>Diet Menyenangkan Bareng Bestie & AI</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-[#1A1A1A] tracking-tight leading-[1.15]">
            Diet Menyenangkan Tanpa Pantangan dan Rasa Bersalah
          </h1>

          <p className="text-sm sm:text-base text-[#8A8A8A] leading-relaxed max-w-2xl mx-auto">
            Cukup jepret 3 piring sehari bareng Yukie AI dan circle suportif di sekitarmu. Tetap
            bisa makan enak bareng teman, tanpa timbang gramasi, dan tanpa dihakimi.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm transition inline-flex items-center justify-center gap-2"
            >
              <span>Mulai Perjalanan Sehat</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#layanan"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-[#EDEDED] bg-white hover:bg-[#F7F7F7] text-[#1A1A1A] font-semibold text-sm transition text-center"
            >
              Lihat Cara Kerjanya
            </a>
          </div>

          <p className="text-xs text-[#8A8A8A] pt-1">
            Gratis mulai hari ini • Ramah pemula • 100% Bebas stres
          </p>

          {/* Clean Mockup Card Preview */}
          <div className="pt-6">
            <div className="rounded-2xl border border-[#EDEDED] bg-white p-5 sm:p-7 text-left space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EDEDED]">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8A8A]">
                    Simulasi Harian
                  </span>
                  <h3 className="font-display font-bold text-base text-[#1A1A1A]">
                    Pola Makan Hari Ini
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                    <Flame className="w-3.5 h-3.5 text-[#8A8A8A]" /> 6 Hari Beruntun
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#5A8F6E]">
                    <Check className="w-3.5 h-3.5" /> 3/3 Foto Selesai
                  </span>
                </div>
              </div>

              {/* 3 Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-[#EDEDED] bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                      <Coffee className="w-3.5 h-3.5 stroke-[1.75]" />
                    </span>
                    <span className="text-[10px] font-semibold text-[#5A8F6E] inline-flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Tercatat
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8A8A8A]">Pagi</p>
                    <p className="text-xs font-bold text-[#1A1A1A]">Sarapan Bergizi</p>
                    <p className="font-display font-bold text-base text-[#1A1A1A] mt-0.5">
                      ~420 <span className="text-[10px] font-normal text-[#8A8A8A]">kkal</span>
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[#EDEDED] bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                      <Utensils className="w-3.5 h-3.5 stroke-[1.75]" />
                    </span>
                    <span className="text-[10px] font-semibold text-[#5A8F6E] inline-flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Tercatat
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8A8A8A]">Siang</p>
                    <p className="text-xs font-bold text-[#1A1A1A]">Makan Siang Enak</p>
                    <p className="font-display font-bold text-base text-[#1A1A1A] mt-0.5">
                      ~640 <span className="text-[10px] font-normal text-[#8A8A8A]">kkal</span>
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[#EDEDED] bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                      <Moon className="w-3.5 h-3.5 stroke-[1.75]" />
                    </span>
                    <span className="text-[10px] font-semibold text-[#5A8F6E] inline-flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Tercatat
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8A8A8A]">Malam</p>
                    <p className="text-xs font-bold text-[#1A1A1A]">Makan Malam Santai</p>
                    <p className="font-display font-bold text-base text-[#1A1A1A] mt-0.5">
                      ~540 <span className="text-[10px] font-normal text-[#8A8A8A]">kkal</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Section Layanan ("Mulai Jelajahi DietYuk") */}
        <section id="layanan" className="space-y-8 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-semibold text-[#5A8F6E] uppercase tracking-wider">
              Layanan & Fitur
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1A1A1A]">
              Mulai Jelajahi DietYuk
            </h2>
            <p className="text-xs sm:text-sm text-[#8A8A8A]">
              Semua yang kamu butuhkan untuk hidup sehat dengan santai, tanpa ribet dan tanpa
              tekanan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="rounded-2xl border border-[#EDEDED] bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center text-[#1A1A1A]">
                      <Icon className="w-4 h-4 stroke-[1.75]" />
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#8A8A8A]">
                      {srv.badge}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-sm text-[#1A1A1A]">{srv.title}</h3>
                    <p className="text-xs text-[#8A8A8A] leading-relaxed">{srv.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Section Program Pilihan */}
        <section id="program" className="space-y-8 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-semibold text-[#5A8F6E] uppercase tracking-wider">
              Panduan Terarah
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1A1A1A]">
              Program Pilihan Sesuai Gaya Hidupmu
            </h2>
            <p className="text-xs sm:text-sm text-[#8A8A8A]">
              Pilih ritme yang paling cocok untuk keseharianmu tanpa harus mengubah drastis
              jadwalmu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROGRAMS.map((prog) => (
              <div
                key={prog.id}
                className="rounded-2xl border border-[#EDEDED] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
                  <span className="px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[10px] font-semibold text-[#1A1A1A]">
                    {prog.category}
                  </span>
                  <span className="font-medium text-[#1A1A1A]">{prog.duration}</span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-base text-[#1A1A1A]">{prog.title}</h3>
                  <p className="text-xs text-[#8A8A8A] leading-relaxed">{prog.desc}</p>
                </div>
                <div className="pt-2 border-t border-[#EDEDED]">
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-[#5A8F6E] hover:underline inline-flex items-center gap-1"
                  >
                    Ikuti Program Ini &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Section FAQ */}
        <section id="faq" className="space-y-8 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-semibold text-[#5A8F6E] uppercase tracking-wider">
              Tanya Jawab
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#1A1A1A]">
              Pertanyaan yang Sering Ditanyakan
            </h2>
            <p className="text-xs sm:text-sm text-[#8A8A8A]">
              Semua hal yang perlu kamu tahu tentang diet menyenangkan di DietYuk.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <Accordion type="single" collapsible className="w-full space-y-2.5">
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
          </div>
        </section>

        {/* 6. Section CTA Banner Bawah */}
        <section className="rounded-2xl border border-[#EDEDED] bg-white p-8 sm:p-12 text-center space-y-5">
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#1A1A1A]">
            Siap Menjalani Diet Menyenangkan Hari Ini?
          </h2>
          <p className="text-xs sm:text-sm text-[#8A8A8A] max-w-md mx-auto leading-relaxed">
            Gabung ribuan anak muda yang hidup sehat dengan santai, bahagia, dan tetap bisa
            menikmati makanan enak bersama teman.
          </p>
          <div className="pt-2">
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-sm transition inline-flex items-center gap-2"
            >
              <span>Daftar Gratis Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      {/* 7. Footer */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <AppFooter />
      </div>
    </div>
  );
}
