/**
 * El Tió s'ha perdut: a race to the house. Everyone has their own Tió on
 * their phone. He keeps wandering off the path, and a tap on the head sends
 * him back. The first one home gets the most points.
 *
 * Each phone runs its own Tió and only tells the server how far he got.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

export const NORDOEST_WORD = "NORDOEST";

export const READY_MS = 4_000;
/** Whoever is not home by then stays in the woods. */
export const RACE_MS = 110_000;
/** In the order they get home. */
export const HOME_POINTS = [200, 150, 120, 100];
/** For almost getting there, always less than being the last one home. */
export const LOST_POINTS = 80;

const PLAYERS = [1, 2, 3, 4];

/* ---------- The Tió on one phone ---------- */

/** From the start to the house, never leaving the middle of the path. */
const RUN_MS = 40_000;
const STUN_MS = 900;
const BACK_MS = 200;
/** How far out he can wander; 1 is the edge of the path. */
const FAR = 1.6;
/** How much further a tap from behind sends him. */
const PUSH = 0.45;
/** Off the path he wanders back towards the start, at this share of his pace. */
const LOSING = 0.5;

export type Runner = {
  /** From 0 to 100, which is home. */
  progress: number;
  /** Across the path: 0 in the middle, 1 and -1 at its edges. */
  x: number;
  /** Which way he is wandering off, or 0. */
  veer: -1 | 0 | 1;
  /** How wild this escape is: some are a stroll, some a dash. */
  dash: number;
  /** How far out he changes his mind and bolts the other way, or 0. */
  feint: number;
  /** Time until he wanders off again. */
  calm: number;
  /** Time left standing still, after a tap he did not deserve. */
  stun: number;
  /** Time on his feet, for his hopping and wriggling. */
  age: number;
};

export const newRunner = (progress = 0): Runner => ({
  progress, x: 0, veer: 0, dash: 1, feint: 0, calm: 700, stun: 0, age: 0,
});
export const isOff = ({ x }: Runner) => Math.abs(x) > 1;

/** Moves him `ms` on: forward on the path, and slowly backwards outside it. */
export function run(tio: Runner, ms: number, random: () => number = Math.random): Runner {
  if (tio.progress >= 100) return tio;
  if (tio.stun > 0) return { ...tio, stun: Math.max(0, tio.stun - ms) };

  const next = { ...tio, age: tio.age + ms };
  if (next.veer) {
    // Time to learn at the start, and frantic near home.
    const toEdge = (1_000 - 6.2 * next.progress) / next.dash;
    next.x = Math.max(-FAR, Math.min(FAR, next.x + (next.veer * ms) / toEdge));
    if (next.feint && next.x * next.veer >= next.feint) {
      next.veer = next.veer === 1 ? -1 : 1;
      next.feint = 0;
    }
  } else {
    next.x = Math.sign(next.x) * Math.max(0, Math.abs(next.x) - ms / BACK_MS);
    next.calm -= ms;
    if (next.calm <= 0) {
      next.veer = random() < 0.5 ? -1 : 1;
      next.dash = 0.8 + random() * 0.9;
      // Hardly ever at the start, and every other time near home.
      next.feint = random() < 0.05 + next.progress / 200 ? 0.25 + random() * 0.5 : 0;
    }
  }
  // The straighter he walks, the faster.
  if (isOff(next)) {
    next.progress = Math.max(0, next.progress - (100 * ms * LOSING) / RUN_MS);
  } else {
    next.progress = Math.min(100, next.progress + (100 * ms * (1 - 0.5 * Math.abs(next.x))) / RUN_MS);
  }
  return next;
}

/**
 * A tap on his left (-1) or right (1). He looks where he is going, so on the
 * head means back to the path, and from behind means even further out. If he
 * was walking well, it is a fright.
 */
export function hit(tio: Runner, side: -1 | 1, random: () => number = Math.random): {
  tio: Runner;
  how: "back" | "wrong" | "fright" | "none";
} {
  if (tio.stun > 0 || tio.progress >= 100) return { tio, how: "none" };
  if (tio.veer && side !== tio.veer) {
    const x = Math.max(-FAR, Math.min(FAR, tio.x + tio.veer * PUSH));
    return { tio: { ...tio, x }, how: "wrong" };
  }
  if (tio.veer) return { tio: { ...tio, veer: 0, feint: 0, calm: 440 + random() * (460 - 3 * tio.progress) }, how: "back" };
  // Still on his way back: a second tap in a hurry does no harm.
  if (Math.abs(tio.x) > 0.02) return { tio, how: "none" };
  return { tio: { ...tio, stun: STUN_MS }, how: "fright" };
}

/* ---------- The race everyone shares ---------- */

export type NordoestState = {
  round: number;
  phase: "lobby" | "ready" | "race" | "done";
  left: number;
  limit: number;
  joined: boolean[];
  /** How far each Tió is, from 0 to 100. */
  progress: number[];
  /** Who got home first, from 1; null while still out there. */
  places: (number | null)[];
  points: number[];
};

export const nordoestField = (round: number, name: string) => `n${round}:${name}`;
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

function readRound(raw: Record<string, string>, round: number, now: number): NordoestState {
  const get = (name: string) => num(raw, nordoestField(round, name));
  const start = get("start");
  const joinedAt = PLAYERS.map((p) => get(`join${p}`));
  const home = PLAYERS.map((p) => get(`home${p}`));
  const progress = home.map((at, i) => (at ? 100 : Math.min(99, get(`run${i + 1}`))));
  const places = home.map((at) => (at ? home.filter((other) => other && other < at).length + 1 : null));
  const base = {
    round,
    left: 0,
    limit: 0,
    joined: joinedAt.map((at) => at > 0),
    progress,
    places,
    points: places.map((place, i) =>
      place ? HOME_POINTS[place - 1] : Math.floor((progress[i] / 100) * LOST_POINTS),
    ),
  };

  if (get("end")) return { ...base, phase: "done" };
  if (!start) return { ...base, phase: "lobby" };
  const opens = start + READY_MS;
  if (now < opens) return { ...base, phase: "ready", left: opens - now, limit: READY_MS };
  // Whoever scans late may run too, but nobody has to wait for them.
  const waited = PLAYERS.filter((_, i) => joinedAt[i] > 0 && joinedAt[i] <= start);
  const everyone = waited.length > 0 && waited.every((p) => home[p - 1]);
  const closes = opens + RACE_MS;
  if (everyone || now >= closes) return { ...base, phase: "done" };
  return { ...base, phase: "race", left: closes - now, limit: RACE_MS };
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
  | { type: "join"; round: number; player: number }
  | { type: "run"; round: number; player: number; progress: number };

export function parseNordoest(body: unknown): NordoestAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, progress } = body as Record<string, unknown>;
  const int = (v: unknown, min: number, max: number): v is number =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

  if (!int(round, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (type === "start" || type === "reset") return { type, round };
  if (!int(player, 1, PLAYERS.length)) return null;
  if (type === "join") return { type, round, player };
  if (type === "run" && int(progress, 0, 100)) return { type, round, player, progress };
  return null;
}
