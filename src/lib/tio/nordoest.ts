/**
 * El Tió s'ha perdut: eight crossroads in the fog. Each phone knows a few
 * directions that are wrong; only by putting them all together is one left.
 * Everyone picks for themselves, so it is up to them whom to believe.
 *
 * Like the menu game, the clock runs by itself from the stored times.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

export const NORDOEST_WORD = "NORDOEST";

/** Clockwise from north. The last one is the hidden word, so it is never spelled out. */
export const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const HOME = 7;

export const STEPS = NORDOEST_WORD.length;
/** Which letter each crossroads uncovers; the first ones come last. */
export const LETTER_ORDER = [4, 5, 7, 6, 2, 1, 3, 0];

export const READY_MS = 4_000;
export const REVEAL_MS = 4_500;
/** 60 seconds at the first crossroads, 39 at the last: time to talk. */
export const stepMs = (step: number) => 60_000 - step * 3_000;

const PLAYERS = [1, 2, 3, 4];

/** Extra for each person when everybody finds the way. */
export const TOGETHER_POINTS = 5;

/** From 25 points for an instant right answer down to 10. */
export const pointsFor = (step: number, took: number) =>
  10 + Math.round(15 * Math.max(0, 1 - took / stepMs(step)));

/** A small seeded generator, so every screen deals the same game. */
function seeded(seed: number) {
  let a = (seed + 1) * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The way home. Never the same direction twice running, and never straight back. */
export function pathFor(round: number): number[] {
  const random = seeded(round * 101);
  const path = [HOME];
  while (path.length < STEPS) {
    const after = path[0];
    const direction = Math.floor(random() * 8);
    if (direction !== after && direction !== (after + 4) % 8) path.unshift(direction);
  }
  return path;
}

/** The wrong directions each of these players knows about, dealt like cards. */
export function cluesFor(round: number, step: number, dealt: number[]): Record<number, number[]> {
  const random = seeded(round * 101 + step + 1);
  const wrong = DIRECTIONS.map((_, i) => i).filter((i) => i !== pathFor(round)[step]);
  for (let i = wrong.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
  }
  const clues: Record<number, number[]> = Object.fromEntries(dealt.map((p) => [p, []]));
  // Whoever gets fewer changes at every crossroads.
  wrong.forEach((direction, i) => clues[dealt[(i + step) % dealt.length]].push(direction));
  return clues;
}

export type NordoestState = {
  round: number;
  phase: "lobby" | "ready" | "choose" | "reveal" | "done";
  step: number;
  left: number;
  limit: number;
  joined: boolean[];
  /** Who holds clues: everyone who was in at the start. */
  dealt: number[];
  /** What each player picked at this crossroads, if anything. */
  picks: (number | null)[];
  points: number[];
};

export const nordoestField = (round: number, name: string) => `n${round}:${name}`;
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

/** A pick and its moment in one number, so the first one always wins. */
export const packPick = (now: number, direction: number) => now * 10 + direction;

/** A game that was cut short is over, with the points made so far. */
function readRound(raw: Record<string, string>, round: number, now: number): NordoestState {
  const state = walk(raw, round, now);
  if (!num(raw, nordoestField(round, "end"))) return state;
  return { ...state, phase: "done", step: STEPS - 1, left: 0, limit: 0 };
}

function walk(raw: Record<string, string>, round: number, now: number): NordoestState {
  const get = (name: string) => num(raw, nordoestField(round, name));
  const start = get("start");
  const joinedAt = PLAYERS.map((p) => get(`join${p}`));
  const inAtStart = PLAYERS.filter((_, i) => joinedAt[i] > 0 && joinedAt[i] <= start);
  const points = PLAYERS.map(() => 0);
  const base = {
    round,
    joined: joinedAt.map((at) => at > 0),
    dealt: inAtStart.length ? inAtStart : PLAYERS,
    points,
  };
  const none = PLAYERS.map(() => null);

  if (!start) return { ...base, phase: "lobby", step: 0, left: 0, limit: 0, picks: none };
  let opens = start + READY_MS;
  if (now < opens) {
    return { ...base, phase: "ready", step: 0, left: opens - now, limit: READY_MS, picks: none };
  }

  const path = pathFor(round);
  for (let step = 0; ; step++) {
    const limit = stepMs(step);
    const votes = PLAYERS.map((p) => {
      const packed = get(`s${step}p${p}`);
      const at = Math.floor(packed / 10);
      return packed && at >= opens && at <= opens + limit ? { at, direction: packed % 10 } : null;
    });
    votes.forEach((vote, i) => {
      if (vote?.direction === path[step]) points[i] += pointsFor(step, vote.at - opens);
    });
    const together =
      inAtStart.length > 1 && inAtStart.every((p) => votes[p - 1]?.direction === path[step]);
    if (together) inAtStart.forEach((p) => { points[p - 1] += TOGETHER_POINTS; });
    const picks = votes.map((vote) => vote?.direction ?? null);
    const waited = inAtStart.map((p) => votes[p - 1]);
    const everyone = waited.length > 0 && waited.every(Boolean);
    const skipped = get(`skip${step}`);
    const closes = Math.min(
      everyone ? Math.max(...waited.map((vote) => vote?.at ?? 0)) : opens + limit,
      skipped >= opens ? skipped : Infinity,
    );

    if (now < closes) return { ...base, phase: "choose", step, left: closes - now, limit, picks };
    opens = closes + REVEAL_MS;
    if (now < opens) {
      return { ...base, phase: "reveal", step, left: opens - now, limit: REVEAL_MS, picks };
    }
    if (step === STEPS - 1) return { ...base, phase: "done", step, left: 0, limit: 0, picks };
  }
}

export const readNordoest = (raw: Record<string, string>, now: number) =>
  readRound(raw, num(raw, "n:round"), now);

/** The last finished game, for the overall scores. */
export function nordoestResult(raw: Record<string, string>, now: number): MinigameResult[] {
  for (let round = num(raw, "n:round"); round >= num(raw, "n:from"); round--) {
    const { phase, points, joined } = readRound(raw, round, now);
    if (phase !== "done") continue;
    return [
      {
        name: NORDOEST_WORD,
        scores: points.map((total, i) => ({ points: total, bad: 0, played: joined[i] || total > 0 })),
      },
    ];
  }
  return [];
}

export type NordoestAction =
  | { type: "start"; round: number }
  | { type: "reset"; round: number }
  | { type: "skip"; round: number; step: number }
  | { type: "join"; round: number; player: number }
  | { type: "pick"; round: number; player: number; step: number; direction: number };

export function parseNordoest(body: unknown): NordoestAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, step, direction } = body as Record<string, unknown>;
  const int = (v: unknown, min: number, max: number): v is number =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

  if (!int(round, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (type === "start" || type === "reset") return { type, round };
  if (type === "skip") return int(step, 0, STEPS - 1) ? { type, round, step } : null;
  if (!int(player, 1, PLAYERS.length)) return null;
  if (type === "join") return { type, round, player };
  if (type === "pick" && int(step, 0, STEPS - 1) && int(direction, 0, 7)) {
    return { type, round, player, step, direction };
  }
  return null;
}
