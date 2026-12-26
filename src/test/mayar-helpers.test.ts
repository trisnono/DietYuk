import { describe, expect, it } from "vitest";

import {
  computeSubscriptionExpiry,
  formatCountdownMmSs,
  getRemainingSeconds,
  hydratePaymentOrderFromRow,
  isAllowedMayarCheckoutUrl,
  isValidAppOrigin,
  MAYAR_PLAN_SPECS,
  MAYAR_UNPAID_TIMEOUT_MINUTES,
  normalizeMayarPaymentStatus,
  parseMayarOrderMeta,
  sanitizeMayarMobile,
  serializeMayarOrderMeta,
  validateVoucherRecord,
} from "@/services/mayar-helpers";

describe("Mayar.id Payment Gateway Helpers", () => {
  it("defines authoritative plan pricing for monthly and quarterly cycles", () => {
    expect(MAYAR_PLAN_SPECS.monthly.priceIdr).toBe(29000);
    expect(MAYAR_PLAN_SPECS.monthly.durationDays).toBe(30);
    expect(MAYAR_PLAN_SPECS.quarterly.priceIdr).toBe(59000);
    expect(MAYAR_PLAN_SPECS.quarterly.durationDays).toBe(90);
  });

  it("validates allowed Mayar checkout domains and app origins", () => {
    expect(isAllowedMayarCheckoutUrl("https://dietyuk.myr.id/invoices/abc123")).toBe(true);
    expect(isAllowedMayarCheckoutUrl("https://web.mayar.id/invoices/abc123")).toBe(true);
    expect(isAllowedMayarCheckoutUrl("https://web.mayar.club/invoices/abc123")).toBe(true);
    expect(isAllowedMayarCheckoutUrl("http://dietyuk.myr.id/invoices/abc123")).toBe(false);
    expect(isAllowedMayarCheckoutUrl("https://evil.example.com/phish")).toBe(false);

    expect(isValidAppOrigin("https://dietyuk.com")).toBe(true);
    expect(isValidAppOrigin("https://app.dietyuk.com")).toBe(true);
    expect(isValidAppOrigin("http://localhost:8080")).toBe(true);
    expect(isValidAppOrigin("https://evil.example.com")).toBe(false);
    expect(isValidAppOrigin("https://preview.example.dev", ["https://preview.example.dev"])).toBe(
      true,
    );
    expect(isValidAppOrigin("http://example.com")).toBe(false);
    expect(isValidAppOrigin("javascript:alert(1)")).toBe(false);
  });

  it("normalizes Indonesian phone numbers for Mayar invoice payloads", () => {
    expect(sanitizeMayarMobile("0812-8890-4321")).toBe("081288904321");
    expect(sanitizeMayarMobile("+62 857 9752 2261")).toBe("085797522261");
    expect(sanitizeMayarMobile("")).toBe("081200000000");
  });

  it("serializes and hydrates Mayar metadata safely even from legacy payment_orders rows", () => {
    const serialized = serializeMayarOrderMeta({
      provider: "mayar",
      mayarInvoiceId: "inv-uuid-123",
      mayarTransactionId: "tx-uuid-456",
      paymentUrl: "https://dietyuk.myr.id/invoices/abc123",
      gatewayStatus: "unpaid",
    });

    const parsed = parseMayarOrderMeta(serialized);
    expect(parsed).toEqual({
      provider: "mayar",
      mayarInvoiceId: "inv-uuid-123",
      mayarTransactionId: "tx-uuid-456",
      paymentUrl: "https://dietyuk.myr.id/invoices/abc123",
      gatewayStatus: "unpaid",
    });

    const hydrated = hydratePaymentOrderFromRow({
      id: "ORD-123",
      plan_cycle: "quarterly",
      amount_idr: 59000,
      method: "qris",
      status: "pending",
      created_at: "2026-12-24T01:00:00.000Z",
      expires_at: "2026-12-24T01:15:00.000Z",
      qris_payload: serialized,
    });

    expect(hydrated.provider).toBe("mayar");
    expect(hydrated.method).toBe("mayar");
    expect(hydrated.mayarInvoiceId).toBe("inv-uuid-123");
    expect(hydrated.paymentUrl).toBe("https://dietyuk.myr.id/invoices/abc123");
  });

  it("validates payment status strictly: unpaid/failed stay unpaid, paid requires full amount", () => {
    const future = "2026-12-24T12:00:00.000Z";
    const now = new Date("2026-12-24T10:00:00.000Z");

    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "unpaid",
        expectedAmountIdr: 59000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("unpaid");

    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "paid",
        invoiceAmount: 59000,
        expectedAmountIdr: 59000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("paid");

    // Reject underpaid amount tampering
    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "paid",
        invoiceAmount: 1000,
        expectedAmountIdr: 59000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("unpaid");

    // Explicit top-level unpaid status must NOT be overridden by nested transactions
    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "unpaid",
        transactions: [{ status: "settled", amount: 29000 }],
        invoiceAmount: 29000,
        expectedAmountIdr: 29000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("unpaid");

    // Detect settled transaction inside transactions[] when top-level status is omitted
    expect(
      normalizeMayarPaymentStatus({
        transactions: [{ status: "settled", amount: 29000 }],
        invoiceAmount: 29000,
        expectedAmountIdr: 29000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("paid");

    // Closed or expired invoice returns expired
    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "closed",
        expectedAmountIdr: 29000,
        expiresAtIso: future,
        now,
      }),
    ).toBe("expired");

    expect(
      normalizeMayarPaymentStatus({
        rawStatus: "unpaid",
        expectedAmountIdr: 29000,
        expiresAtIso: "2026-12-24T09:00:00.000Z",
        now,
      }),
    ).toBe("expired");
  });

  it("extends subscription expiry from remaining active time on renewal", () => {
    const now = new Date("2026-12-01T00:00:00.000Z");
    const freshExpiry = computeSubscriptionExpiry("monthly", null, now);
    expect(freshExpiry.slice(0, 10)).toBe("2026-12-31");

    const activeExpiry = "2026-12-10T00:00:00.000Z";
    const renewedExpiry = computeSubscriptionExpiry("monthly", activeExpiry, now);
    expect(renewedExpiry.slice(0, 10)).toBe("2027-01-09");
  });

  it("enforces 15-minute unpaid timeout and formats countdown MM:SS", () => {
    expect(MAYAR_UNPAID_TIMEOUT_MINUTES).toBe(15);
    const nowMs = new Date("2026-12-24T10:00:00.000Z").getTime();
    const expiresAt = new Date(nowMs + 15 * 60 * 1000).toISOString();

    expect(getRemainingSeconds(expiresAt, nowMs)).toBe(900);
    expect(formatCountdownMmSs(900)).toBe("15:00");
    expect(formatCountdownMmSs(65)).toBe("01:05");
    expect(getRemainingSeconds(expiresAt, nowMs + 15 * 60 * 1000 + 1000)).toBe(0);
    expect(formatCountdownMmSs(0)).toBe("00:00");
  });

  it("validates beta tester voucher TEMAN1K strictly for 1-month 29k plan", () => {
    const now = new Date("2026-12-24T10:00:00.000Z");
    const validVoucher = {
      code: "TEMAN1K",
      discountType: "fixed_price",
      finalPrice: 1000,
      targetProduct: "monthly",
      maxUses: 10,
      usedCount: 0,
      isActive: true,
      expiresAt: "2026-12-31T23:59:59+07:00",
    };

    const okRes = validateVoucherRecord(validVoucher, "monthly", now);
    expect(okRes).toEqual({
      ok: true,
      code: "TEMAN1K",
      finalPriceIdr: 1000,
      message: "Voucher TEMAN1K dipakai - Harga Beta Tester Rp1.000",
    });

    const wrongPlan = validateVoucherRecord(validVoucher, "quarterly", now);
    expect(wrongPlan).toEqual({
      ok: false,
      message: "Voucher hanya berlaku untuk paket 1 Bulan 29k",
    });

    const inactive = validateVoucherRecord({ ...validVoucher, isActive: false }, "monthly", now);
    expect(inactive).toEqual({ ok: false, message: "Voucher sudah tidak berlaku" });

    const exhausted = validateVoucherRecord({ ...validVoucher, usedCount: 10 }, "monthly", now);
    expect(exhausted).toEqual({ ok: false, message: "Voucher sudah tidak berlaku" });

    const expired = validateVoucherRecord(
      { ...validVoucher, expiresAt: "2026-12-01T00:00:00.000Z" },
      "monthly",
      now,
    );
    expect(expired).toEqual({ ok: false, message: "Voucher sudah tidak berlaku" });
  });
});
