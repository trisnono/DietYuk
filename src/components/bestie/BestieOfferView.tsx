import { Link } from "@tanstack/react-router";
import { BellRing, Check, ChevronDown, Crown, Snowflake } from "lucide-react";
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
    q: "Apa bedanya versi Gratis dan DietYuk Bestie+?",
    a: "Di Bestie+, kamu didampingi Yukie AI via WhatsApp (dengan link kamera 1-klik), mendapat Streak Freeze 1x/minggu, akses Grup Chat Eksklusif, serta agenda Lari & Gym Bareng.",
  },
  {
    q: "Apakah harus foto makanan diet mahal?",
    a: "Tidak sama sekali. Makanan rumahan atau warteg porsi wajar tetap sah.",
  },
  {
    q: "Bagaimana cara bayar langganan?",
    a: "Cukup sekali bayar pakai QRIS dari aplikasi m-banking atau e-wallet mana saja. Tanpa auto-debit.",
  },
];

export function BestieOfferView() {
  const { db, setPlanPreviewTier, activateStreakFreeze } = useDietYuk();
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
      setFreezeFeedback("Fitur Streak Freeze aktif khusus member Bestie+.");
      return;
    }
    const ok = activateStreakFreeze();
    setFreezeFeedback(
      ok
        ? "❄️ Streak Freeze diaktifkan! Streak minggu ini tetap aman."
        : "Kuota Streak Freeze minggu ini (1x/minggu) sudah terpakai.",
    );
  };

  return (
    <div className="space-y-5 pb-4">
      {/* H-2 Renewal Alert */}
      {renewalAlert.show && (
        <section className="rounded-3xl bg-slate-900 text-white p-4 sm:p-5 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <BellRing className="w-5 h-5 shrink-0 mt-0.5 text-amber-300" />
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/20 mb-1">
                Pengingat H-{renewalAlert.daysLeft}
              </span>
              <p className="font-display font-extrabold text-base">
                Bestie+ berakhir{" "}
                {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="shrink-0 h-10 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs"
          >
            Perpanjang via QRIS
          </Button>
        </section>
      )}

      {/* Clean Header + Billing Toggle */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 text-center">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
          Pilih Paket DietYuk
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Mulai gratis kapan saja, atau upgrade ke Bestie+ untuk pengingat WhatsApp, Streak Freeze,
          dan komunitas bareng.
        </p>

        <div className="mt-4 inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition",
              billingCycle === "monthly" ? "dy-grad text-white shadow-xs" : "text-slate-600",
            )}
          >
            Bulanan
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("quarterly")}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5",
              billingCycle === "quarterly" ? "dy-grad text-white shadow-xs" : "text-slate-600",
            )}
          >
            <span>3 Bulan</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-extrabold",
                billingCycle === "quarterly"
                  ? "bg-white/20 text-white"
                  : "bg-slate-200 text-slate-700",
              )}
            >
              Hemat 33%
            </span>
          </button>
        </div>
      </section>

      {/* 2-Column Plans */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Starter */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-600 text-sm">{starterPlan.name}</p>
            {!isBestiePlus && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                Aktif
              </span>
            )}
          </div>
          <p className="mt-2">
            <span className="font-display font-extrabold text-3xl text-slate-900">Rp 0</span>{" "}
            <span className="text-xs text-slate-500">/ gratis</span>
          </p>

          <ul className="mt-4 space-y-2.5 text-sm text-slate-700 flex-1">
            {starterPlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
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
                Pakai Paket Gratis
              </Button>
            ) : (
              <Link
                to="/track"
                className="block w-full py-3 rounded-2xl border border-indigo-600 text-indigo-600 font-bold text-sm text-center hover:bg-indigo-50 transition"
              >
                Lanjut Gratis
              </Link>
            )}
          </div>
        </div>

        {/* Bestie+ VIP */}
        <div className="rounded-3xl dy-vip-card text-white p-5 sm:p-6 flex flex-col shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-sm text-indigo-300">DietYuk Bestie+ VIP</p>
            {isBestiePlus && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/10 text-amber-300">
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
            <span className="font-display font-extrabold text-3xl">
              {formatIdr(bestiePlan.priceIdr)}
            </span>{" "}
            <span className="text-xs text-slate-400">
              {billingCycle === "monthly" ? "/ bulan" : "/ 3 bulan"}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-indigo-300">
            {bestiePlan.dailyEquivalentLabel}
          </p>

          <ul className="mt-4 space-y-2 text-sm text-slate-200 flex-1">
            {bestiePlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2">
            <Button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full h-11 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold text-sm transition"
            >
              {isBestiePlus ? "Perpanjang via QRIS" : "Upgrade Bestie+ via QRIS"}
            </Button>
            <p className="text-[11px] text-center text-slate-400">
              Bayar sekali pakai QRIS, tanpa auto-debit.
            </p>
          </div>
        </div>
      </section>

      {/* Streak Freeze Card */}
      <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 grid place-items-center shrink-0">
            <Snowflake className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
              Streak Freeze ({remainingFreeze}/1 tersisa minggu ini)
            </h2>
            <p className="text-xs text-slate-500">
              Jaga streak tetap aman saat ada acara mendadak atau lembur.
            </p>
            {freezeFeedback && (
              <p className="mt-1 text-xs font-semibold text-brand-700">{freezeFeedback}</p>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleUseFreeze}
          className="shrink-0 h-10 rounded-xl border-sky-300 text-sky-800 hover:bg-sky-50 font-bold text-xs"
        >
          Aktifkan Streak Freeze
        </Button>
      </section>

      {/* Simple FAQ */}
      <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2.5">
        <h2 className="font-display font-extrabold text-base text-slate-900">Pertanyaan Umum</h2>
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
                className="w-full flex items-center justify-between gap-3 p-3.5 text-left text-xs sm:text-sm font-bold text-slate-900"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-brand-600 shrink-0 transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-3.5 pb-3.5 text-xs text-slate-600 leading-relaxed">{item.a}</div>
              )}
            </div>
          );
        })}
      </section>

      <CheckoutModal
        open={checkoutOpen}
        billingCycle={billingCycle}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
