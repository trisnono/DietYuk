import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { checkRateLimit, getClientRateLimitKey } from "@/lib/rate-limit";
import {
  computeSubscriptionExpiry,
  hydratePaymentOrderFromRow,
  isAllowedMayarCheckoutUrl,
  isValidAppOrigin,
  MAYAR_PLAN_SPECS,
  MAYAR_UNPAID_TIMEOUT_MS,
  normalizeMayarPaymentStatus,
  parseMayarOrderMeta,
  sanitizeMayarMobile,
  serializeMayarOrderMeta,
  validateVoucherRecord,
  type VoucherRecord,
} from "@/services/mayar-helpers";
import type { BillingCycle, PaymentOrder } from "@/types/dietyuk";

async function readEnvFallback(key: string): Promise<string | undefined> {
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key];
  }
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) return metaEnv[key];
  try {
    const [{ existsSync, readFileSync }, { resolve }] = await Promise.all([
      import("node:fs"),
      import("node:path"),
    ]);
    for (const file of [".env.local", ".env"]) {
      const fullPath = resolve(process.cwd(), file);
      if (!existsSync(fullPath)) continue;
      const content = readFileSync(fullPath, "utf8");
      const match = content.match(new RegExp(`^${key}=(.+)$`, "m"));
      if (match?.[1]) {
        return match[1].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // Ignore on edge/serverless runtimes without filesystem access
  }
  return undefined;
}

async function resolveMayarBaseUrl(): Promise<string> {
  const configured = (await readEnvFallback("MAYAR_API_URL"))?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "").replace(/\/hl\/v[12]$/i, "");
  }
  const envName = (await readEnvFallback("MAYAR_ENV"))?.trim().toLowerCase();
  if (envName === "sandbox") {
    return "https://api.mayar.club";
  }
  return "https://api.mayar.id";
}

function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

async function getAllowedAppOriginsFromEnv(): Promise<string[]> {
  const values = await Promise.all([
    readEnvFallback("SITE_URL"),
    readEnvFallback("VITE_SITE_URL"),
    readEnvFallback("APP_URL"),
    readEnvFallback("ALLOWED_APP_ORIGINS"),
  ]);
  return values
    .flatMap((v) => (v ? v.split(",") : []))
    .map((v) => v.trim())
    .filter(Boolean);
}

async function getMayarConfig() {
  const [apiKey, baseUrl, webhookSecret] = await Promise.all([
    readEnvFallback("MAYAR_API_KEY"),
    resolveMayarBaseUrl(),
    readEnvFallback("MAYAR_WEBHOOK_SECRET"),
  ]);
  return {
    apiKey: apiKey?.trim(),
    baseUrl,
    webhookSecret: webhookSecret?.trim(),
  };
}

async function getSupabaseEnv() {
  const [viteUrl, srvUrl, viteAnon, srvAnon, serviceRole] = await Promise.all([
    readEnvFallback("VITE_SUPABASE_URL"),
    readEnvFallback("SUPABASE_URL"),
    readEnvFallback("VITE_SUPABASE_ANON_KEY"),
    readEnvFallback("SUPABASE_ANON_KEY"),
    readEnvFallback("SUPABASE_SERVICE_ROLE_KEY"),
  ]);
  return {
    supabaseUrl: (viteUrl || srvUrl || "").trim(),
    anonKey: (viteAnon || srvAnon || "").trim(),
    serviceRoleKey: (serviceRole || "").trim(),
  };
}

async function getAuthenticatedSupabase(accessToken: string): Promise<{
  user: { id: string; email: string | null; fullName: string };
  dbClient: SupabaseClient;
} | null> {
  const { supabaseUrl, anonKey, serviceRoleKey } = await getSupabaseEnv();
  if (!supabaseUrl || !anonKey) return null;

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });

  const { data: userData, error: userErr } = await userClient.auth.getUser(accessToken);
  if (userErr || !userData.user) {
    return null;
  }

  const metaName =
    (userData.user.user_metadata?.["full_name"] as string | undefined) ||
    (userData.user.user_metadata?.["name"] as string | undefined) ||
    userData.user.email?.split("@")[0] ||
    "Bestie";

  const dbClient = serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : userClient;

  return {
    user: {
      id: userData.user.id,
      email: userData.user.email ?? null,
      fullName: metaName,
    },
    dbClient,
  };
}

