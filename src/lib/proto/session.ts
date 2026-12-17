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

/**
 * The counting round. Every talk session's keys (events, survey votes and
 * the once-per-browser flags) carry it, so bumping it starts every counter
 * at zero and lets phones that already took part count again. The old
 * keys stay in Redis, unread. Rounds 2 and 3 cleared the test runs before
 * the Get Inspired Fest talk (December 2026).
 */
export const SESSION_ROUND = "r3";

/** A session plus the round, as it appears in storage keys: `gif:r3`. */
export function sessionKey(session: ProtoSession): string {
  return `${session}:${SESSION_ROUND}`;
}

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
  return session ? `${BASE_HASH}:${sessionKey(session)}` : BASE_HASH;
}

/** localStorage prefix for the once-per-browser dedupe flags. */
export function dedupePrefixFor(session: ProtoSession | null): string {
  return session ? `${BASE_DEDUPE_PREFIX}${sessionKey(session)}:` : BASE_DEDUPE_PREFIX;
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

/** Redis hash holding a session's votes, one field per level. */
export function surveyHashFor(session: ProtoSession): string {
  return `talk:survey:${sessionKey(session)}`;
}

/** localStorage key that remembers this phone's vote in a session. */
export function surveyVotedKeyFor(session: ProtoSession): string {
  return `talk-survey-voted:${sessionKey(session)}`;
}
