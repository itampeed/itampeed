import { CHAT_LIMITS } from "./config";

type Bucket = {
  windowStart: number;
  windowCount: number;
  dayStart: number;
  dayCount: number;
};

/**
 * Per-IP counter. Kept in memory, so on a multi-instance host (Vercel) each
 * instance counts on its own. Good enough for a portfolio; swap in Upstash Redis
 * if you need exact global limits.
 */
const buckets = new Map<string, Bucket>();

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(key: string): { ok: boolean } {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket) {
    bucket = { windowStart: now, windowCount: 0, dayStart: now, dayCount: 0 };
    buckets.set(key, bucket);
  }

  if (now - bucket.windowStart >= CHAT_LIMITS.windowMs) {
    bucket.windowStart = now;
    bucket.windowCount = 0;
  }
  if (now - bucket.dayStart >= CHAT_LIMITS.dayMs) {
    bucket.dayStart = now;
    bucket.dayCount = 0;
  }

  if (bucket.windowCount >= CHAT_LIMITS.perWindow || bucket.dayCount >= CHAT_LIMITS.perDay) {
    return { ok: false };
  }

  bucket.windowCount += 1;
  bucket.dayCount += 1;

  // Drop stale entries so the map cannot grow without limit.
  if (buckets.size > 5000) {
    for (const [id, value] of buckets) {
      if (now - value.dayStart > CHAT_LIMITS.dayMs) buckets.delete(id);
    }
  }

  return { ok: true };
}
