import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { checkRateLimit } from "@/lib/rate-limit";
import { processMayarWebhookRequest } from "@/services/mayar-server";

describe("Security Controls: Rate Limiting & Fail-Closed Webhook", () => {
  const originalWebhookSecret = process.env["MAYAR_WEBHOOK_SECRET"];

  beforeEach(() => {
    delete process.env["MAYAR_WEBHOOK_SECRET"];
  });

  afterEach(() => {
    if (originalWebhookSecret !== undefined) {
      process.env["MAYAR_WEBHOOK_SECRET"] = originalWebhookSecret;
    } else {
      delete process.env["MAYAR_WEBHOOK_SECRET"];
    }
  });

  it("enforces sliding-window rate limits and resets after window expires", () => {
    const key = `test-rl-${Date.now()}`;
    const start = 1_000_000;

    expect(checkRateLimit(key, 2, 60_000, start)).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
    expect(checkRateLimit(key, 2, 60_000, start + 1_000)).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });

    const blocked = checkRateLimit(key, 2, 60_000, start + 2_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    expect(checkRateLimit(key, 2, 60_000, start + 61_000)).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
    });
  });

  it("rejects Mayar webhooks fail-closed when MAYAR_WEBHOOK_SECRET is missing or mismatched", async () => {
    const noSecretRes = await processMayarWebhookRequest({ event: "payment.received", data: {} });
    expect(noSecretRes.ok).toBe(false);
    expect(noSecretRes.statusCode).toBe(500);

    process.env["MAYAR_WEBHOOK_SECRET"] = "super-secret-token";
    const badTokenRes = await processMayarWebhookRequest(
      { event: "payment.received", data: {} },
      "wrong-token",
    );
    expect(badTokenRes.ok).toBe(false);
    expect(badTokenRes.statusCode).toBe(401);

    const missingTokenRes = await processMayarWebhookRequest(
      { event: "payment.received", data: {} },
      null,
    );
    expect(missingTokenRes.ok).toBe(false);
    expect(missingTokenRes.statusCode).toBe(401);
  });
});
