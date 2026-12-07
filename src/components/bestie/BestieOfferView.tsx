import { Link, useNavigate } from "@tanstack/react-router";
import { BellRing, Check, ChevronDown, Crown, Snowflake } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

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
  const navigate = useNavigate();
  const { db, authUser, setPlanPreviewTier, activateStreakFreeze } = useDietYuk();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("quarterly");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [freezeFeedback, setFreezeFeedback] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleOpenCheckout = () => {
    if (!authUser) {
      toast.info("Silakan masuk atau daftar akun terlebih dahulu agar status Bestie+ VIP tersimpan aman.");
      void navigate({ to: "/login" });
      return;
    }
    setCheckoutOpen(true);
  };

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
        ? "Streak Freeze diaktifkan. Streak minggu ini tetap aman."
        : "Kuota Streak Freeze minggu ini (1x/minggu) sudah terpakai.",
    );
  };

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Renewal Alert */}
      {renewalAlert.show && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <BellRing className="w-5 h-5 shrink-0 mt-0.5 text-[#5A8F6E] stroke-[1.75]" />
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] mb-1">
                Pengingat H-{renewalAlert.daysLeft}
              </span>
              <p className="font-display font-bold text-base text-[#1A1A1A]">
                Bestie+ berakhir{" "}
                {renewalAlert.daysLeft === 0 ? "hari ini" : `${renewalAlert.daysLeft} hari lagi`}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={handleOpenCheckout}
            className="shrink-0 h-10 px-4 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
          >
            Perpanjang via QRIS
          </Button>
        </section>
      )}

      {/* Header + Billing Toggle */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 sm:p-8 text-center">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1A1A1A]">
          Pilih Paket DietYuk
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#8A8A8A] max-w-lg mx-auto">
          Mulai gratis kapan saja, atau upgrade ke Bestie+ untuk pendampingan WhatsApp, Streak
          Freeze, dan circle komunitas.
        </p>

        <div className="mt-5 inline-flex p-1 rounded-xl bg-[#F7F7F7] border border-[#EDEDED]">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-semibold transition",
              billingCycle === "monthly" ? "bg-[#1A1A1A] text-white" : "text-[#8A8A8A]",
            )}
          >
            Bulanan
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("quarterly")}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5",
              billingCycle === "quarterly" ? "bg-[#1A1A1A] text-white" : "text-[#8A8A8A]",
            )}
          >
            <span>3 Bulan</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded font-bold",
                billingCycle === "quarterly"
                  ? "bg-white/20 text-white"
                  : "bg-white border border-[#EDEDED] text-[#1A1A1A]",
              )}
            >
              Hemat 33%
            </span>
          </button>
        </div>
      </section>

      {/* 2 Plans */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Starter */}
        <div className="rounded-2xl bg-white border border-[#EDEDED] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="font-bold text-[#1A1A1A] text-sm">{starterPlan.name}</p>
              {!isBestiePlus && (
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                  Aktif
                </span>
              )}
            </div>
            <p className="mt-3">
              <span className="font-display font-bold text-3xl text-[#1A1A1A]">Rp 0</span>{" "}
              <span className="text-xs text-[#8A8A8A]">/ gratis</span>
            </p>

            <ul className="mt-4 space-y-2 text-xs text-[#4A4A4A]">
              {starterPlan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#5A8F6E] shrink-0 mt-0.5 stroke-[2]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            {isBestiePlus ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setPlanPreviewTier("starter")}
                className="w-full h-11 rounded-xl border-[#EDEDED] font-semibold text-xs text-[#1A1A1A]"
              >
                Pakai Paket Gratis
              </Button>
            ) : (
              <Link
                to="/track"
                className="block w-full py-2.5 rounded-xl border border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs text-center hover:bg-[#F7F7F7] transition"
              >
                Lanjut Gratis
              </Link>
            )}
          </div>
        </div>

        {/* Bestie+ VIP */}
        <div className="rounded-2xl bg-white border border-[#5A8F6E] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-sm text-[#5A8F6E]">DietYuk Bestie+ VIP</p>
              {isBestiePlus && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#5A8F6E] text-white">
                  <Crown className="w-3 h-3" /> AKTIF
                </span>
              )}
            </div>

            <div className="mt-3">
              {bestiePlan.originalPriceIdr && (
                <span className="text-[#8A8A8A] line-through text-sm mr-2">
                  {formatIdr(bestiePlan.originalPriceIdr)}
                </span>
              )}
              <span className="font-display font-bold text-3xl text-[#1A1A1A]">
                {formatIdr(bestiePlan.priceIdr)}
              </span>{" "}
              <span className="text-xs text-[#8A8A8A]">
                {billingCycle === "monthly" ? "/ bulan" : "/ 3 bulan"}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-[#5A8F6E]">
              {bestiePlan.dailyEquivalentLabel}
            </p>

            <ul className="mt-4 space-y-2 text-xs text-[#4A4A4A]">
              {bestiePlan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#5A8F6E] shrink-0 mt-0.5 stroke-[2]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2">
            <Button
              type="button"
              onClick={handleOpenCheckout}
              className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs transition"
            >
              {isBestiePlus
                ? "Perpanjang via QRIS"
                : authUser
                  ? "Upgrade Bestie+ via QRIS"
                  : "Masuk & Upgrade Bestie+ via QRIS"}
            </Button>
            <p className="text-[11px] text-center text-[#8A8A8A]">
              {authUser
                ? "Bayar sekali pakai QRIS, tanpa auto-debit."
                : "Perlu masuk akun sebelum pembayaran agar status VIP tersimpan aman."}
            </p>
          </div>
        </div>
      </section>

      {/* Streak Freeze Card */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center shrink-0">
            <Snowflake className="w-5 h-5 stroke-[1.75]" />
          </span>
          <div>
            <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A1A]">
              Streak Freeze ({remainingFreeze}/1 tersisa minggu ini)
            </h2>
            <p className="text-xs text-[#8A8A8A]">
              Jaga streak tetap aman saat ada acara mendadak atau butuh jeda.
            </p>
            {freezeFeedback && (
              <p className="mt-1 text-xs font-semibold text-[#5A8F6E]">{freezeFeedback}</p>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleUseFreeze}
          className="shrink-0 h-10 rounded-xl border-[#EDEDED] text-[#1A1A1A] hover:bg-[#F7F7F7] font-semibold text-xs"
        >
          Aktifkan Streak Freeze
        </Button>
      </section>

      {/* Simple FAQ */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3">
        <h2 className="font-display font-bold text-base text-[#1A1A1A]">Pertanyaan Umum</h2>
        {FAQS.map((item, idx) => {
          const isOpen = openFaqIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-[#EDEDED] bg-white overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-3 p-3.5 text-left text-xs sm:text-sm font-semibold text-[#1A1A1A]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-[#8A8A8A] shrink-0 transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-3.5 pb-3.5 text-xs text-[#4A4A4A] leading-relaxed">{item.a}</div>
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
