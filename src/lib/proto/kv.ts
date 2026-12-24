/**
 * Minimal Upstash Redis REST wrapper. We hit the REST API directly instead
 * of pulling in `@vercel/kv` / `@upstash/redis` — we only need HINCRBY and
 * HGETALL, and avoiding the dep keeps the bundle small.
 *
 * Env vars (Vercel injects these when you connect a KV/Upstash integration):
 *   - KV_REST_API_URL
 *   - KV_REST_API_TOKEN
 *
 * If they're missing in production, every call no-ops gracefully and
 * `hgetall` returns an empty object — the stats component then shows a
 * placeholder instead of throwing.
 *
 * If they're missing in development, counters live in memory for the life
 * of the dev server, so the prototype → dashboard loop can be exercised
 * on localhost without credentials.
 */

function kvConfig() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

export function isKvConfigured() {
  return kvConfig() !== null;
}

/** True when counters are readable: real KV, or the dev memory store. */
export function isKvAvailable() {
  return isKvConfigured() || memoryStore() !== null;
}

type MemoryStore = Map<string, Map<string, number>>;

function memoryStore(): MemoryStore | null {
  if (kvConfig() || process.env.NODE_ENV !== "development") return null;
  const g = globalThis as typeof globalThis & { __protoKvMemory?: MemoryStore };
  g.__protoKvMemory ??= new Map();
  return g.__protoKvMemory;
}

/**
 * One Upstash REST command. Quiet by default: a failure is logged and
 * becomes null. With `strict`, a failure throws, for callers that must
 * not mistake an outage for zero.
 */
async function call<T>(path: string[], strict = false): Promise<T | null> {
  const cfg = kvConfig();
  if (!cfg) return null;
  const res = await fetch(
    `${cfg.url}/${path.map(encodeURIComponent).join("/")}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    console.warn("[kv] request failed", res.status, path[0]);
    if (strict) throw new Error(`KV ${path[0]} failed with ${res.status}`);
    return null;
  }
  const json = (await res.json()) as { result: T };
  return json.result;
}

/** Atomically increment a hash field by 1. Returns the new value, or null. */
export async function hincrby(key: string, field: string, by = 1) {
  const mem = memoryStore();
  if (mem) {
    const hash = mem.get(key) ?? new Map<string, number>();
    const next = (hash.get(field) ?? 0) + by;
    hash.set(field, next);
    mem.set(key, hash);
    return next;
  }
  return call<number>(["hincrby", key, field, String(by)]);
}

/** Set a hash field to a number. Returns false when nothing was written. */
export async function hset(key: string, field: string, value: number) {
  const mem = memoryStore();
  if (mem) {
    const hash = mem.get(key) ?? new Map<string, number>();
    hash.set(field, value);
    mem.set(key, hash);
    return true;
  }
  return (await call<number>(["hset", key, field, String(value)])) !== null;
}

/** Like `hset`, but the first write wins. Also true when a value was there. */
export async function hsetnx(key: string, field: string, value: number) {
  const mem = memoryStore();
  if (mem) return mem.get(key)?.has(field) ? true : hset(key, field, value);
  return (await call<number>(["hsetnx", key, field, String(value)])) !== null;
}

/** Removes a hash field. Returns false when the store did not answer. */
export async function hdel(key: string, field: string) {
  const mem = memoryStore();
  if (mem) {
    mem.get(key)?.delete(field);
    return true;
  }
  return (await call<number>(["hdel", key, field])) !== null;
}

/**
 * Read the full hash. Returns {} when KV is not configured. A failed
 * request also returns {} unless `strict` is set, in which case it throws.
 */
export async function hgetall(
  key: string,
  { strict = false }: { strict?: boolean } = {},
): Promise<Record<string, string>> {
  const mem = memoryStore();
  if (mem) {
    const out: Record<string, string> = {};
    for (const [k, v] of mem.get(key) ?? []) out[k] = String(v);
    return out;
  }

  const result = await call<unknown>(["hgetall", key], strict);
  if (!result) return {};
  // Upstash REST returns either an object or a flat [k, v, k, v] array
  // depending on version. Normalize both shapes.
  if (Array.isArray(result)) {
    const out: Record<string, string> = {};
    for (let i = 0; i < result.length; i += 2) {
      const k = result[i];
      const v = result[i + 1];
      if (typeof k === "string") out[k] = String(v ?? "");
    }
    return out;
  }
  if (result && typeof result === "object") {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(result as Record<string, unknown>)) {
      out[k] = String(v ?? "");
    }
    return out;
  }
  return {};
}
