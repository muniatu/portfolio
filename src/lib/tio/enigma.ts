/**
 * The round after BONS and DOLENTS: what could the two words mean together?
 * Everyone types a guess on their own phone. Rules and state only.
 *
 * No value imports on purpose, so the Node test runner can load it directly.
 */
import type { MinigameResult } from "./game";

export const ENIGMA_TITLE = "BONS I DOLENTS";
export const ENIGMA_QUESTION = "Què podria ser això?";
export const ENIGMA_ANSWER = "OBRA DE TEATRE";

export const ENIGMA_MS = 120_000;
/** After this long, the TV shows how many letters each word has. */
export const ENIGMA_HINT_MS = 45_000;

const PLAYERS = [1, 2, 3, 4];

/** "Obra de teatre", "una obra de teatre", "teatre": all fine, accents or not. */
export const isEnigmaSolved = (text: string) =>
  /\bTEATRE\b/.test(text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase());

/** From 60 points for an instant answer down to 20, like the menu's hidden word. */
export const enigmaPoints = (took: number) =>
  20 + Math.round(40 * Math.max(0, 1 - took / ENIGMA_MS));

export type EnigmaState = {
  round: number;
  phase: "lobby" | "guess" | "done";
  left: number;
  joined: boolean[];
  solved: boolean[];
  points: number[];
};

export const enigmaField = (round: number, name: string) => `e${round}:${name}`;
const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

function readRound(raw: Record<string, string>, round: number, now: number): EnigmaState {
  const get = (name: string) => num(raw, enigmaField(round, name));
  const start = get("start");
  const closes = start + ENIGMA_MS;
  const times = PLAYERS.map((p) => get(`solved${p}`));
  const solved = times.map((at) => start > 0 && at >= start && at <= closes);
  const done = start > 0 && (get("done") > 0 || now >= closes);
  return {
    round,
    phase: done ? "done" : start > 0 ? "guess" : "lobby",
    left: start > 0 && !done ? closes - now : 0,
    joined: PLAYERS.map((p) => get(`join${p}`) > 0),
    solved,
    points: solved.map((ok, i) => (ok ? enigmaPoints(times[i] - start) : 0)),
  };
}

export const readEnigma = (raw: Record<string, string>, now: number) =>
  readRound(raw, num(raw, "e:round"), now);

/** Everyone who is in has answered, so there is nothing left to wait for. */
export const everyoneSolved = (state: EnigmaState) =>
  state.joined.some(Boolean) && state.joined.every((joined, i) => !joined || state.solved[i]);

/** The last finished round, for the overall scores. */
export function enigmaResult(raw: Record<string, string>, now: number): MinigameResult[] {
  for (let round = num(raw, "e:round"); round >= 0; round--) {
    const { phase, points, joined } = readRound(raw, round, now);
    if (phase !== "done") continue;
    return [
      {
        name: ENIGMA_TITLE,
        scores: points.map((total, i) => ({ points: total, bad: 0, played: joined[i] || total > 0 })),
      },
    ];
  }
  return [];
}

export type EnigmaAction =
  | { type: "start" | "reset" | "skip"; round: number }
  | { type: "join"; round: number; player: number }
  | { type: "solve"; round: number; player: number; answer: string };

export function parseEnigma(body: unknown): EnigmaAction | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, answer } = body as Record<string, unknown>;
  if (!Number.isSafeInteger(round) || (round as number) < 0) return null;
  const at = round as number;
  if (type === "start" || type === "reset" || type === "skip") return { type, round: at };
  if (!PLAYERS.includes(player as number)) return null;
  const who = player as number;
  if (type === "join") return { type, round: at, player: who };
  if (type === "solve" && typeof answer === "string" && answer.length <= 60) {
    return { type, round: at, player: who, answer };
  }
  return null;
}
