import type { BillingCycle, PaymentOrder } from "@/types/dietyuk";

export const MAYAR_UNPAID_TIMEOUT_MINUTES = 15;
export const MAYAR_UNPAID_TIMEOUT_MS = MAYAR_UNPAID_TIMEOUT_MINUTES * 60 * 1000;

export function getRemainingSeconds(expiresAtIso?: string | null, nowMs = Date.now()): number {
  if (!expiresAtIso) return 0;
  const expMs = new Date(expiresAtIso).getTime();
  if (!Number.isFinite(expMs)) return 0;
  return Math.max(0, Math.floor((expMs - nowMs) / 1000));
}

export function formatCountdownMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export interface MayarPlanSpec {
  cycle: BillingCycle;
  name: string;
  priceIdr: number;
  durationDays: number;
}

export const MAYAR_PLAN_SPECS: Record<BillingCycle, MayarPlanSpec> = {
  monthly: {
    cycle: "monthly",
    name: "DietYuk Bestie+ • Bulanan",
    priceIdr: 29000,
    durationDays: 30,
  },
  quarterly: {
    cycle: "quarterly",
    name: "DietYuk Bestie+ • Hemat 3 Bulan",
    priceIdr: 59000,
    durationDays: 90,
  },
};

export interface MayarOrderMetadata {
  provider: "mayar";
  mayarInvoiceId: string;
  mayarTransactionId?: string;
  paymentUrl: string;
  gatewayStatus?: string;
  voucherCode?: string;
}

export function serializeMayarOrderMeta(meta: MayarOrderMetadata): string {
  return JSON.stringify(meta);
}