async function getServiceSupabaseClient(): Promise<SupabaseClient | null> {
  const { supabaseUrl, serviceRoleKey } = await getSupabaseEnv();
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function mayarApiFetch<T = unknown>(
  apiKey: string,
  baseUrl: string,
  v2Path: string,
  v1Path: string,
  init: RequestInit,
): Promise<{ ok: boolean; status: number; json: T | null; errorMessage?: string }> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  for (const path of [v2Path, v1Path]) {
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers,
        signal: init.signal ?? AbortSignal.timeout(15000),
      });

      const rawText = await response.text();
      let parsed: T | null = null;
      try {
        parsed = rawText ? (JSON.parse(rawText) as T) : null;
      } catch {
        parsed = null;
      }

      if (response.ok) {
        return { ok: true, status: response.status, json: parsed };
      }

      // If V2 endpoint path is unavailable on this merchant/environment, fall back to V1
      if (
        path === v2Path &&
        v1Path !== v2Path &&
        (response.status === 404 || response.status === 405 || response.status === 410)
      ) {
        continue;
      }

      const errObj = parsed as { messages?: unknown; message?: unknown; error?: unknown } | null;
      const errMsg =
        (typeof errObj?.messages === "string" && errObj.messages) ||
        (typeof errObj?.message === "string" && errObj.message) ||
        (typeof errObj?.error === "string" && errObj.error) ||
        `HTTP ${response.status}`;

      return { ok: false, status: response.status, json: parsed, errorMessage: errMsg };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gagal menghubungi gateway Mayar";
      return { ok: false, status: 502, json: null, errorMessage: message };
    }
  }

  return { ok: false, status: 502, json: null, errorMessage: "Endpoint Mayar tidak merespons." };
}

interface MayarCreateInvoiceResponse {
  statusCode?: number;
  messages?: string;
  data?:
    | {
        id?: string;
        transactionId?: string;
        transaction_id?: string;
        link?: string;
        paymentUrl?: string;
      }
    | Array<{
        id?: string;
        transactionId?: string;
        transaction_id?: string;
        link?: string;
        paymentUrl?: string;
      }>;
}

interface MayarInvoiceDetailResponse {
  statusCode?: number;
  messages?: string;
  data?:
    | {
        id?: string;
        amount?: number;
        status?: string | boolean;
        link?: string;
        paymentUrl?: string;
        paymentLinkId?: string;
        transactionId?: string;
        expiredAt?: string | number;
        transactions?: Array<{ id?: string; status?: string | boolean; amount?: number }>;
        extraData?: Record<string, unknown>;
      }
    | Array<{
        id?: string;
        amount?: number;
        status?: string | boolean;
        link?: string;
        paymentUrl?: string;
        paymentLinkId?: string;
        transactionId?: string;
        expiredAt?: string | number;
        transactions?: Array<{ id?: string; status?: string | boolean; amount?: number }>;
        extraData?: Record<string, unknown>;
      }>;
}

type PaymentOrderRowInput = Parameters<typeof hydratePaymentOrderFromRow>[0];

function unwrapMayarData<T>(data: T | T[] | undefined): T | null {
  if (!data) return null;
  if (Array.isArray(data)) return data[0] ?? null;
  return data;
}

