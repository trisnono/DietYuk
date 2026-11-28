import { Link } from "@tanstack/react-router";
import { BellRing, Check, ChevronDown, Clock, Crown, Snowflake, Sparkles } from "lucide-react";
import { useState } from "react";

import { CheckoutModal } from "@/components/bestie/CheckoutModal";
import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { SUBSCRIPTION_PLANS } from "@/config/dietyuk-constants";
import { cn } from "@/lib/utils";
import { formatIdr, shouldShowRenewalReminder } from "@/services/dietyuk-db";
import type { BillingCycle } from "@/types/dietyuk";

const FAQS = [
  {
    q: "Apa bedanya pakai versi Gratis sama langganan DietYuk Bestie+?",
    a: "Di versi Gratis kamu jalan sendiri dan cuma ngandelin notif aplikasi (yang sering ke-swipe 😅). Di Bestie+, kamu dijagain Yukie AI langsung lewat chat WhatsApp + link kamera 1-klik, punya Streak Freeze, masuk Grup Chat Eksklusif member, dan bisa ikutan Lari/Gym Bareng. Intinya: susah gagal.",
  },
  {
    q: "Grup chat Bestie+ dan acara Diet Bareng (lari/gym bareng) itu isinya siapa saja?",
    a: "100% member Bestie+ yang berlangganan aktif. Jadi lingkungannya terkurasi, positif, suportif, dan bebas spam/iklan. Kamu bebas pilih ikut sesi offline sekota atau virtual challenge dari rumah.",
  },
  {
    q: "Apakah harus foto makanan diet mahal?",
    a: "Nggak sama sekali! Makanan rumahan, warteg, atau nasi padang dengan porsi terkontrol tetap sah. DietYuk fokus ke kebiasaan, bukan menu mahal.",
  },
  {
    q: "Apakah Yukie AI bakal spam chat WhatsApp saya?",
    a: "Nggak. Yukie otomatis berhenti begitu progresmu 3/3, punya Quiet Hours jam 22.00–06.30, dan kamu bisa ketik PAUSE kapan aja buat jeda pengingat.",
  },
  {
    q: "Bagaimana cara bayarnya kalau saya nggak punya kartu kredit?",
    a: "Gampang! Bayar sekali transaksi pakai QRIS (scan langsung atau simpan gambar QR ke galeri, lalu upload dari aplikasi m-banking atau e-wallet mana saja yang mendukung QRIS). Verifikasi otomatis tanpa auto-debit.",
  },
];

