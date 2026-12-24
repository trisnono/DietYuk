import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  BellRing,
  Check,
  ChevronDown,
  Crown,
  Loader2,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { CheckoutModal } from "@/components/bestie/CheckoutModal";
import { Button } from "@/components/ui/button";
import { SUBSCRIPTION_PLANS } from "@/config/dietyuk-constants";
import { useDietYuk } from "@/context/dietyuk-context";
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
    a: "Pembayaran diproses aman melalui gateway Mayar.id menggunakan QRIS, Virtual Account, e-wallet, atau transfer bank tanpa auto-debit.",
  },
];

interface BestieOfferViewProps {
  paymentReturn?: boolean;
  returnOrderId?: string;
}

export function BestieOfferView({ paymentReturn = false, returnOrderId }: BestieOfferViewProps) {
  const navigate = useNavigate();
  const { db, hydrated, authUser, activateStreakFreeze, verifyMayarOrder } = useDietYuk();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("quarterly");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [freezeFeedback, setFreezeFeedback] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [validatingPayment, setValidatingPayment] = useState(false);
  const [paymentRetryNotice, setPaymentRetryNotice] = useState<string | null>(null);

  const autoValidatedRef = useRef<string | null>(null);

  const redirectToBenefits = useCallback(() => {
    void navigate({
      to: "/circle",
      search: { upgraded: "bestie_plus" },
      replace: true,
    });
  }, [navigate]);

  const runAutomaticValidation = useCallback(
    async (orderIdToCheck?: string, forceRetryModalOnUnpaid = false) => {
      if (!authUser) return;
      setValidatingPayment(true);
      const res = await verifyMayarOrder(orderIdToCheck);
      setValidatingPayment(false);

      if (res.ok && res.status === "paid") {
        setPaymentRetryNotice(null);
        setCheckoutOpen(false);
        toast.success("Pembayaran Mayar terverifikasi! Mengalihkan ke benefit berlangganan...");
        redirectToBenefits();
        return;
      }

      if (res.ok && (res.status === "unpaid" || res.status === "expired")) {
        if (res.order?.planCycle) {
          setBillingCycle(res.order.planCycle);
        }
        const msg =
          res.status === "expired"
            ? "Waktu pembayaran Mayar sebelumnya sudah habis (Status: Belum Dibayar). Klik Bayar Ulang untuk masuk ke halaman pembayaran Mayar."
            : "Transaksi gagal atau belum diselesaikan (Status: Belum Dibayar). Klik tombol di bawah untuk masuk lagi ke halaman pembayaran Mayar.";
        setPaymentRetryNotice(msg);
        if (forceRetryModalOnUnpaid) {
          setCheckoutOpen(true);
          void navigate({ to: "/bestie", replace: true });
        }
      } else if (forceRetryModalOnUnpaid && res.status === "error") {
        setPaymentRetryNotice(
          res.message ||
            "Status pembayaran belum dapat dikonfirmasi (Status: Belum Dibayar). Silakan coba klik pembayaran ulang via Mayar.",
        );
        setCheckoutOpen(true);
        void navigate({ to: "/bestie", replace: true });
      }
    },
    [authUser, verifyMayarOrder, redirectToBenefits, navigate],
  );

  // Automatic validation when returning from Mayar redirectUrl OR if a pending order exists
  useEffect(() => {
    if (!hydrated || !authUser) return;

    const pendingKey = `${paymentReturn ? "ret" : "auto"}:${returnOrderId || db.activeOrder?.id || "latest"}`;
    const hasPendingOrder =
      paymentReturn ||
      Boolean(returnOrderId) ||
      (db.activeOrder?.status === "pending" && Boolean(db.activeOrder?.mayarInvoiceId));

    if (!hasPendingOrder) return;
    if (autoValidatedRef.current === pendingKey) return;
    autoValidatedRef.current = pendingKey;

    void runAutomaticValidation(returnOrderId || db.activeOrder?.id, paymentReturn);
  }, [hydrated, authUser, paymentReturn, returnOrderId, db.activeOrder, runAutomaticValidation]);

  // Also auto-validate on browser Back (pageshow) or tab focus while an unpaid Mayar order exists
  useEffect(() => {
    if (!hydrated || !authUser) return;
    if (!db.activeOrder || db.activeOrder.status !== "pending" || !db.activeOrder.mayarInvoiceId) {
      return;
    }

    const orderId = db.activeOrder.id;
    const handleReturnCheck = () => {
      void runAutomaticValidation(orderId, false);
    };

    window.addEventListener("pageshow", handleReturnCheck);
    window.addEventListener("focus", handleReturnCheck);
    return () => {
      window.removeEventListener("pageshow", handleReturnCheck);
      window.removeEventListener("focus", handleReturnCheck);
    };
  }, [hydrated, authUser, db.activeOrder, runAutomaticValidation]);

  const handleOpenCheckout = () => {
    if (!authUser) {
      toast.info(
        "Silakan masuk atau daftar akun terlebih dahulu agar status Bestie+ VIP tersimpan aman.",
      );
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
  const hasUnpaidRetryOrder =
    authUser &&
    db.activeOrder &&
    (db.activeOrder.status === "pending" || db.activeOrder.status === "expired") &&
    db.activeOrder.provider === "mayar";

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
      {/* Automatic Mayar Payment Validation Banner */}
      {validatingPayment && (
        <section className="rounded-2xl bg-[#5A8F6E]/10 border border-[#5A8F6E]/30 p-4 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-[#5A8F6E] animate-spin shrink-0" />
          <div>
            <p className="font-display font-bold text-sm text-[#1A1A1A]">
              Memvalidasi Pembayaran Mayar Secara Otomatis...
            </p>
            <p className="text-xs text-[#4A4A4A]">
              Mohon tunggu sebentar, sistem sedang memeriksa status transaksi kamu di Mayar.id.
            </p>
          </div>
        </section>
      )}

      {/* Retry Payment Banner when failed / unpaid */}
      {!validatingPayment && (paymentRetryNotice || hasUnpaidRetryOrder) && (
        <section className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 mb-1">
                Status: Belum Dibayar
              </span>
              <p className="font-display font-bold text-sm text-[#1A1A1A]">
                Pembayaran Mayar Belum Selesai
              </p>
              <p className="text-xs text-amber-900 mt-0.5">
                {paymentRetryNotice ||
                  "Transaksi sebelumnya belum dibayar. Kamu bisa klik lagi untuk masuk ke halaman pembayaran Mayar atau bayar ulang."}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
            <Button
              type="button"
              onClick={handleOpenCheckout}
              className="h-10 px-4 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
            >
              Bayar Ulang via Mayar
            </Button>
            <span className="flex items-center justify-center sm:justify-end gap-1 text-[10px] text-[#8A8A8A]">
              <ShieldCheck className="w-3 h-3 text-[#5A8F6E]" />
              Pembayaran aman dengan Mayar
            </span>
          </div>
        </section>
      )}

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
            Perpanjang via Mayar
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
            <Link
              to="/track"
              className="block w-full py-2.5 rounded-xl border border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs text-center hover:bg-[#F7F7F7] transition"
            >
              {isBestiePlus ? "Sudah Termasuk di Bestie+" : "Lanjut Gratis"}
            </Link>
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
                ? "Perpanjang via Mayar"
                : authUser
                  ? "Upgrade Bestie+ via Mayar"
                  : "Masuk & Upgrade Bestie+ via Mayar"}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#8A8A8A]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E] shrink-0" />
              <span>Pembayaran aman dengan Mayar</span>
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
        initialFailureNotice={paymentRetryNotice}
        onPaymentVerifiedSuccess={redirectToBenefits}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
