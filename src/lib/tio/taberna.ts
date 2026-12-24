/**
 * La taberna: seven dishes to discover, one by one, and then the word their
 * first letters hide. Rules and state only.
 *
 * The clock runs by itself: the server stores when the game started and when
 * each person solved each word, and everything else is worked out from that.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

export const HIDDEN = "TABERNA";

/** The menu, top to bottom. Decoys are extra letters on the phone. */
export const MENU = [
  { word: "TORRONS", clue: "Durs o tous, el Tió en caga cada any", decoys: "AL" },
  { word: "ARENGADES", clue: "El Tió no en vol cagar: són massa salades", decoys: "IT" },
  { word: "BUNYOLS", clue: "Boletes fregides i ben ensucrades", decoys: "AE" },
  { word: "ESCUDELLA", clue: "Sopa de Nadal amb galets i pilota", decoys: "RO" },
  { word: "RAÏM", clue: "En mengem dotze grans per Cap d'Any", decoys: "ESN" },
  { word: "NEULES", clue: "Canonets cruixents que suquem al cava", decoys: "RAT" },
  { word: "AVELLANES", clue: "Fruita seca rodona que surt a la cançó del Tió", decoys: "MT" },
];

/** The order they are played in, so the hidden word does not spell itself. */
export const ORDER = [3, 6, 0, 5, 2, 4, 1];

export const READY_MS = 4_000;
export const WORD_MS = 40_000;
export const REVEAL_MS = 5_000;
export const HUNT_MS = 100_000;
/** Without an answer after this long, the TV adds a written hint. */
export const HINT_MS = 30_000;

const PLAYER_COUNT = 4;
const HUNT_STEP = ORDER.length;

/** Fast answers earn more: 30 down to 10 for a dish, 60 down to 20 for the hidden word. */
export function pointsFor(step: number, took: number): number {
  const [limit, base] = step === HUNT_STEP ? [HUNT_MS, 20] : [WORD_MS, 10];
  return base + Math.round(base * 2 * Math.max(0, 1 - took / limit));
}

/** Accents and case do not matter when answering. */
export const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s/g, "").toUpperCase();

export const answerFor = (step: number) =>
  step === HUNT_STEP ? HIDDEN : MENU[ORDER[step]].word;

export type TabernaState = {
  round: number;
  phase: "lobby" | "ready" | "word" | "reveal" | "hunt" | "done";
  /** Which dish is being played, counting in ORDER; ORDER.length is the hunt. */
  step: number;
  /** Milliseconds left in this phase, and how long it lasts in all. */
  left: number;
  limit: number;
  joined: boolean[];
  solved: boolean[];
  points: number[];
};

export const tabernaField = (round: number, name: string) => `t${round}:${name}`;
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

/** A game that was cut short is over, with the points made so far. */
function readRound(raw: Record<string, string>, round: number, now: number): TabernaState {
  const state = walk(raw, round, now);
  if (!num(raw, tabernaField(round, "end"))) return state;
  return { ...state, phase: "done", step: HUNT_STEP, left: 0, limit: 0 };
}

function walk(raw: Record<string, string>, round: number, now: number): TabernaState {
  const players = Array.from({ length: PLAYER_COUNT }, (_, i) => i + 1);
  const get = (name: string) => num(raw, tabernaField(round, name));
  const start = get("start");
  const joinedAt = players.map((p) => get(`join${p}`));
  const joined = joinedAt.map((at) => at > 0);
  const points = players.map(() => 0);
  const nobody = players.map(() => false);
  const base = { round, joined, points };

  if (!start) return { ...base, phase: "lobby", step: 0, left: 0, limit: 0, solved: nobody };

  let opens = start + READY_MS;
  if (now < opens) {
    return { ...base, phase: "ready", step: 0, left: opens - now, limit: READY_MS, solved: nobody };
  }

  // A step ends early once everyone who was in at the start has solved it.
  // People who join later can play, but nobody waits for them.
  const waited = joinedAt.map((at) => at > 0 && at <= start);

  for (let step = 0; step <= HUNT_STEP; step++) {
    const limit = step === HUNT_STEP ? HUNT_MS : WORD_MS;
    const times = players.map((p) => get(`s${step}p${p}`));
    const solved = times.map((at) => at >= opens && at <= opens + limit);
    solved.forEach((ok, i) => {
      if (ok) points[i] += pointsFor(step, times[i] - opens);
    });
    const everyone = waited.some(Boolean) && waited.every((wait, i) => !wait || solved[i]);
    const skipped = get(`skip${step}`);
    const closes = Math.min(
      everyone ? Math.max(...times.filter((_, i) => waited[i])) : opens + limit,
      skipped >= opens ? skipped : Infinity,
    );

    if (now < closes) {
      const phase = step === HUNT_STEP ? "hunt" : "word";
      return { ...base, phase, step, left: closes - now, limit, solved };
    }
    if (step === HUNT_STEP) {
      return { ...base, phase: "done", step, left: 0, limit: 0, solved };
    }
    opens = closes + REVEAL_MS;
    if (now < opens) {
      return { ...base, phase: "reveal", step, left: opens - now, limit: REVEAL_MS, solved };
    }
  }
  throw new Error("unreachable");
}

export const readTaberna = (raw: Record<string, string>, now: number) =>
  readRound(raw, num(raw, "t:round"), now);

/** The last finished game, for the overall scores. */
export function tabernaResult(raw: Record<string, string>, now: number): MinigameResult[] {
  for (let round = num(raw, "t:round"); round >= num(raw, "t:from"); round--) {
    const { phase, points, joined } = readRound(raw, round, now);
    if (phase !== "done") continue;
    return [
      {
        name: HIDDEN,
        scores: points.map((total, i) => ({ points: total, bad: 0, played: joined[i] || total > 0 })),
      },
    ];
  }
  return [];
}

export type TabernaAction =
  | { game: "taberna"; type: "start"; round: number }
  | { game: "taberna"; type: "reset"; round: number }
  | { game: "taberna"; type: "skip"; round: number; step: number }
  | { game: "taberna"; type: "join"; round: number; player: number }
  | { game: "taberna"; type: "solve"; round: number; player: number; step: number; answer: string };

export function parseTaberna(body: unknown): TabernaAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, step, answer } = body as Record<string, unknown>;
  const int = (v: unknown, min: number, max: number): v is number =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
  const game = "taberna" as const;

  if (!int(round, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (type === "start" || type === "reset") return { game, type, round };
  if (type === "skip") return int(step, 0, HUNT_STEP) ? { game, type, round, step } : null;
  if (!int(player, 1, PLAYER_COUNT)) return null;
  if (type === "join") return { game, type, round, player };
  if (type === "solve" && int(step, 0, HUNT_STEP) && typeof answer === "string" && answer.length <= 40) {
    return { game, type, round, player, step, answer };
  }
  return null;
}

/** True when this answer solves what is being played right now. */
export const isSolved = (state: TabernaState, step: number, answer: string) =>
  (state.phase === "word" || state.phase === "hunt") &&
  state.step === step &&
  normalize(answer) === normalize(answerFor(step));