export function BestieOfferView() {
  const { db, setPlanPreviewTier, activateStreakFreeze, simulateRenewalH2 } = useDietYuk();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("quarterly");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [freezeFeedback, setFreezeFeedback] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const starterPlan = SUBSCRIPTION_PLANS[0]!;
  const bestiePlan = SUBSCRIPTION_PLANS.find((p) => p.cycle === billingCycle)!;
  const remainingFreeze = Math.max(
    0,
    db.streak.freezeAvailablePerWeek - db.streak.freezeUsedThisWeek,
  );
  const renewalAlert = shouldShowRenewalReminder(db.user);

  const handleUseFreeze = () => {
    if (!isBestiePlus) {
      setFreezeFeedback("Streak Freeze aktif khusus member Bestie+ 💜");
      return;
    }
    const ok = activateStreakFreeze();
    setFreezeFeedback(
      ok
        ? "❄️ Streak Freeze diaktifkan! Streak minggu ini aman dari acara mendadak."
        : "Kuota Streak Freeze minggu ini (1x/minggu) sudah terpakai.",
    );
  };

  return (
    <div className="space-y-6 pb-4">
      {/* H-2 Renewal Notification Alert (When <= 2 days left) */}
      {renewalAlert.show && (
        <section className="dy-pop rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 sm:p-5 shadow-lg space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-2xl bg-white/20 grid place-items-center shrink-0">
                <BellRing className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-100">
                  Notifikasi Perpanjangan H-{renewalAlert.daysLeft}
                </p>
                <h2 className="font-display font-extrabold text-base sm:text-lg">
                  Paket Bestie+ kamu berakhir{" "}
                  {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}!
                </h2>
                <p className="text-xs text-amber-50">
                  Tanpa auto-debit! Yuk perpanjang manual via QRIS biar Yukie AI WA, Grup Chat
                  Bestie+, & Streak Freeze nggak ke-pause.
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="shrink-0 h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs"
            >
              Perpanjang via QRIS 🚀
            </Button>
          </div>
        </section>
      )}

      {/* Persuasive Header + Billing Toggle */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 text-center shadow-xs">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full bg-indigo-50 text-brand-700 border border-indigo-200">
          <Sparkles className="w-3.5 h-3.5" />
          DIETYUK BESTIE+ • VIP ACCOUNTABILITY & CIRCLE PASS
        </span>

        <h1 className="mt-3 font-display font-extrabold text-2xl sm:text-3xl leading-tight text-slate-900 max-w-2xl mx-auto">
          Investasi Seharga Segelas Es Kopi, Biar Resolusi Dietmu{" "}
          <span className="dy-grad-text">Nggak Jadi Wacana.</span>
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          80%+ member Bestie+ sukses tuntasin 3/3 foto tiap hari karena dijagain Yukie AI di WA &
          punya circle lari/gym bareng.
        </p>

        {/* Billing Cycle Toggle */}
        <div className="mt-5 inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={cn(
              "px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition",
              billingCycle === "monthly" ? "dy-grad text-white shadow-sm" : "text-slate-600",
            )}
          >
            Paket Bulanan
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("quarterly")}
            className={cn(
              "px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5",
              billingCycle === "quarterly" ? "dy-grad text-white shadow-sm" : "text-slate-600",
            )}
          >
            <span>Hemat 3 Bulan</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-600 font-extrabold">
              -33% 🔥
            </span>
          </button>
        </div>

        <p className="mt-2.5 text-xs font-bold text-emerald-600 min-h-4">
          {billingCycle === "quarterly"
            ? "🔥 Paling laris! Kamu hemat Rp 28.000 dibanding bayar bulanan"
            : "Fleksibel bulanan, tanpa komitmen jangka panjang"}
        </p>
      </section>

      {/* Starter vs DietYuk Bestie+ Pricing Cards (RWD 1-col -> 2-col) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {/* Card 1: Starter */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 flex flex-col">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-500 text-sm">{starterPlan.name}</p>
            {!isBestiePlus && (
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                PAKET KAMU
              </span>
            )}
          </div>
          <p className="mt-2">
            <span className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Rp 0
            </span>{" "}
            <span className="text-xs sm:text-sm text-slate-500">/ gratis selamanya</span>
          </p>

          <ul className="mt-5 space-y-3 text-sm text-slate-700 flex-1">
            {starterPlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-mint shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            {isBestiePlus ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setPlanPreviewTier("starter")}
                className="w-full h-11 rounded-2xl border-slate-300 font-bold text-xs"
              >
                Kembali ke Simulasi Starter
              </Button>
            ) : (
              <Link
                to="/track"
                className="block w-full py-3 rounded-2xl border-2 border-brand-500 text-brand-600 font-bold text-sm text-center hover:bg-indigo-50 transition"
              >
                Lanjut Pakai Gratis
              </Link>
            )}
          </div>
        </div>

        {/* Card 2: DietYuk Bestie+ VIP */}
        <div className="relative rounded-3xl dy-vip-card text-white p-6 flex flex-col shadow-2xl shadow-indigo-950/25">
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-extrabold px-4 py-1 rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 shadow-md">
            ⭐ PALING BANYAK DIPILIH
          </span>

          <div className="flex items-center justify-between gap-2 mt-1">
            <p className="font-bold text-sm bg-gradient-to-r from-violet-400 to-emerald-400 bg-clip-text text-transparent">
              DietYuk Bestie+ • VIP Circle Pass
            </p>
            {isBestiePlus && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                <Crown className="w-3 h-3" /> AKTIF
              </span>
            )}
          </div>

          <div className="mt-2">
            {bestiePlan.originalPriceIdr && (
              <span className="text-slate-400 line-through text-sm mr-2">
                {formatIdr(bestiePlan.originalPriceIdr)}
              </span>
            )}
            <span className="font-display font-extrabold text-3xl sm:text-4xl">
              {formatIdr(bestiePlan.priceIdr)}
            </span>{" "}
            <span className="text-xs sm:text-sm text-slate-400">
              {billingCycle === "monthly" ? "/ bulan" : "/ 3 bulan"}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-emerald-400">
            {bestiePlan.dailyEquivalentLabel}
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-slate-200 flex-1">
            {bestiePlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span className="text-emerald-400 font-bold shrink-0">✅</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2.5">
            <Button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-emerald-500 font-extrabold text-sm sm:text-base text-white hover:opacity-95 shadow-lg shadow-indigo-500/25"
            >
              {isBestiePlus ? "Perpanjang Bestie+ via QRIS 🚀" : "Ambil Akses Bestie+ via QRIS 🚀"}
            </Button>
            <p className="text-[11px] text-center text-slate-400">
              Sekali bayar via QRIS, tanpa auto-debit jebakan • Bisa pause pengingat kapan saja
            </p>
            <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-bold text-slate-300">
              <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700">
                QRIS Nasional (Semua M-Banking & E-Wallet)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Streak Freeze & Weekly Collage Card */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full">
            <Snowflake className="w-3.5 h-3.5" />
            Pilar 5 • Streak Freeze (1x/Minggu) & Kolase WA
          </div>
          <h2 className="font-display font-extrabold text-lg text-slate-900">
            Kondangan atau lembur mendadak? Streak nggak bakal hangus!
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Member Bestie+ dapat 1x Streak Freeze tiap minggu + Kolase Rekap Foto Mingguan otomatis
            ke WhatsApp yang siap dipamer ke IG Story/TikTok.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">Sisa Streak Freeze Minggu Ini:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
              {remainingFreeze}/1 Tersedia
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleUseFreeze}
            className="w-full rounded-xl h-10 font-bold text-xs border-sky-300 text-sky-800 hover:bg-sky-50"
          >
            <Snowflake className="w-3.5 h-3.5 mr-1" />
            Simulasi Pakai Streak Freeze
          </Button>
          {freezeFeedback && (
            <p className="text-[11px] font-semibold text-brand-700">{freezeFeedback}</p>
          )}
        </div>
      </section>

      {/* Pain Point vs Solution */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white border border-rose-200/80 p-5">
          <h2 className="font-display font-extrabold text-base text-rose-600">
            😩 Kenapa Diet Sebelumnya Gagal di Minggu Pertama?
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-600">
            <li>❌ Ribet hitung kalori & nimbang nasi tiap makan.</li>
            <li>❌ Notifikasi aplikasi biasa gampang di-swipe.</li>
            <li>❌ Diet sendirian gampang kendor & nggak ada yang nyemangatin.</li>
            <li>❌ Langganan ribet harus pakai kartu kredit.</li>
          </ul>
        </div>
        <div className="rounded-3xl dy-grad text-white p-5 shadow-lg shadow-indigo-500/20">
          <h2 className="font-display font-extrabold text-base">
            🚀 Kenapa Bareng DietYuk Pasti Jalan?
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-indigo-50">
            <li>✅ Cukup jepret 3x sehari, tanpa angka kalori & timbangan.</li>
            <li>✅ Diingetin halus Yukie AI langsung di WhatsApp (1-klik kamera).</li>
            <li>✅ Grup Chat Eksklusif + partner Lari & Gym Bareng sekota.</li>
            <li>✅ Bayar sat-set pakai QRIS (semua m-banking & e-wallet bisa scan).</li>
          </ul>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6">
        <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
          Masih ragu? Sini kita jawab 👇
        </h2>
        <div className="mt-4 space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 p-4 text-left text-xs sm:text-sm font-bold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-brand-600 shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Membership Expiry & H-2 Renewal Notification Simulator */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
            <Clock className="w-3.5 h-3.5" />
            Status Langganan & Pengingat H-2
          </div>
          <p className="text-sm font-extrabold text-slate-900">
            {isBestiePlus && db.user.subscriptionExpiresAt
              ? `Bestie+ (${db.user.billingCycle === "monthly" ? "Bulanan" : "Hemat 3 Bulan"}) aktif s/d ${new Date(
                  db.user.subscriptionExpiresAt,
                ).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}`
              : "Saat ini kamu menggunakan paket Starter (Rp 0)"}
          </p>
          <p className="text-xs text-slate-500">
            Karena tanpa auto-debit jebakan, DietYuk mengirim pengingat otomatis saat masa aktif
            tersisa 2 hari (H-2).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={simulateRenewalH2}
          className="shrink-0 h-10 rounded-xl border-amber-300 text-amber-800 hover:bg-amber-50 font-bold text-xs"
        >
          <BellRing className="w-3.5 h-3.5" />
          Simulasi Notif H-2
        </Button>
      </section>

      {/* Checkout Modal (QRIS + GoPay/OVO/DANA/ShopeePay + 15-Min Timer) */}
      <CheckoutModal
        open={checkoutOpen}
        billingCycle={billingCycle}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