async function getPublicSupabaseClient(): Promise<SupabaseClient | null> {
  const { supabaseUrl, anonKey, serviceRoleKey } = await getSupabaseEnv();
  const key = serviceRoleKey || anonKey;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function fetchAndValidateVoucher(
  dbClient: SupabaseClient,
  rawCode: string,
  planCycle: BillingCycle,
) {
  const normalizedCode = rawCode.trim().toUpperCase();
  if (!normalizedCode) {
    return { ok: false as const, message: "Masukkan kode voucher terlebih dahulu." };
  }

  const { data: row, error } = await dbClient
    .from("vouchers")
    .select("*")
    .ilike("code", normalizedCode)
    .maybeSingle();

  if (error || !row) {
    return { ok: false as const, message: "Voucher sudah tidak berlaku" };
  }

  const voucher: VoucherRecord = {
    id: String(row["id"]),
    code: String(row["code"]),
    discountType: String(row["discount_type"] ?? "fixed_price"),
    finalPrice: Number(row["final_price"]),
    targetProduct: String(row["target_product"] ?? ""),
    maxUses: Number(row["max_uses"] ?? 0),
    usedCount: Number(row["used_count"] ?? 0),
    isActive: Boolean(row["is_active"]),
    expiresAt: String(row["expires_at"]),
  };

  return validateVoucherRecord(voucher, planCycle);
}

const ValidateVoucherSchema = z.object({
  code: z.string().min(1).max(60),
  planCycle: z.enum(["monthly", "quarterly"]),
});

export const validateVoucherServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof ValidateVoucherSchema>) => ValidateVoucherSchema.parse(data))
  .handler(async ({ data }) => {
    const rateKey = await getClientRateLimitKey("voucher");
    const limit = checkRateLimit(rateKey, 20, 60_000);
    if (!limit.allowed) {
      return {
        ok: false as const,
        message: `Terlalu banyak percobaan voucher. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      };
    }

    const dbClient = (await getServiceSupabaseClient()) ?? (await getPublicSupabaseClient());
    if (!dbClient) {
      return { ok: false as const, message: "Layanan voucher belum tersedia." };
    }
    return await fetchAndValidateVoucher(dbClient, data.code, data.planCycle);
  });

async function persistPendingOrder(
  dbClient: SupabaseClient,
  userId: string,
  order: PaymentOrder,
): Promise<void> {
  const fullRow = {
    id: order.id,
    user_id: userId,
    plan_cycle: order.planCycle,
    amount_idr: order.amountIdr,
    method: "mayar" as const,
    status: "pending" as const,
    created_at: order.createdAt,
    expires_at: order.expiresAt,
    paid_at: null,
    qris_payload: order.qrisPayload,
    mayar_invoice_id: order.mayarInvoiceId ?? null,
    mayar_transaction_id: order.mayarTransactionId ?? null,
    payment_url: order.paymentUrl ?? null,
    voucher_code: order.voucherCode ?? null,
  };

  const { error: fullErr } = await dbClient.from("payment_orders").upsert(fullRow);
  if (!fullErr) return;

  // Fallback for databases still running pre-migration payment_orders constraints/columns
  const { error: legacyErr } = await dbClient.from("payment_orders").upsert({
    id: order.id,
    user_id: userId,
    plan_cycle: order.planCycle,
    amount_idr: order.amountIdr,
    method: "qris",
    status: "pending",
    created_at: order.createdAt,
    expires_at: order.expiresAt,
    paid_at: null,
    qris_payload: order.qrisPayload,
  });

  if (legacyErr) {
    throw new Error(`Gagal menyimpan order pembayaran: ${legacyErr.message}`);
  }
}

async function markOrderPaidInDatabase(
  dbClient: SupabaseClient,
  userId: string,
  order: PaymentOrder,
): Promise<{ updatedOrder: PaymentOrder; subscriptionExpiresAt: string }> {
  const now = new Date();
  const nowIso = now.toISOString();

  const { data: profileRow } = await dbClient
    .from("profiles")
    .select("subscription_expires_at")
    .eq("id", userId)
    .maybeSingle();

  const subscriptionExpiresAt = computeSubscriptionExpiry(
    order.planCycle,
    (profileRow?.["subscription_expires_at"] as string | null | undefined) ?? null,
    now,
  );

  const meta = parseMayarOrderMeta(order.qrisPayload);
  const updatedPayload = meta
    ? serializeMayarOrderMeta({ ...meta, gatewayStatus: "paid" })
    : order.qrisPayload;

  const { data: currentOrderRow } = await dbClient
    .from("payment_orders")
    .select("status, voucher_code")
    .eq("id", order.id)
    .eq("user_id", userId)
    .maybeSingle();

  const wasAlreadyPaid = currentOrderRow?.["status"] === "paid";
  const effectiveVoucherCode =
    order.voucherCode ||
    (typeof currentOrderRow?.["voucher_code"] === "string"
      ? currentOrderRow["voucher_code"]
      : undefined);

  await dbClient
    .from("payment_orders")
    .update({
      status: "paid",
      paid_at: nowIso,
      qris_payload: updatedPayload,
      ...(effectiveVoucherCode ? { voucher_code: effectiveVoucherCode } : {}),
    })
    .eq("id", order.id)
    .eq("user_id", userId);

  const { data: updatedProfileRows, error: profErr } = await dbClient
    .from("profiles")
    .update({
      plan_tier: "bestie_plus",
      billing_cycle: order.planCycle,
      subscription_expires_at: subscriptionExpiresAt,
      updated_at: nowIso,
    })
    .eq("id", userId)
    .select("id");

  if (profErr) {
    throw new Error(`Pembayaran terverifikasi namun gagal memperbarui profil: ${profErr.message}`);
  }

  if (!updatedProfileRows || updatedProfileRows.length === 0) {
    const { error: upsertErr } = await dbClient.from("profiles").upsert({
      id: userId,
      plan_tier: "bestie_plus",
      billing_cycle: order.planCycle,
      subscription_expires_at: subscriptionExpiresAt,
      updated_at: nowIso,
    });
    if (upsertErr) {
      throw new Error(
        `Pembayaran terverifikasi namun gagal menyimpan profil VIP: ${upsertErr.message}`,
      );
    }
  }

  try {
    await dbClient.from("bestie_subscriptions").insert({
      user_id: userId,
      plan_tier: "bestie_plus",
      billing_cycle: order.planCycle,
      status: "active",
      started_at: nowIso,
      expires_at: subscriptionExpiresAt,
      voucher_code: effectiveVoucherCode ?? null,
    });
  } catch {
    // Non-fatal if bestie_subscriptions table isn't provisioned yet
  }

  if (effectiveVoucherCode && !wasAlreadyPaid) {
    try {
      const { error: rpcErr } = await dbClient.rpc("increment_voucher_usage", {
        p_code: effectiveVoucherCode,
      });
      if (rpcErr) {
        const { data: vRow } = await dbClient
          .from("vouchers")
          .select("id, used_count")
          .ilike("code", effectiveVoucherCode)
          .maybeSingle();
        if (vRow) {
          await dbClient
            .from("vouchers")
            .update({ used_count: Number(vRow["used_count"] ?? 0) + 1 })
            .eq("id", vRow["id"]);
        }
      }
    } catch {
      // Non-fatal if voucher RPC isn't provisioned yet
    }
  }

  const updatedOrder: PaymentOrder = {
    ...order,
    status: "paid",
    paidAt: nowIso,
    qrisPayload: updatedPayload,
    gatewayStatus: "paid",
    ...(effectiveVoucherCode ? { voucherCode: effectiveVoucherCode } : {}),
  };

  return { updatedOrder, subscriptionExpiresAt };
}

async function markOrderExpiredInDatabase(
  dbClient: SupabaseClient,
  userId: string,
  order: PaymentOrder,
): Promise<PaymentOrder> {
  const meta = parseMayarOrderMeta(order.qrisPayload);
  const updatedPayload = meta
    ? serializeMayarOrderMeta({ ...meta, gatewayStatus: "expired" })
    : order.qrisPayload;

  await dbClient
    .from("payment_orders")
    .update({
      status: "expired",
      qris_payload: updatedPayload,
    })
    .eq("id", order.id)
    .eq("user_id", userId);

  return {
    ...order,
    status: "expired",
    qrisPayload: updatedPayload,
    gatewayStatus: "expired",
  };
}

async function fetchMayarInvoiceStatus(
  apiKey: string,
  baseUrl: string,
  mayarInvoiceId: string,
  expectedAmountIdr: number,
  expiresAtIso: string,
) {
  const encodedId = encodeURIComponent(mayarInvoiceId);
  const res = await mayarApiFetch<MayarInvoiceDetailResponse>(
    apiKey,
    baseUrl,
    `/hl/v2/invoices/${encodedId}`,
    `/hl/v2/payments/${encodedId}`,
    { method: "GET" },
  );

  if (!res.ok || !res.json) {
    return {
      ok: false as const,
      errorMessage: res.errorMessage || "Gagal memeriksa status tagihan di Mayar.",
    };
  }

  const detail = unwrapMayarData(res.json.data);
  if (!detail) {
    return {
      ok: false as const,
      errorMessage: "Data tagihan tidak ditemukan di Mayar.",
    };
  }

  const normalizedStatus = normalizeMayarPaymentStatus({
    rawStatus: detail.status,
    transactions: detail.transactions ?? null,
    invoiceAmount: detail.amount,
    expectedAmountIdr,
    expiresAtIso,
  });

  const resolvedPaymentUrl =
    (typeof detail.paymentUrl === "string" && detail.paymentUrl.startsWith("https://")
      ? detail.paymentUrl
      : undefined) ||
    (typeof detail.link === "string" && detail.link.startsWith("https://")
      ? detail.link
      : undefined);

  return {
    ok: true as const,
    status: normalizedStatus,
    rawStatus: typeof detail.status === "string" ? detail.status : String(detail.status ?? ""),
    paymentUrl: resolvedPaymentUrl,
  };
}

const CreateMayarCheckoutSchema = z.object({
  accessToken: z.string().min(10),
  planCycle: z.enum(["monthly", "quarterly"]),
  origin: z.string().min(8).max(300),
  customerName: z.string().max(120).optional(),
  customerMobile: z.string().max(30).optional(),
  voucherCode: z.string().max(60).optional(),
  forceNew: z.boolean().optional(),
});

export const createMayarCheckoutServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof CreateMayarCheckoutSchema>) =>
    CreateMayarCheckoutSchema.parse(data),
  )
  .handler(async ({ data }) => {
    const { apiKey, baseUrl } = await getMayarConfig();
    if (!apiKey) {
      return {
        ok: false as const,
        message: "MAYAR_API_KEY belum dikonfigurasi di server.",
      };
    }

    const allowedOrigins = await getAllowedAppOriginsFromEnv();
    if (!isValidAppOrigin(data.origin, allowedOrigins)) {
      return {
        ok: false as const,
        message: "Origin aplikasi tidak valid untuk redirect pembayaran.",
      };
    }

    const auth = await getAuthenticatedSupabase(data.accessToken);
    if (!auth) {
      return {
        ok: false as const,
        message: "Sesi login tidak valid. Silakan masuk akun kembali sebelum membayar.",
      };
    }

    const { user, dbClient } = auth;
    const planSpec = MAYAR_PLAN_SPECS[data.planCycle as BillingCycle];

    let effectiveAmountIdr = planSpec.priceIdr;
    let appliedVoucherCode: string | undefined;

    if (data.voucherCode?.trim()) {
      const voucherCheck = await fetchAndValidateVoucher(
        dbClient,
        data.voucherCode,
        data.planCycle,
      );
      if (!voucherCheck.ok) {
        return {
          ok: false as const,
          message: voucherCheck.message,
        };
      }
      effectiveAmountIdr = voucherCheck.finalPriceIdr;
      appliedVoucherCode = voucherCheck.code;
    }

    // Fetch profile for fallback name & WhatsApp number
    const { data: profile } = await dbClient
      .from("profiles")
      .select("name, full_name, whatsapp_number, subscription_expires_at, plan_tier")
      .eq("id", user.id)
      .maybeSingle();

    const customerName =
      data.customerName?.trim() ||
      (profile?.["full_name"] as string | null) ||
      (profile?.["name"] as string | null) ||
      user.fullName ||
      "Member DietYuk";
    const customerEmail = user.email || `member-${user.id.slice(0, 8)}@dietyuk.com`;
    const customerMobile = sanitizeMayarMobile(
      data.customerMobile || (profile?.["whatsapp_number"] as string | null),
    );

    // Before creating a new invoice, check if user already has an open Mayar invoice for the same plan
    if (!data.forceNew) {
      const { data: existingRows } = await dbClient
        .from("payment_orders")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "pending")
        .eq("plan_cycle", data.planCycle)
        .order("created_at", { ascending: false })
        .limit(1);

      const existingRow = existingRows?.[0];
      if (existingRow) {
        const existingOrder = hydratePaymentOrderFromRow(existingRow as PaymentOrderRowInput);
        if (
          existingOrder.mayarInvoiceId &&
          existingOrder.paymentUrl &&
          existingOrder.amountIdr === effectiveAmountIdr &&
          (existingOrder.voucherCode ?? null) === (appliedVoucherCode ?? null) &&
          new Date(existingOrder.expiresAt).getTime() > Date.now() + 60 * 1000
        ) {
          // Verify with Mayar first in case the user already paid it
          const check = await fetchMayarInvoiceStatus(
            apiKey,
            baseUrl,
            existingOrder.mayarInvoiceId,
            existingOrder.amountIdr,
            existingOrder.expiresAt,
          );

          if (check.ok && check.status === "paid") {
            const { updatedOrder, subscriptionExpiresAt } = await markOrderPaidInDatabase(
              dbClient,
              user.id,
              existingOrder,
            );
            return {
              ok: true as const,
              alreadyPaid: true as const,
              order: updatedOrder,
              paymentUrl: existingOrder.paymentUrl,
              subscriptionExpiresAt,
            };
          }

          if (check.ok && check.status === "unpaid") {
            return {
              ok: true as const,
              alreadyPaid: false as const,
              reusedExisting: true as const,
              order: existingOrder,
              paymentUrl: existingOrder.paymentUrl,
            };
          }

          if (check.ok && check.status === "expired") {
            await markOrderExpiredInDatabase(dbClient, user.id, existingOrder);
          }
        }
      }
    }

    const now = new Date();
    const expiredAtDate = new Date(now.getTime() + MAYAR_UNPAID_TIMEOUT_MS);
    const randomBytes = new Uint8Array(4);
    globalThis.crypto.getRandomValues(randomBytes);
    const randomSuffix = Array.from(randomBytes, (b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
    const orderId = `ORD-${now.getTime().toString(36).toUpperCase()}-${randomSuffix}`;
    const cleanOrigin = data.origin.replace(/\/+$/, "");
    const redirectUrl = `${cleanOrigin}/bestie?payment_return=1&order_id=${encodeURIComponent(orderId)}`;

    const createRes = await mayarApiFetch<MayarCreateInvoiceResponse>(
      apiKey,
      baseUrl,
      "/hl/v2/invoices/create",
      "/hl/v2/invoice/create",
      {
        method: "POST",
        body: JSON.stringify({
          name: customerName,
          email: customerEmail,
          mobile: customerMobile,
          redirectUrl,
          description: appliedVoucherCode
            ? `Langganan ${planSpec.name} • Voucher ${appliedVoucherCode} (${orderId})`
            : `Langganan ${planSpec.name} (${orderId})`,
          expiredAt: expiredAtDate.toISOString(),
          items: [
            {
              quantity: 1,
              rate: effectiveAmountIdr,
              description: appliedVoucherCode
                ? `${planSpec.name} (Voucher ${appliedVoucherCode})`
                : planSpec.name,
            },
          ],
          extraData: {
            orderId,
            userId: user.id,
            planCycle: data.planCycle,
            ...(appliedVoucherCode ? { voucherCode: appliedVoucherCode } : {}),
          },
        }),
      },
    );

    if (!createRes.ok || !createRes.json) {
      return {
        ok: false as const,
        message: `Gagal membuat link pembayaran Mayar: ${createRes.errorMessage || "Terjadi kendala gateway."}`,
      };
    }

    const created = unwrapMayarData(createRes.json.data);
    const mayarInvoiceId = created?.id?.trim();
    const mayarTransactionId = (created?.transactionId || created?.transaction_id)?.trim();
    const paymentUrl = (created?.link || created?.paymentUrl)?.trim();

    if (!mayarInvoiceId || !paymentUrl || !isAllowedMayarCheckoutUrl(paymentUrl)) {
      return {
        ok: false as const,
        message: "Mayar tidak mengembalikan URL pembayaran yang valid.",
      };
    }

    const payloadJson = serializeMayarOrderMeta({
      provider: "mayar",
      mayarInvoiceId,
      ...(mayarTransactionId ? { mayarTransactionId } : {}),
      paymentUrl,
      gatewayStatus: "unpaid",
      ...(appliedVoucherCode ? { voucherCode: appliedVoucherCode } : {}),
    });

    const newOrder: PaymentOrder = {
      id: orderId,
      planCycle: data.planCycle,
      amountIdr: effectiveAmountIdr,
      method: "mayar",
      status: "pending",
      createdAt: now.toISOString(),
      expiresAt: expiredAtDate.toISOString(),
      qrisPayload: payloadJson,
      provider: "mayar",
      mayarInvoiceId,
      ...(mayarTransactionId ? { mayarTransactionId } : {}),
      paymentUrl,
      gatewayStatus: "unpaid",
      ...(appliedVoucherCode ? { voucherCode: appliedVoucherCode } : {}),
    };

    try {
      await persistPendingOrder(dbClient, user.id, newOrder);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan order.";
      return { ok: false as const, message: msg };
    }

    return {
      ok: true as const,
      alreadyPaid: false as const,
      reusedExisting: false as const,
      order: newOrder,
      paymentUrl,
    };
  });

const VerifyMayarOrderSchema = z.object({
  accessToken: z.string().min(10),
  orderId: z.string().max(120).optional(),
});

export const verifyMayarOrderServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof VerifyMayarOrderSchema>) => VerifyMayarOrderSchema.parse(data))
  .handler(async ({ data }) => {
    const { apiKey, baseUrl } = await getMayarConfig();
    if (!apiKey) {
      return {
        ok: false as const,
        status: "error" as const,
        message: "MAYAR_API_KEY belum dikonfigurasi di server.",
      };
    }

    const auth = await getAuthenticatedSupabase(data.accessToken);
    if (!auth) {
      return {
        ok: false as const,
        status: "error" as const,
        message: "Sesi login tidak valid. Silakan masuk akun kembali.",
      };
    }

    const { user, dbClient } = auth;

    let query = dbClient.from("payment_orders").select("*").eq("user_id", user.id);
    if (data.orderId?.trim()) {
      query = query.eq("id", data.orderId.trim());
    } else {
      query = query.order("created_at", { ascending: false }).limit(1);
    }

    const { data: orderRows, error: orderErr } = await query;
    if (orderErr) {
      return {
        ok: false as const,
        status: "error" as const,
        message: `Gagal membaca data pembayaran: ${orderErr.message}`,
      };
    }

    const rawRow = orderRows?.[0];
    if (!rawRow) {
      return {
        ok: false as const,
        status: "not_found" as const,
        message: "Order pembayaran tidak ditemukan.",
      };
    }

    const order = hydratePaymentOrderFromRow(rawRow as PaymentOrderRowInput);

    if (!order.mayarInvoiceId) {
      return {
        ok: true as const,
        status: order.status === "expired" ? ("expired" as const) : ("unpaid" as const),
        order,
        paymentUrl: order.paymentUrl,
      };
    }

    if (order.status === "paid") {
      const { data: prof } = await dbClient
        .from("profiles")
        .select("plan_tier, subscription_expires_at")
        .eq("id", user.id)
        .maybeSingle();

      // Ensure profile is synced to bestie_plus if webhook/redirect raced
      if (prof?.["plan_tier"] !== "bestie_plus") {
        const { updatedOrder, subscriptionExpiresAt } = await markOrderPaidInDatabase(
          dbClient,
          user.id,
          order,
        );
        return {
          ok: true as const,
          status: "paid" as const,
          order: updatedOrder,
          subscriptionExpiresAt,
        };
      }

      return {
        ok: true as const,
        status: "paid" as const,
        order,
        subscriptionExpiresAt:
          (prof?.["subscription_expires_at"] as string | null | undefined) ?? null,
      };
    }

    const mayarStatus = await fetchMayarInvoiceStatus(
      apiKey,
      baseUrl,
      order.mayarInvoiceId,
      order.amountIdr,
      order.expiresAt,
    );

    if (!mayarStatus.ok) {
      return {
        ok: false as const,
        status: "error" as const,
        order,
        paymentUrl: order.paymentUrl,
        message: mayarStatus.errorMessage,
      };
    }

    if (mayarStatus.status === "paid") {
      const { updatedOrder, subscriptionExpiresAt } = await markOrderPaidInDatabase(
        dbClient,
        user.id,
        order,
      );
      return {
        ok: true as const,
        status: "paid" as const,
        order: updatedOrder,
        subscriptionExpiresAt,
      };
    }

    if (mayarStatus.status === "expired") {
      const expiredOrder = await markOrderExpiredInDatabase(dbClient, user.id, order);
      return {
        ok: true as const,
        status: "expired" as const,
        order: expiredOrder,
        paymentUrl: order.paymentUrl,
      };
    }

    const effectivePaymentUrl =
      (mayarStatus.paymentUrl && isAllowedMayarCheckoutUrl(mayarStatus.paymentUrl)
        ? mayarStatus.paymentUrl
        : order.paymentUrl) ?? undefined;

    return {
      ok: true as const,
      status: "unpaid" as const,
      order: {
        ...order,
        status: "pending" as const,
        gatewayStatus: "unpaid",
        ...(effectivePaymentUrl ? { paymentUrl: effectivePaymentUrl } : {}),
      },
      paymentUrl: effectivePaymentUrl,
    };
  });

export interface MayarWebhookResult {
  ok: boolean;
  statusCode: number;
  message: string;
}

export async function processMayarWebhookRequest(
  payload: Record<string, unknown>,
  providedToken?: string | null,
): Promise<MayarWebhookResult> {
  const { apiKey, baseUrl, webhookSecret } = await getMayarConfig();
  if (!webhookSecret) {
    return {
      ok: false,
      statusCode: 500,
      message: "MAYAR_WEBHOOK_SECRET is not configured on server.",
    };
  }
  if (!providedToken || !constantTimeEqual(providedToken.trim(), webhookSecret)) {
    return { ok: false, statusCode: 401, message: "Unauthorized webhook token." };
  }

  const eventName =
    (typeof payload["event"] === "string" && payload["event"]) ||
    (typeof payload["event.received"] === "string" && payload["event.received"]) ||
    "";

  const dataObj =
    payload["data"] && typeof payload["data"] === "object"
      ? (payload["data"] as Record<string, unknown>)
      : null;

  if (!dataObj) {
    return { ok: true, statusCode: 200, message: "Ignored non-data webhook payload." };
  }

  if (eventName && eventName !== "payment.received" && eventName !== "payment.paid") {
    return { ok: true, statusCode: 200, message: `Event ${eventName} acknowledged.` };
  }

  if (!apiKey) {
    return { ok: false, statusCode: 500, message: "MAYAR_API_KEY missing on server." };
  }

  const adminClient = await getServiceSupabaseClient();
  if (!adminClient) {
    return {
      ok: false,
      statusCode: 500,
      message: "SUPABASE_SERVICE_ROLE_KEY required for server-to-server webhook processing.",
    };
  }

  const extraData =
    dataObj["extraData"] && typeof dataObj["extraData"] === "object"
      ? (dataObj["extraData"] as Record<string, unknown>)
      : null;

  const candidateOrderId =
    typeof extraData?.["orderId"] === "string" ? extraData["orderId"].trim() : null;
  const candidateInvoiceIds = [
    dataObj["paymentLinkId"],
    dataObj["invoiceId"],
    dataObj["id"],
    dataObj["transactionId"],
  ]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());

  let matchedRow: Record<string, unknown> | null = null;

  if (candidateOrderId) {
    const { data } = await adminClient
      .from("payment_orders")
      .select("*")
      .eq("id", candidateOrderId)
      .maybeSingle();
    if (data) matchedRow = data as Record<string, unknown>;
  }

  if (!matchedRow && candidateInvoiceIds.length > 0) {
    for (const invId of candidateInvoiceIds) {
      if (!/^[a-zA-Z0-9_-]{4,100}$/.test(invId)) continue;

      const { data: byCol } = await adminClient
        .from("payment_orders")
        .select("*")
        .or(`mayar_invoice_id.eq.${invId},mayar_transaction_id.eq.${invId}`)
        .maybeSingle();
      if (byCol) {
        matchedRow = byCol as Record<string, unknown>;
        break;
      }

      const { data: byPayload } = await adminClient
        .from("payment_orders")
        .select("*")
        .ilike("qris_payload", `%${invId}%`)
        .limit(1);
      if (byPayload?.[0]) {
        matchedRow = byPayload[0] as Record<string, unknown>;
        break;
      }
    }
  }

  if (!matchedRow) {
    return { ok: true, statusCode: 200, message: "No matching order found for webhook." };
  }

  const order = hydratePaymentOrderFromRow(matchedRow as unknown as PaymentOrderRowInput);
  const userId = String(matchedRow["user_id"]);

  if (order.status === "paid") {
    return { ok: true, statusCode: 200, message: "Order already marked paid." };
  }

  const verifyId = order.mayarInvoiceId || candidateInvoiceIds[0];
  if (!verifyId) {
    return { ok: false, statusCode: 400, message: "Missing Mayar invoice ID for verification." };
  }

  // Always verify directly against Mayar REST API (never trust webhook body blindly)
  const check = await fetchMayarInvoiceStatus(
    apiKey,
    baseUrl,
    verifyId,
    order.amountIdr,
    order.expiresAt,
  );

  if (!check.ok) {
    return { ok: false, statusCode: 502, message: check.errorMessage };
  }

  if (check.status !== "paid") {
    return { ok: true, statusCode: 200, message: `Order verified as ${check.status}.` };
  }

  await markOrderPaidInDatabase(adminClient, userId, order);
  return { ok: true, statusCode: 200, message: "Payment verified and Bestie+ activated." };
}

const SyncPendingMayarOrdersAdminSchema = z.object({
  accessToken: z.string().min(10),
});

export const syncPendingMayarOrdersAdminServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof SyncPendingMayarOrdersAdminSchema>) =>
    SyncPendingMayarOrdersAdminSchema.parse(data),
  )
  .handler(async ({ data }) => {
    const { apiKey, baseUrl } = await getMayarConfig();
    if (!apiKey) {
      return {
        ok: false as const,
        message: "MAYAR_API_KEY belum dikonfigurasi di server.",
        checked: 0,
        updatedPaid: 0,
        updatedExpired: 0,
        stillPending: 0,
        errors: [] as string[],
      };
    }

    const auth = await getAuthenticatedSupabase(data.accessToken);
    if (!auth) {
      return {
        ok: false as const,
        message: "Sesi login admin tidak valid.",
        checked: 0,
        updatedPaid: 0,
        updatedExpired: 0,
        stillPending: 0,
        errors: [] as string[],
      };
    }

    const { user, dbClient } = auth;
    const { data: callerProfile } = await dbClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const isAdmin =
      callerProfile?.["role"] === "admin" || isAuthorizedAdminEmail(user.email ?? undefined);

    if (!isAdmin) {
      return {
        ok: false as const,
        message: "Akses ditolak. Hanya admin yang dapat menyinkronkan transaksi.",
        checked: 0,
        updatedPaid: 0,
        updatedExpired: 0,
        stillPending: 0,
        errors: [] as string[],
      };
    }

    const { data: pendingRows, error: fetchErr } = await dbClient
      .from("payment_orders")
      .select("*")
      .in("status", ["pending", "unpaid"])
      .order("created_at", { ascending: false })
      .limit(50);

    if (fetchErr) {
      return {
        ok: false as const,
        message: `Gagal mengambil daftar order pending: ${fetchErr.message}`,
        checked: 0,
        updatedPaid: 0,
        updatedExpired: 0,
        stillPending: 0,
        errors: [] as string[],
      };
    }

    const rows = (pendingRows ?? []) as Array<Record<string, unknown>>;
    let checked = 0;
    let updatedPaid = 0;
    let updatedExpired = 0;
    let stillPending = 0;
    const errors: string[] = [];

    for (const rawRow of rows) {
      const order = hydratePaymentOrderFromRow(rawRow as unknown as PaymentOrderRowInput);
      const targetUserId = String(rawRow["user_id"] ?? "");
      if (!targetUserId || !order.mayarInvoiceId) {
        stillPending += 1;
        continue;
      }

      checked += 1;
      try {
        const mayarStatus = await fetchMayarInvoiceStatus(
          apiKey,
          baseUrl,
          order.mayarInvoiceId,
          order.amountIdr,
          order.expiresAt,
        );

        if (!mayarStatus.ok) {
          stillPending += 1;
          errors.push(`#${order.id}: ${mayarStatus.errorMessage}`);
          continue;
        }

        if (mayarStatus.status === "paid") {
          await markOrderPaidInDatabase(dbClient, targetUserId, order);
          updatedPaid += 1;
        } else if (mayarStatus.status === "expired") {
          await markOrderExpiredInDatabase(dbClient, targetUserId, order);
          updatedExpired += 1;
        } else {
          stillPending += 1;
        }
      } catch (err: unknown) {
        stillPending += 1;
        errors.push(`#${order.id}: ${err instanceof Error ? err.message : "Error sync Mayar"}`);
      }
    }

    return {
      ok: true as const,
      message: `Sinkronisasi selesai: ${updatedPaid} lunas, ${updatedExpired} expired, ${stillPending} masih menunggu.`,
      checked,
      updatedPaid,
      updatedExpired,
      stillPending,
      errors,
    };
  });

