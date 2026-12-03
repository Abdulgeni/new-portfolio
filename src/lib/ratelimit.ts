import { createHash } from 'node:crypto';

export interface RateResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface Limiter {
  /** Counts one use of `key` in a fixed window and says whether it is still within `limit`. */
  consume(key: string, limit: number, windowSeconds: number): Promise<RateResult>;
}

export type Env = Record<string, string | undefined>;

/** In-memory limiter. It works per server instance, so it is a fallback, not the main defence. */
export function createMemoryLimiter(now: () => number = Date.now): Limiter {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return {
    async consume(key, limit, windowSeconds) {
      const nowMs = now();
      if (windows.size > 5000) {
        for (const [k, w] of windows) if (w.resetAt <= nowMs) windows.delete(k);
      }
      const existing = windows.get(key);
      const entry =
        existing && existing.resetAt > nowMs
          ? existing
          : { count: 0, resetAt: nowMs + windowSeconds * 1000 };
      entry.count += 1;
      windows.set(key, entry);
      return {
        allowed: entry.count <= limit,
        remaining: Math.max(0, limit - entry.count),
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000)),
      };
    },
  };
}

interface UpstashOptions {
  url: string;
  token: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
}

/** Shared limiter backed by Upstash Redis over its REST API. It throws if Upstash misbehaves. */
export function createUpstashLimiter(options: UpstashOptions): Limiter {
  const { url, token, fetchImpl = fetch, now = Date.now, timeoutMs = 3000 } = options;
  const base = url.replace(/\/+$/, '');

  return {
    async consume(key, limit, windowSeconds) {
      const nowSeconds = Math.floor(now() / 1000);
      const windowStart = Math.floor(nowSeconds / windowSeconds);
      const redisKey = `rl:${key}:${windowStart}`;

      const response = await fetchImpl(`${base}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, String(windowSeconds)],
        ]),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`Upstash responded ${response.status}`);

      const data = (await response.json()) as Array<{ result?: unknown }>;
      const count = Number(data?.[0]?.result);
      if (!Number.isFinite(count)) throw new Error('Upstash returned an unexpected response');

      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        retryAfterSeconds: Math.max(1, (windowStart + 1) * windowSeconds - nowSeconds),
      };
    },
  };
}

let sharedMemory: Limiter | null = null;

/** Uses Upstash when its keys are set, and falls back to memory if the keys or the service are missing. */
export function createLimiter(env: Env, fetchImpl?: typeof fetch): Limiter {
  sharedMemory ??= createMemoryLimiter();
  const memory = sharedMemory;
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return memory;

  const remote = createUpstashLimiter({ url, token, fetchImpl });
  return {
    async consume(key, limit, windowSeconds) {
      try {
        return await remote.consume(key, limit, windowSeconds);
      } catch {
        return memory.consume(key, limit, windowSeconds);
      }
    },
  };
}

/** The visitor's address, from the headers the hosting platform sets. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown';
}

/** Rate-limit keys use a one-way hash, so raw addresses are never stored. */
export function hashId(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 16);
}