export function parseMayarOrderMeta(raw: string | null | undefined): MayarOrderMetadata | null {
  if (!raw || !raw.trim().startsWith("{")) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<MayarOrderMetadata>;
    if (
      parsed.provider === "mayar" &&
      typeof parsed.mayarInvoiceId === "string" &&
      typeof parsed.paymentUrl === "string"
    ) {
      return {
        provider: "mayar",
        mayarInvoiceId: parsed.mayarInvoiceId,
        ...(typeof parsed.mayarTransactionId === "string"
          ? { mayarTransactionId: parsed.mayarTransactionId }
          : {}),
        paymentUrl: parsed.paymentUrl,
        ...(typeof parsed.gatewayStatus === "string"
          ? { gatewayStatus: parsed.gatewayStatus }
          : {}),
        ...(typeof parsed.voucherCode === "string" ? { voucherCode: parsed.voucherCode } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function hydratePaymentOrderFromRow(row: {
  id: string;
  plan_cycle: BillingCycle;
  amount_idr: number;
  method: "mayar" | "qris";
  status: PaymentOrder["status"];
  created_at: string;
  expires_at: string;
  paid_at?: string | null;
  qris_payload: string;
  mayar_invoice_id?: string | null;
  mayar_transaction_id?: string | null;
  payment_url?: string | null;
  voucher_code?: string | null;
}): PaymentOrder {
  const meta = parseMayarOrderMeta(row.qris_payload);
  const mayarInvoiceId = row.mayar_invoice_id || meta?.mayarInvoiceId;
  const mayarTransactionId = row.mayar_transaction_id || meta?.mayarTransactionId;
  const paymentUrl = row.payment_url || meta?.paymentUrl;
  const voucherCode = row.voucher_code || meta?.voucherCode;
  const isMayar = row.method === "mayar" || Boolean(meta || mayarInvoiceId || paymentUrl);

  return {
    id: row.id,
    planCycle: row.plan_cycle,
    amountIdr: row.amount_idr,
    method: isMayar ? "mayar" : row.method,
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    ...(row.paid_at ? { paidAt: row.paid_at } : {}),
    qrisPayload: row.qris_payload,
    provider: isMayar ? "mayar" : "qris",
    ...(mayarInvoiceId ? { mayarInvoiceId } : {}),
    ...(mayarTransactionId ? { mayarTransactionId } : {}),
    ...(paymentUrl ? { paymentUrl } : {}),
    ...(meta?.gatewayStatus ? { gatewayStatus: meta.gatewayStatus } : {}),
    ...(voucherCode ? { voucherCode } : {}),
  };
}

export function sanitizeMayarMobile(rawMobile?: string | null): string {
  const trimmed = (rawMobile ?? "").trim();
  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    digits = `0${digits.slice(2)}`;
  }
  if (digits.length < 9 || digits.length > 15) {
    return "081200000000";
  }
  return digits;
}

const DEFAULT_ALLOWED_APP_HOSTS = ["dietyuk.com"];

function parseAllowedHost(entry: string): string | null {
  const trimmed = entry.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed.includes("://")) {
    try {
      return new URL(trimmed).hostname.toLowerCase();
    } catch {
      return null;
    }
  }
  return trimmed.replace(/:\d+$/, "");
}

export function isValidAppOrigin(origin: string, extraAllowedOrigins: string[] = []): boolean {
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (host === "localhost" || host === "127.0.0.1")
    ) {
      return true;
    }
    if (parsed.protocol !== "https:") {
      return false;
    }

    const allowedHosts = new Set<string>(DEFAULT_ALLOWED_APP_HOSTS);
    for (const item of extraAllowedOrigins) {
      const parsedHost = parseAllowedHost(item);
      if (parsedHost) allowedHosts.add(parsedHost);
    }

    for (const allowedHost of allowedHosts) {
      if (host === allowedHost || host.endsWith(`.${allowedHost}`)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function isAllowedMayarCheckoutUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === "mayar.id" ||
      host.endsWith(".mayar.id") ||
      host === "myr.id" ||
      host.endsWith(".myr.id") ||
      host === "mayar.club" ||
      host.endsWith(".mayar.club") ||
      host === "mayar.io" ||
      host.endsWith(".mayar.io")
    );
  } catch {
    return false;
  }
}

export function computeSubscriptionExpiry(
  planCycle: BillingCycle,
  currentExpiresAtIso?: string | null,
  now = new Date(),
): string {
  const spec = MAYAR_PLAN_SPECS[planCycle];
  const currentExpMs = currentExpiresAtIso ? new Date(currentExpiresAtIso).getTime() : NaN;
  const baseMs =
    Number.isFinite(currentExpMs) && currentExpMs > now.getTime() ? currentExpMs : now.getTime();
  const next = new Date(baseMs);
  next.setDate(next.getDate() + spec.durationDays);
  return next.toISOString();
}

export interface MayarStatusCheckInput {
  rawStatus?: unknown;
  transactions?: Array<{ status?: unknown; amount?: unknown }> | null;
  invoiceAmount?: unknown;
  expectedAmountIdr: number;
  expiresAtIso?: string | null;
  now?: Date;
}

export type NormalizedMayarStatus = "paid" | "unpaid" | "expired";

function isPaidStatusValue(val: unknown): boolean {
  if (val === true) return true;
  if (typeof val !== "string") return false;
  const s = val.trim().toLowerCase();
  return s === "paid" || s === "settled" || s === "completed" || s === "success";
}

function isExpiredOrClosedStatusValue(val: unknown): boolean {
  if (typeof val !== "string") return false;
  const s = val.trim().toLowerCase();
  return (
    s === "closed" || s === "expired" || s === "failed" || s === "cancelled" || s === "canceled"
  );
}

export function normalizeMayarPaymentStatus(input: MayarStatusCheckInput): NormalizedMayarStatus {
  const now = input.now ?? new Date();

  if (isExpiredOrClosedStatusValue(input.rawStatus)) {
    return "expired";
  }

  const rawLower = typeof input.rawStatus === "string" ? input.rawStatus.trim().toLowerCase() : "";
  const explicitlyUnpaid =
    rawLower === "unpaid" || rawLower === "pending" || input.rawStatus === false;

  const hasPaidTransaction =
    !explicitlyUnpaid && Array.isArray(input.transactions)
      ? input.transactions.some((tx) => isPaidStatusValue(tx?.status))
      : false;

  const paidFlag = isPaidStatusValue(input.rawStatus) || hasPaidTransaction;

  if (paidFlag) {
    const numAmount = Number(input.invoiceAmount);
    if (Number.isFinite(numAmount) && numAmount > 0 && numAmount < input.expectedAmountIdr) {
      return "unpaid";
    }
    return "paid";
  }

  if (input.expiresAtIso) {
    const expMs = new Date(input.expiresAtIso).getTime();
    if (Number.isFinite(expMs) && now.getTime() > expMs) {
      return "expired";
    }
  }

  return "unpaid";
}

export interface VoucherRecord {
  id?: string;
  code: string;
  discountType: string;
  finalPrice: number;
  targetProduct: string;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  expiresAt: string;
}

export type VoucherValidationResult =
  | {
      ok: true;
      code: string;
      finalPriceIdr: number;
      message: string;
    }
  | {
      ok: false;
      message: string;
    };

export function validateVoucherRecord(
  voucher: VoucherRecord | null | undefined,
  planCycle: BillingCycle,
  now = new Date(),
): VoucherValidationResult {
  if (!voucher || !voucher.isActive) {
    return { ok: false, message: "Voucher sudah tidak berlaku" };
  }

  const expiresMs = new Date(voucher.expiresAt).getTime();
  if (!Number.isFinite(expiresMs) || expiresMs <= now.getTime()) {
    return { ok: false, message: "Voucher sudah tidak berlaku" };
  }

  if (voucher.usedCount >= voucher.maxUses) {
    return { ok: false, message: "Voucher sudah tidak berlaku" };
  }

  const targetNorm = voucher.targetProduct.trim().toLowerCase();
  const matchesMonthly =
    planCycle === "monthly" &&
    (targetNorm === "monthly" ||
      targetNorm === "1 bulan 29k" ||
      targetNorm === "1_bulan_29k" ||
      targetNorm === "bestie_monthly");

  if (!matchesMonthly && targetNorm !== planCycle) {
    return { ok: false, message: "Voucher hanya berlaku untuk paket 1 Bulan 29k" };
  }

  const formattedPrice = `Rp${voucher.finalPrice.toLocaleString("id-ID")}`;
  return {
    ok: true,
    code: voucher.code.toUpperCase(),
    finalPriceIdr: voucher.finalPrice,
    message: `Voucher ${voucher.code.toUpperCase()} dipakai - Harga Beta Tester ${formattedPrice}`,
  };
}
