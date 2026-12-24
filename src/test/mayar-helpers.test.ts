import { describe, expect, it } from "vitest";

import {
  computeSubscriptionExpiry,
  hydratePaymentOrderFromRow,
  isAllowedMayarCheckoutUrl,
  isValidAppOrigin,
  MAYAR_PLAN_SPECS,
  normalizeMayarPaymentStatus,
  parseMayarOrderMeta,
  sanitizeMayarMobile,
  serializeMayarOrderMeta,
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

    expect(isValidAppOrigin("https://dietyuk.club")).toBe(true);
    expect(isValidAppOrigin("http://localhost:8080")).toBe(true);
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
      expires_at: "2026-12-24T01:30:00.000Z",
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
});
