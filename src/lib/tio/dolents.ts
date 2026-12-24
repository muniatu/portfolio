/**
 * Regals i carbó: parcels turn up one at a time. Keep the presents, throw
 * the coal at somebody else. Every right choice fills in a bit more of the
 * rhyme, which ends in the hidden word. Rules and state only.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

export const DOLENTS_WORD = "DOLENTS";

export const POEM = [
  "Qui ha fet bondat, té regals i torrons,",
  "qui ha fet el trapella, carbó a pilons.",
  "El Tió ha repassat tots els expedients,",
  "i us porta carbó perquè heu sigut DOLENTS!",
];
export const POEM_LETTERS = [...POEM.join("")].filter((char) => /\p{L}/u.test(char)).length;

const PLAYER_COUNT = 4;

export const KEEP_POINTS = 5;
/** What the thrower wins, and what the target loses. */
export const THROW_POINTS = 2;
export const COAL_KEPT_POINTS = 5;

/** Right choices each person makes, on average, before the rhyme is complete. */
export const CHOICES_EACH = 90;

// ---- Parcels (on the phone) ----

/** `black`: a real present in black paper. `fake`: coal wrapped as a present. */
export type Look = "gift" | "black" | "coal" | "fake";
export type Parcel = { coal: boolean; look: Look; color: string };

const PAPERS = ["#d6392e", "#2f8f5b", "#3b7dd8", "#c2559d"];
/** The first parcels are what they seem. */
const HONEST_PARCELS = 6;

export function nextParcel(count: number, random: () => number = Math.random): Parcel {
  const coal = random() < 0.5;
  const tricky = count >= HONEST_PARCELS && random() < (coal ? 0.5 : 0.3);
  const color = PAPERS[Math.floor(random() * PAPERS.length)];
  return { coal, look: coal ? (tricky ? "fake" : "coal") : tricky ? "black" : "gift", color };
}

/** Milliseconds to decide: from 3.2 s down to 1.3 s over the first 50 parcels. */
export const timeFor = (count: number) => Math.round(3200 - 1900 * Math.min(1, count / 50));

// ---- Shared state ----

export type DolentsScore = {
  joined: boolean;
  /** Presents kept. */
  kept: number;
  /** Coal kept by mistake, or by being too slow. */
  coal: number;
  /** Coal thrown at each player, and presents given to each by mistake. */
  threw: number[];
  gave: number[];
};

export type DolentsState = {
  round: number;
  phase: "lobby" | "playing" | "done";
  letters: number;
  players: DolentsScore[];
  points: number[];
};

const PLAYERS = Array.from({ length: PLAYER_COUNT }, (_, i) => i + 1);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

export const dolentsField = (round: number, name: string) => `d${round}:${name}`;

export function pointsOf(players: DolentsScore[]): number[] {
  return players.map((me, i) =>
    Math.max(
      0,
      me.kept * KEEP_POINTS +
        sum(me.threw) * THROW_POINTS -
        me.coal * COAL_KEPT_POINTS -
        sum(players.map((other) => other.threw[i])) * THROW_POINTS +
        sum(players.map((other) => other.gave[i])) * KEEP_POINTS,
    ),
  );
}

function readRound(raw: Record<string, string>, round: number): DolentsState {
  const get = (name: string) => num(raw, dolentsField(round, name));
  const players = PLAYERS.map((p) => ({
    joined: get(`join${p}`) > 0,
    kept: get(`kept${p}`),
    coal: get(`coal${p}`),
    threw: PLAYERS.map((to) => get(`threw${p}-${to}`)),
    gave: PLAYERS.map((to) => get(`gave${p}-${to}`)),
  }));
  // `start` holds how many people were in when the game began.
  const people = Math.min(get("start"), PLAYER_COUNT);
  const right = sum(players.map((p) => p.kept + sum(p.threw)));
  const needed = (people || PLAYER_COUNT) * CHOICES_EACH;
  const done = get("done") > 0 || right >= needed;
  return {
    round,
    phase: done ? "done" : people > 0 ? "playing" : "lobby",
    letters: done ? POEM_LETTERS : Math.floor((right / needed) * POEM_LETTERS),
    players,
    points: pointsOf(players),
  };
}

export const readDolents = (raw: Record<string, string>) => readRound(raw, num(raw, "d:round"));

/** The last finished game, for the overall scores. */
export function dolentsResult(raw: Record<string, string>): MinigameResult[] {
  for (let round = num(raw, "d:round"); round >= num(raw, "d:from"); round--) {
    const { phase, players, points } = readRound(raw, round);
    if (phase !== "done") continue;
    return [
      {
        name: DOLENTS_WORD,
        scores: players.map((p, i) => ({
          points: points[i],
          bad: p.coal + sum(p.gave),
          played: p.joined || p.kept + p.coal + sum(p.threw) + sum(p.gave) > 0,
        })),
      },
    ];
  }
  return [];
}

/** What one phone did since its last message. */
export type Batch = { kept: number; coal: number; threw: number[]; gave: number[] };
export const emptyBatch = (): Batch => ({
  kept: 0,
  coal: 0,
  threw: PLAYERS.map(() => 0),
  gave: PLAYERS.map(() => 0),
});
export const addBatch = (a: Batch, b: Batch): Batch => ({
  kept: a.kept + b.kept,
  coal: a.coal + b.coal,
  threw: a.threw.map((n, i) => n + b.threw[i]),
  gave: a.gave.map((n, i) => n + b.gave[i]),
});
export const batchSize = (b: Batch) => b.kept + b.coal + sum(b.threw) + sum(b.gave);

/** The Redis fields a batch adds to, leaving out the zeros. */
export const batchFields = (player: number, batch: Batch): [string, number][] =>
  (
    [
      [`kept${player}`, batch.kept],
      [`coal${player}`, batch.coal],
      ...batch.threw.map((n, i) => [`threw${player}-${i + 1}`, n]),
      ...batch.gave.map((n, i) => [`gave${player}-${i + 1}`, n]),
    ] as [string, number][]
  ).filter(([, n]) => n > 0);

export type DolentsAction =
  | { type: "start" | "reset"; round: number }
  | { type: "join"; round: number; player: number }
  | { type: "play"; round: number; player: number; batch: Batch };

const MAX_BATCH = 40;

export function parseDolents(body: unknown): DolentsAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, batch } = body as Record<string, unknown>;
  const int = (v: unknown, min: number, max: number): v is number =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

  if (!int(round, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (type === "start" || type === "reset") return { type, round };
  if (!int(player, 1, PLAYER_COUNT)) return null;
  if (type === "join") return { type, round, player };
  if (type !== "play" || !batch || typeof batch !== "object") return null;

  const { kept, coal, threw, gave } = batch as Record<string, unknown>;
  // Nobody throws anything at themselves.
  const list = (v: unknown): v is number[] =>
    Array.isArray(v) &&
    v.length === PLAYER_COUNT &&
    v.every((n) => int(n, 0, MAX_BATCH)) &&
    v[player - 1] === 0;
  if (!int(kept, 0, MAX_BATCH) || !int(coal, 0, MAX_BATCH) || !list(threw) || !list(gave)) return null;
  return { type, round, player, batch: { kept, coal, threw, gave } };
}
