import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { formatIdr } from "@/services/dietyuk-db";
import {
  formatCountdownMmSs,
  getRemainingSeconds,
  MAYAR_PLAN_SPECS,
} from "@/services/mayar-helpers";
import type { BillingCycle } from "@/types/dietyuk";

interface CheckoutModalProps {
  open: boolean;
  billingCycle: BillingCycle;
  onClose: () => void;
  initialFailureNotice?: string | null;
  initialVoucherCode?: string;
  onPaymentVerifiedSuccess?: () => void;
}

export function CheckoutModal({
  open,
  billingCycle,
  onClose,
  initialFailureNotice = null,
  initialVoucherCode,
  onPaymentVerifiedSuccess,
}: CheckoutModalProps) {
  const {
    db,
    authUser,
    createMayarCheckout,
    validateVoucher,
    verifyMayarOrder,
    expireActiveOrder,
    clearActiveOrder,
  } = useDietYuk();

  const [customerName, setCustomerName] = useState(db.user.fullName || db.user.name || "");
  const [customerMobile, setCustomerMobile] = useState(db.user.whatsappNumber || "");
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(initialFailureNotice);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [voucherInput, setVoucherInput] = useState(initialVoucherCode || "");
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    finalPriceIdr: number;
    message: string;
  } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const planSpec = MAYAR_PLAN_SPECS[billingCycle];
  const order =
    db.activeOrder?.provider === "mayar" && db.activeOrder.planCycle === billingCycle
      ? db.activeOrder
      : null;
  const [verifiedInSession, setVerifiedInSession] = useState(false);
  const [waitingInNewTab, setWaitingInNewTab] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCustomerName(db.user.fullName || db.user.name || "");
    setCustomerMobile(db.user.whatsappNumber || "");
    setErrorMessage(null);
    setStatusNotice(initialFailureNotice);
    setVerifiedInSession(false);
    setWaitingInNewTab(false);
    setVoucherError(null);

    const seedCode = (initialVoucherCode || "").trim().toUpperCase();
    setVoucherInput(seedCode);
    if (seedCode) {
      setVoucherLoading(true);
      void validateVoucher(seedCode, billingCycle).then((res) => {
        setVoucherLoading(false);
        if (res.ok) {
          setAppliedVoucher({
            code: res.code,
            finalPriceIdr: res.finalPriceIdr,
            message: res.message,
          });
        } else {
          setAppliedVoucher(null);
          setVoucherError(res.message);
        }
      });
    } else {
      setAppliedVoucher(null);
    }
  }, [
    open,
    initialFailureNotice,
    initialVoucherCode,
    billingCycle,
    validateVoucher,
    db.user.fullName,
    db.user.name,
    db.user.whatsappNumber,
  ]);

  const handleVerifyStatus = useCallback(
    async (silent = false) => {
      if (!order || order.status === "paid" || verifying) return;
      setVerifying(true);
      if (!silent) setErrorMessage(null);

      const res = await verifyMayarOrder(order.id);
      setVerifying(false);

      if (!res.ok) {
        if (!silent) {
          setErrorMessage(res.message || "Gagal memeriksa status pembayaran Mayar.");
        }
        return;
      }

      if (res.status === "paid") {
        setVerifiedInSession(true);
        toast.success("Pembayaran Mayar terverifikasi! Selamat datang di DietYuk Bestie+ VIP!");
        onClose();
        onPaymentVerifiedSuccess?.();
        return;
      }

      if (res.status === "expired") {
        setStatusNotice(
          "Batas waktu pembayaran 15 menit sudah habis, sehingga transaksi otomatis dibatalkan. Klik Bayar Ulang untuk membuat pembayaran baru.",
        );
      } else if (!silent) {
        setStatusNotice(
          "Pembayaran belum diselesaikan di Mayar (status: Belum Dibayar). Selesaikan dalam 15 menit sebelum dibatalkan otomatis.",
        );
      }
    },
    [order, verifying, verifyMayarOrder, onClose, onPaymentVerifiedSuccess],
  );

  // Automatic status check when user returns to tab/window from Mayar
  useEffect(() => {
    if (!open || !order || order.status === "paid" || !order.mayarInvoiceId) return;

    const onWindowFocus = () => {
      void handleVerifyStatus(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void handleVerifyStatus(true);
      }
    };

    window.addEventListener("focus", onWindowFocus);
    document.addEventListener("visibilitychange", onVisibility);

    const pollInterval = waitingInNewTab
      ? window.setInterval(() => {
          void handleVerifyStatus(true);
        }, 3000)
      : null;

    return () => {
      window.removeEventListener("focus", onWindowFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      if (pollInterval !== null) window.clearInterval(pollInterval);
    };
  }, [open, order, waitingInNewTab, handleVerifyStatus]);

  // Live 15-minute countdown inside checkout modal; auto-cancels when expired
  useEffect(() => {
    if (!open || !order || (order.status !== "pending" && order.status !== "unpaid")) {
      setSecondsLeft(0);
      return;
    }

    const tick = () => {
      const rem = getRemainingSeconds(order.expiresAt);
      setSecondsLeft(rem);
      if (rem <= 0) {
        expireActiveOrder();
        setStatusNotice(
          "Batas waktu pembayaran 15 menit telah habis, sehingga pembayaran otomatis dibatalkan.",
        );
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [open, order, expireActiveOrder]);

  if (!open) return null;

  const effectivePriceIdr = appliedVoucher ? appliedVoucher.finalPriceIdr : planSpec.priceIdr;

  const hasReusableUnpaidOrder = Boolean(
    order &&
    order.status === "pending" &&
    order.planCycle === billingCycle &&
    order.amountIdr === effectivePriceIdr &&
    (order.voucherCode ?? null) === (appliedVoucher?.code ?? null) &&
    order.paymentUrl &&
    new Date(order.expiresAt).getTime() > Date.now(),
  );

  const isExpiredOrder = Boolean(
    order && (order.status === "expired" || new Date(order.expiresAt).getTime() <= Date.now()),
  );

  const handleApplyVoucher = async () => {
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setAppliedVoucher(null);
      setVoucherError("Masukkan kode voucher terlebih dahulu.");
      return;
    }

    setVoucherLoading(true);
    setVoucherError(null);
    const res = await validateVoucher(code, billingCycle);
    setVoucherLoading(false);

    if (!res.ok) {
      setAppliedVoucher(null);
      setVoucherError(res.message);
      return;
    }

    setVoucherInput(res.code);
    setAppliedVoucher({
      code: res.code,
      finalPriceIdr: res.finalPriceIdr,
      message: res.message,
    });
  };

  const handleStartMayarCheckout = async (forceNew = false) => {
    if (!authUser) {
      setErrorMessage("Silakan masuk akun terlebih dahulu sebelum melakukan pembayaran.");
      return;
    }

    // Open blank tab synchronously on user click so browser popup blocker never blocks it after await
    const preOpenedTab = window.open("", "_blank");

    setSubmitting(true);
    setErrorMessage(null);
    setStatusNotice(null);

    let effectiveVoucherCode = appliedVoucher?.code;
    const typedVoucher = voucherInput.trim().toUpperCase();
    if (typedVoucher && typedVoucher !== effectiveVoucherCode) {
      const vRes = await validateVoucher(typedVoucher, billingCycle);
      if (!vRes.ok) {
        preOpenedTab?.close();
        setSubmitting(false);
        setAppliedVoucher(null);
        setVoucherError(vRes.message);
        return;
      }
      effectiveVoucherCode = vRes.code;
      setAppliedVoucher({
        code: vRes.code,
        finalPriceIdr: vRes.finalPriceIdr,
        message: vRes.message,
      });
    }

    const cleanName = customerName.trim();
    const cleanMobile = customerMobile.trim();
    const res = await createMayarCheckout(billingCycle, {
      ...(cleanName ? { customerName: cleanName } : {}),
      ...(cleanMobile ? { customerMobile: cleanMobile } : {}),
      ...(effectiveVoucherCode ? { voucherCode: effectiveVoucherCode } : {}),
      forceNew,
    });

    setSubmitting(false);

    if (!res.ok) {
      preOpenedTab?.close();
      setErrorMessage(res.message || "Gagal membuat halaman pembayaran Mayar.");
      return;
    }

    if (res.alreadyPaid) {
      preOpenedTab?.close();
      setVerifiedInSession(true);
      toast.success("Pembayaran kamu sudah terverifikasi! Mengarahkan ke benefit Bestie+...");
      onClose();
      onPaymentVerifiedSuccess?.();
      return;
    }

    if (res.paymentUrl) {
      if (preOpenedTab && !preOpenedTab.closed) {
        preOpenedTab.location.href = res.paymentUrl;
        setWaitingInNewTab(true);
        setStatusNotice(
          "Halaman pembayaran Mayar telah dibuka di tab baru. Selesaikan pembayaran di tab tersebut—halaman ini akan otomatis memvalidasi dan mengarahkan ke benefit.",
        );
      } else {
        window.location.assign(res.paymentUrl);
      }
    } else {
      preOpenedTab?.close();
      setErrorMessage("Link pembayaran Mayar tidak tersedia. Silakan coba lagi.");
    }
  };

  const handleEnterExistingMayarPage = () => {
    if (order?.paymentUrl) {
      const popup = window.open(order.paymentUrl, "_blank", "noopener,noreferrer");
      if (popup) {
        setWaitingInNewTab(true);
        setStatusNotice(
          "Halaman pembayaran Mayar telah dibuka di tab baru. Selesaikan pembayaran di tab tersebut—halaman ini akan otomatis memvalidasi dan mengarahkan ke benefit.",
        );
      } else {
        window.location.assign(order.paymentUrl);
      }
      return;
    }
    void handleStartMayarCheckout(true);
  };

  const handleClose = () => {
    if (order?.status === "paid") {
      clearActiveOrder();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-xs" onClick={handleClose} />

      <div className="relative z-10 w-full max-w-md sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden dy-pop max-h-[92dvh] overflow-y-auto text-[#1A1A1A]">
        {/* Header */}
        <div className="dy-grad text-white p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              Checkout Berlangganan • Mayar.id
            </p>
            <h3 className="mt-0.5 font-display font-extrabold text-lg sm:text-xl">
              {planSpec.name}
            </h3>
            <p className="mt-1 font-display font-extrabold text-2xl">
              {appliedVoucher && (
                <span className="text-sm line-through text-indigo-200 mr-2">
                  {formatIdr(planSpec.priceIdr)}
                </span>
              )}
              {formatIdr(effectivePriceIdr)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup checkout"
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Status: Paid (only when verified in current Mayar checkout session) */}
          {verifiedInSession && order?.status === "paid" ? (
            <div className="space-y-4 text-center py-2">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                  PEMBAYARAN TERVERIFIKASI
                </span>
                <h4 className="mt-2 font-display font-extrabold text-lg text-[#1A1A1A]">
                  DietYuk Bestie+ VIP Aktif!
                </h4>
                <p className="mt-1 text-xs text-[#8A8A8A]">
                  Order <code className="text-[#1A1A1A] font-semibold">{order.id}</code> telah
                  dikonfirmasi oleh Mayar.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onPaymentVerifiedSuccess?.();
                }}
                className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
              >
                Buka Benefit Berlangganan
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <>
              {/* Status Warning if Unpaid / Failed / Returned / Auto-Cancelled */}
              {(statusNotice || hasReusableUnpaidOrder || isExpiredOrder) && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      Status:{" "}
                      {isExpiredOrder ? "Dibatalkan Otomatis (15 Menit Habis)" : "Belum Dibayar"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!isExpiredOrder && secondsLeft > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-900 bg-white border border-amber-200 px-2 py-0.5 rounded">
                          <Clock className="w-3 h-3 text-amber-600" />
                          {formatCountdownMmSs(secondsLeft)}
                        </span>
                      )}
                      {order && (
                        <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          {order.id}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    {statusNotice ||
                      (isExpiredOrder
                        ? "Batas waktu 15 menit sudah habis sehingga pembayaran dibatalkan otomatis. Silakan klik Bayar Ulang via Mayar untuk membuat pembayaran baru."
                        : "Pembayaran kamu belum selesai (batas waktu 15 menit sebelum dibatalkan otomatis). Klik lagi untuk masuk ke halaman pembayaran Mayar.")}
                  </p>
                </div>
              )}

              {errorMessage && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Order Summary */}
              <div className="rounded-xl bg-[#F7F7F7] border border-[#EDEDED] p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#8A8A8A]">Paket Berlangganan</span>
                  <span className="font-semibold text-[#1A1A1A]">{planSpec.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8A8A8A]">Durasi Akses</span>
                  <span className="font-semibold text-[#1A1A1A]">{planSpec.durationDays} hari</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8A8A8A]">Metode Pembayaran</span>
                  <span className="font-semibold text-[#1A1A1A]">
                    QRIS, Virtual Account, E-Wallet (Mayar)
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[#EDEDED] flex items-center justify-between">
                  <span className="font-semibold text-[#1A1A1A]">Total Tagihan</span>
                  <span className="font-display font-bold text-sm text-[#5A8F6E]">
                    {appliedVoucher && (
                      <span className="text-xs line-through text-[#8A8A8A] mr-1.5 font-normal">
                        {formatIdr(planSpec.priceIdr)}
                      </span>
                    )}
                    {formatIdr(effectivePriceIdr)}
                  </span>
                </div>
              </div>

              {/* Kode Voucher Input */}
              <div className="rounded-xl bg-[#F7F7F7] border border-[#EDEDED] p-3 space-y-2">
                <label className="block text-[11px] font-semibold text-[#1A1A1A]">
                  Kode Voucher
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => {
                      setVoucherInput(e.target.value.toUpperCase());
                      if (voucherError) setVoucherError(null);
                    }}
                    placeholder="Masukkan kode voucher (misal: TEMAN1K)"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#EDEDED] bg-white text-xs font-mono uppercase text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={voucherLoading || !voucherInput.trim()}
                    onClick={() => void handleApplyVoucher()}
                    className="h-9 px-3.5 rounded-lg border-[#EDEDED] bg-white text-[#1A1A1A] hover:bg-[#EDEDED]/40 font-semibold text-xs shrink-0"
                  >
                    {voucherLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Pakai"}
                  </Button>
                </div>
                {appliedVoucher && (
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5A8F6E]">
                    <span>{appliedVoucher.message}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedVoucher(null);
                        setVoucherInput("");
                        setVoucherError(null);
                      }}
                      className="text-[#8A8A8A] hover:text-[#1A1A1A] underline shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                )}
                {voucherError && (
                  <p className="text-[11px] font-medium text-red-600">{voucherError}</p>
                )}
              </div>

              {/* Customer Info for Mayar Invoice */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A1A1A] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama kamu"
                    className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#1A1A1A] mb-1">
                      Email Bukti Pembayaran
                    </label>
                    <input
                      type="email"
                      value={authUser?.email || ""}
                      readOnly
                      className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] bg-[#F7F7F7] text-xs text-[#8A8A8A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#1A1A1A] mb-1">
                      No. WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={customerMobile}
                      onChange={(e) => setCustomerMobile(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                  </div>
                </div>
              </div>

              {/* Checkout Action Buttons */}
              <div className="space-y-2 pt-1">
                {hasReusableUnpaidOrder ? (
                  <>
                    <Button
                      type="button"
                      disabled={submitting || verifying}
                      onClick={handleEnterExistingMayarPage}
                      className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Membuka Mayar...
                        </>
                      ) : (
                        <>
                          Masuk ke Halaman Pembayaran Mayar
                          <ExternalLink className="w-4 h-4" />
                        </>
                      )}
                    </Button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={verifying || submitting}
                        onClick={() => void handleVerifyStatus(false)}
                        className="h-10 rounded-xl border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs hover:bg-[#F7F7F7]"
                      >
                        {verifying ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Memvalidasi...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3.5 h-3.5" />
                            Cek Status Pembayaran
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        disabled={submitting || verifying}
                        onClick={() => void handleStartMayarCheckout(true)}
                        className="h-10 rounded-xl border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs hover:bg-[#F7F7F7]"
                      >
                        Buat Tagihan Baru (Bayar Ulang)
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button
                    type="button"
                    disabled={submitting || verifying}
                    onClick={() => void handleStartMayarCheckout(true)}
                    className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Menghubungkan ke Mayar...
                      </>
                    ) : isExpiredOrder ? (
                      <>
                        Bayar Ulang via Mayar
                        <ExternalLink className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Bayar Sekarang via Mayar
                        <ExternalLink className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}

                <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#8A8A8A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E] shrink-0" />
                  <span>Pembayaran aman dengan Mayar</span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
