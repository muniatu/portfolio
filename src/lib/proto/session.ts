/**
 * Sessions let a prototype visit be counted apart from the portfolio's
 * own statistics. The talk uses `gif` live and `ensayo` for rehearsal.
 * No session means the original behavior: the shared hash and the
 * original dedupe prefix.
 *
 * This file has no value imports on purpose, so the Node test runner can
 * load it directly.
 */
export const PROTO_SESSIONS = ["gif", "ensayo"] as const;

export type ProtoSession = (typeof PROTO_SESSIONS)[number];

const BASE_HASH = "nespresso:events";
const BASE_DEDUPE_PREFIX = "nespresso-evt:";
const STORAGE_KEY = "nespresso-session";

/** Exact match against the allowlist; anything else is no session. */
export function parseSession(value: unknown): ProtoSession | null {
  return typeof value === "string" &&
    (PROTO_SESSIONS as readonly string[]).includes(value)
    ? (value as ProtoSession)
    : null;
}

/** Redis hash holding the counters for a session (or the portfolio's). */
export function eventsHashFor(session: ProtoSession | null): string {
  return session ? `${BASE_HASH}:${session}` : BASE_HASH;
}

/** localStorage prefix for the once-per-browser dedupe flags. */
export function dedupePrefixFor(session: ProtoSession | null): string {
  return session ? `${BASE_DEDUPE_PREFIX}${session}:` : BASE_DEDUPE_PREFIX;
}

/**
 * Browser only. `?s=<session>` in the URL wins and is remembered for the
 * tab, so the session survives navigation inside the prototype. Without
 * it, the remembered value is used.
 */
export function readActiveSession(): ProtoSession | null {
  if (typeof window === "undefined") return null;

  let fromUrl: ProtoSession | null = null;
  try {
    fromUrl = parseSession(new URLSearchParams(window.location.search).get("s"));
  } catch {
    /* malformed URL: fall through to storage */
  }

  try {
    if (fromUrl) {
      window.sessionStorage.setItem(STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    return parseSession(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    /* storage disabled: the URL value still counts for this page */
    return fromUrl;
  }
}
