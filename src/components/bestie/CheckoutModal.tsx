import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  TimerOff,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { formatIdr } from "@/services/dietyuk-db";
import type { BillingCycle } from "@/types/dietyuk";

interface CheckoutModalProps {
  open: boolean;
  billingCycle: BillingCycle;
  onClose: () => void;
}

function buildQrModules(seedText: string): Array<{ x: number; y: number }> {
  const cells: Array<{ x: number; y: number }> = [];
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 233280;
  }
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue;
      if (x >= 9 && x <= 15 && y >= 9 && y <= 15) continue;
      if (rnd() > 0.48) cells.push({ x, y });
    }
  }
  return cells;
}

export function CheckoutModal({ open, billingCycle, onClose }: CheckoutModalProps) {
  const { db, startCheckoutOrder, completeCheckoutOrder, expireActiveOrder, clearActiveOrder } =
    useDietYuk();

  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [qrSaved, setQrSaved] = useState<boolean>(false);
  const [processingQris, setProcessingQris] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const order = db.activeOrder;

  useEffect(() => {
    if (!open) return;
    if (!order || (order.status === "pending" && order.planCycle !== billingCycle)) {
      startCheckoutOrder(billingCycle);
      setQrSaved(false);
      setProcessingQris(false);
    }
  }, [open, billingCycle, order, startCheckoutOrder]);

  useEffect(() => {
    if (!open || !order || order.status !== "pending") return;

    const updateTimer = () => {
      const remainingMs = new Date(order.expiresAt).getTime() - Date.now();
      const secs = Math.max(0, Math.floor(remainingMs / 1000));
      setSecondsLeft(secs);
      if (secs <= 0) {
        expireActiveOrder();
      }
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(interval);
  }, [open, order, expireActiveOrder]);

  const qrCells = useMemo(
    () => buildQrModules(order?.qrisPayload ?? "DIETYUK-BESTIE-QRIS"),
    [order?.qrisPayload],
  );

  if (!open) return null;

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
    secondsLeft % 60,
  ).padStart(2, "0")}`;

  const handleSaveQr = () => {
    if (!svgRef.current) return;
    const serialized = new XMLSerializer().serializeToString(svgRef.current);
    const svgWithNs = serialized.includes("xmlns=")
      ? serialized
      : serialized.replace(
          "<svg",
          '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"',
        );
    const blob = new Blob([svgWithNs], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QRIS-DietYuk-${order?.id ?? "Bestie"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    setQrSaved(true);
  };

  const handleSimulateQrisPay = () => {
    setProcessingQris(true);
    window.setTimeout(() => {
      completeCheckoutOrder();
      setProcessingQris(false);
    }, 900);
  };

  const handleRegenerateOrder = () => {
    setQrSaved(false);
    setProcessingQris(false);
    startCheckoutOrder(billingCycle);
  };

  const handleClose = () => {
    if (order?.status !== "pending") {
      clearActiveOrder();
    }
    onClose();
  };

  const amount = order?.amountIdr ?? (billingCycle === "monthly" ? 29000 : 59000);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-xs" onClick={handleClose} />

      <div className="relative z-10 w-full max-w-md sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden dy-pop max-h-[92dvh] overflow-y-auto">
        {/* Top Gradient Header */}
        <div className="dy-grad text-white p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              Checkout QRIS • Tanpa Kartu Kredit
            </p>
            <h3 className="mt-0.5 font-display font-extrabold text-lg sm:text-xl">
              DietYuk Bestie+{" "}
              <span className="font-semibold text-sm text-indigo-100">
                • {billingCycle === "monthly" ? "Bulanan" : "Hemat 3 Bulan"}
              </span>
            </h3>
            <p className="mt-1 font-display font-extrabold text-2xl">{formatIdr(amount)}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Status: PAID */}
          {order?.status === "paid" && (
            <div className="dy-pop space-y-4 text-center py-2">
              <div className="mx-auto w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 grid place-items-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                  PEMBAYARAN QRIS TERVERIFIKASI
                </span>
                <h4 className="mt-2 font-display font-extrabold text-xl text-slate-900">
                  Welcome to DietYuk Bestie+! 🎉💜
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Metode: <b>QRIS</b> • Order <code className="text-brand-700">{order.id}</code>
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-left space-y-2 text-xs text-emerald-900">
                <p className="font-extrabold flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-wa" />
                  Link Undangan Grup Chat Eksklusif Bestie+ Aktif!
                </p>
                <p className="text-emerald-800">
                  Status VIP kamu langsung aktif detik ini juga. Yukie AI di WA, 3 Persona, Strava
                  Club Sync, Streak Freeze 1x/Minggu, dan Grup Chat Bestie+ siap dipakai!
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <Link
                    to="/circle"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-wa text-white font-bold hover:bg-emerald-700 transition"
                  >
                    Buka Group Chat Bestie+
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/yukie"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 font-bold hover:bg-emerald-100 transition"
                  >
                    Atur Yukie AI
                  </Link>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleClose}
                className="w-full h-11 rounded-2xl dy-grad text-white font-extrabold text-sm"
              >
                Lanjut Jelajahi Fitur Bestie+ 🚀
              </Button>
            </div>
          )}

          {/* Status: EXPIRED */}
          {order?.status === "expired" && (
            <div className="dy-pop space-y-4 text-center py-3">
              <div className="mx-auto w-16 h-16 rounded-3xl bg-rose-100 text-rose-600 grid place-items-center">
                <TimerOff className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-rose-100 text-rose-700">
                  KEDALUWARSA (00:00)
                </span>
                <h4 className="mt-2 font-display font-extrabold text-xl text-slate-900">
                  Batas Waktu Pembayaran 15 Menit Habis
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Order <code className="font-semibold">{order.id}</code> sudah kedaluwarsa. Tenang,
                  nggak ada tagihan otomatis atau auto-debit!
                </p>
              </div>

              <Button
                type="button"
                onClick={handleRegenerateOrder}
                className="w-full h-12 rounded-2xl dy-grad text-white font-extrabold text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Buat QRIS Baru (15:00)
              </Button>
            </div>
          )}

          {/* Status: PENDING (QRIS Only) */}
          {(!order || order.status === "pending") && (
            <>
              <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-orange-50 border border-orange-200 text-orange-800">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                  Selesaikan pembayaran dalam
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-base text-orange-700">
                    {formattedTimer}
                  </span>
                  <button
                    type="button"
                    onClick={expireActiveOrder}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white border border-orange-200 text-orange-700 hover:bg-orange-100"
                    title="Uji coba status kedaluwarsa"
                  >
                    Simulasi Expired
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-2xl bg-indigo-50 border border-indigo-200 text-brand-700 text-xs font-extrabold">
                <QrCode className="w-4 h-4" />
                <span>Metode Pembayaran: QRIS Nasional</span>
              </div>

              <div className="space-y-3 text-center">
                <div className="mx-auto w-48 h-48 p-3 bg-white border-2 border-slate-200 rounded-2xl shadow-xs">
                  <svg
                    ref={svgRef}
                    viewBox="0 0 25 25"
                    className="w-full h-full"
                    shapeRendering="crispEdges"
                  >
                    <rect width="25" height="25" fill="#FFFFFF" />
                    {qrCells.map((c, idx) => (
                      <rect key={idx} x={c.x} y={c.y} width="1" height="1" fill="#0F172A" />
                    ))}
                    {[
                      [0, 0],
                      [18, 0],
                      [0, 18],
                    ].map(([fx, fy], idx) => (
                      <g key={idx}>
                        <rect x={fx} y={fy} width="7" height="7" fill="#0F172A" />
                        <rect
                          x={(fx ?? 0) + 1}
                          y={(fy ?? 0) + 1}
                          width="5"
                          height="5"
                          fill="#FFFFFF"
                        />
                        <rect
                          x={(fx ?? 0) + 2}
                          y={(fy ?? 0) + 2}
                          width="3"
                          height="3"
                          fill="#0F172A"
                        />
                      </g>
                    ))}
                    <rect x="10" y="10" width="5" height="5" rx="1" fill="#4F46E5" />
                  </svg>
                </div>

                <p className="text-xs text-slate-500">
                  Scan QRIS pakai m-banking (BCA, Mandiri, BRI, BNI, Jago) atau aplikasi pembayaran
                  apa saja yang mendukung QRIS.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSaveQr}
                    className="h-11 rounded-xl border-2 border-brand-500 text-brand-700 font-bold text-xs hover:bg-indigo-50"
                  >
                    <Download className="w-4 h-4" />
                    {qrSaved ? "QR Tersimpan ✅" : "Simpan Gambar QR ke Galeri"}
                  </Button>

                  <Button
                    type="button"
                    disabled={processingQris}
                    onClick={handleSimulateQrisPay}
                    className="h-11 rounded-xl bg-mint hover:bg-emerald-600 text-white font-extrabold text-xs"
                  >
                    {processingQris ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Memverifikasi...
                      </>
                    ) : (
                      "✅ Simulasi Scan QRIS Berhasil"
                    )}
                  </Button>
                </div>

                <p className="text-[11px] text-slate-400">
                  Bayar di HP yang sama? Simpan QR ke galeri, lalu upload dari aplikasi
                  pembayaranmu.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  ⚡ Status Bestie+ & link undangan Grup Chat otomatis aktif detik itu juga setelah
                  QRIS terverifikasi!
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