const SyncExpiredSubscriptionSchema = z.object({
  accessToken: z.string().min(10),
});

export const syncExpiredSubscriptionServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof SyncExpiredSubscriptionSchema>) =>
    SyncExpiredSubscriptionSchema.parse(data),
  )
  .handler(async ({ data }) => {
    const auth = await getAuthenticatedSupabase(data.accessToken);
    if (!auth) {
      return { ok: false as const, downgraded: false };
    }

    const { user, dbClient } = auth;
    const { data: profile } = await dbClient
      .from("profiles")
      .select("plan_tier, subscription_expires_at")
      .eq("id", user.id)
      .maybeSingle();

    const expiresAt = profile?.["subscription_expires_at"] as string | null | undefined;
    const expMs = expiresAt ? new Date(expiresAt).getTime() : NaN;
    if (
      profile?.["plan_tier"] === "bestie_plus" &&
      Number.isFinite(expMs) &&
      expMs <= Date.now()
    ) {
      const nowIso = new Date().toISOString();
      await dbClient
        .from("profiles")
        .update({
          plan_tier: "starter",
          billing_cycle: null,
          subscription_expires_at: null,
          updated_at: nowIso,
        })
        .eq("id", user.id);

      try {
        await dbClient
          .from("bestie_subscriptions")
          .update({ status: "expired" })
          .eq("user_id", user.id)
          .eq("status", "active");
      } catch {
        // Non-fatal if bestie_subscriptions table isn't provisioned yet
      }

      return { ok: true as const, downgraded: true, planTier: "starter" as const };
    }

    return {
      ok: true as const,
      downgraded: false,
      planTier:
        profile?.["plan_tier"] === "bestie_plus"
          ? ("bestie_plus" as const)
          : ("starter" as const),
    };
  });
