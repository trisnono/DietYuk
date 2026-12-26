interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 2000;

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (typeof oldestKey === "string") {
      buckets.delete(oldestKey);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  pruneExpiredBuckets(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function getClientRateLimitKey(scope: string): Promise<string> {
  try {
    const serverMod = await import("@tanstack/react-start/server");
    const ip =
      serverMod.getRequestIP?.({ xForwardedFor: true }) ||
      serverMod.getRequestHeader?.("cf-connecting-ip") ||
      serverMod.getRequestHeader?.("x-forwarded-for")?.split(",")[0]?.trim() ||
      "anonymous";
    return `${scope}:${ip}`;
  } catch {
    return `${scope}:anonymous`;
  }
}
