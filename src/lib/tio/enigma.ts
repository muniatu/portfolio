/**
 * The rounds after each pair of words: what could the two mean together?
 * A hangman everyone solves together. They take turns to pick a letter, and
 * the others help out loud. Rules and state only.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

/** Both hangmen. `prefix` keeps their fields apart in the shared hash. */
export const PUZZLES = {
  enigma: { prefix: "e", title: "BONS I DOLENTS", answer: "OBRA DE TEATRE" },
  enigma2: { prefix: "f", title: "TABERNA NORDOEST", answer: "UN BON DINAR" },
};
export type EnigmaId = keyof typeof PUZZLES;

export const ENIGMA_QUESTION = "Què podria ser això?";
export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Wrong letters the group can afford. */
export const LIVES = 6;
/** For each place the letter appears in. */
export const LETTER_POINTS = 10;
/** For everyone, when they solve it with lives to spare. */
export const SOLVED_POINTS = 20;

/** A breath before the first turn. */
export const READY_MS = 1_500;

const PLAYERS = [1, 2, 3, 4];

export const hitsOf = (id: EnigmaId, letter: string) =>
  [...PUZZLES[id].answer].filter((c) => c === letter).length;

export type Guess = { player: number; letter: string; hits: number };

export type EnigmaState = {
  round: number;
  phase: "lobby" | "ready" | "guess" | "done";
  /** Whose turn it is; null while nobody is in. */
  turn: number | null;
  guesses: Guess[];
  lives: number;
  solved: boolean;
  joined: boolean[];
  points: number[];
};

export const enigmaField = (id: EnigmaId, round: number, name: string) =>
  `${PUZZLES[id].prefix}${round}:${name}`;
export const roundField = (id: EnigmaId) => `${PUZZLES[id].prefix}:round`;
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

/** Moment, player and letter in one number, so each turn is written once. */
export const packGuess = (now: number, player: number, letter: string) =>
  now * 1000 + player * 100 + ALPHABET.indexOf(letter);

function readRound(
  raw: Record<string, string>,
  round: number,
  now: number,
  id: EnigmaId,
): EnigmaState {
  const get = (name: string) => num(raw, enigmaField(id, round, name));
  const start = get("start");
  const joined = PLAYERS.map((p) => get(`join${p}`) > 0);
  const points = PLAYERS.map(() => 0);
  const guesses: Guess[] = [];

  const opens = start + READY_MS;
  for (let packed = get("g0"); packed > 0; packed = get(`g${guesses.length}`)) {
    const player = Math.floor((packed % 1000) / 100);
    const letter = ALPHABET[packed % 100];
    const hits = hitsOf(id, letter);
    guesses.push({ player, letter, hits });
    points[player - 1] += hits * LETTER_POINTS;
  }

  const lives = Math.max(0, LIVES - guesses.filter((g) => g.hits === 0).length);
  const found = new Set(guesses.map((g) => g.letter));
  const solved = [...PUZZLES[id].answer].every((c) => c === " " || found.has(c));
  if (solved) joined.forEach((is, i) => { if (is) points[i] += SOLVED_POINTS; });

  const base = { round, guesses, lives, solved, joined, points, turn: null };
  if (solved || lives === 0 || get("done") > 0) return { ...base, phase: "done" };
  if (!start) return { ...base, phase: "lobby" };
  if (now < opens) return { ...base, phase: "ready" };

  const order = PLAYERS.filter((_, i) => joined[i]);
  if (order.length === 0) return { ...base, phase: "guess" };
  // The next person after the last one to pick, plus any turns passed on.
  const last = guesses.at(-1)?.player ?? 0;
  const following = Math.max(0, order.findIndex((p) => p > last));
  const passed = get(`pass${guesses.length}`);
  return { ...base, phase: "guess", turn: order[(following + passed) % order.length] };
}

export const readEnigma = (raw: Record<string, string>, now: number, id: EnigmaId) =>
  readRound(raw, num(raw, roundField(id)), now, id);

/** It is this person's turn, and nobody has tried the letter. */
export const canGuess = (state: EnigmaState, player: number, letter: string) =>
  state.phase === "guess" &&
  state.turn === player &&
  !state.guesses.some((guess) => guess.letter === letter);

/** The last finished round, for the overall scores. */
export function enigmaResult(
  raw: Record<string, string>,
  now: number,
  id: EnigmaId,
): MinigameResult[] {
  for (let round = num(raw, roundField(id)); round >= num(raw, `${PUZZLES[id].prefix}:from`); round--) {
    const { phase, points, joined } = readRound(raw, round, now, id);
    if (phase !== "done") continue;
    return [
      {
        name: PUZZLES[id].title,
        scores: points.map((total, i) => ({ points: total, bad: 0, played: joined[i] || total > 0 })),
      },
    ];
  }
  return [];
}

export type EnigmaAction =
  | { type: "start"; round: number }
  | { type: "reset"; round: number }
  | { type: "skip"; round: number }
  | { type: "pass"; round: number; player: number }
  | { type: "join"; round: number; player: number }
  | { type: "guess"; round: number; player: number; letter: string };

export function parseEnigma(body: unknown): EnigmaAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, letter } = body as Record<string, unknown>;
  if (!Number.isSafeInteger(round) || (round as number) < 0) return null;
  const at = round as number;
  if (type === "start" || type === "reset" || type === "skip") return { type, round: at };
  if (!PLAYERS.includes(player as number)) return null;
  const who = player as number;
  if (type === "join" || type === "pass") return { type, round: at, player: who };
  if (type === "guess" && typeof letter === "string" && /^[A-Z]$/.test(letter)) {
    return { type, round: at, player: who, letter };
  }
  return null;
}
