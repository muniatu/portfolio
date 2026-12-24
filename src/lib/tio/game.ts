/**
 * Caga Tió: four phones catch torrons, one big screen shows the stacks and
 * the song they are unlocking together. Rules and state only.
 *
 * No imports on purpose, so the Node test runner can load it directly.
 */

/** The unlisted part of the address: /tio/<ROOM> and /tio/<ROOM>/1 to 4. */
export const ROOM = "nadal-k7m2xq";

/** Change the names here. The order matches the QR codes, 1 to 4. */
export const PLAYERS = [
  { name: "Jugador 1", color: "#ff6b5e" },
  { name: "Jugador 2", color: "#ffc53d" },
  { name: "Jugador 3", color: "#5ccf8a" },
  { name: "Jugador 4", color: "#6db7ff" },
] as const;

export const SONG = [
  "Caga tió,",
  "caga torró,",
  "avellanes i mató.",
  "No caguis arengades,",
  "que són massa salades.",
  "Caga torrons,",
  "que són més bons!",
];

/** The last word of the song, and the prize. */
export const FINAL_WORD = "BONS";

/** What one torró adds, and what one arengada takes away. */
export const POINTS_PER_CATCH = 5;
export const POINTS_PER_LETTER = 10;

const isLetter = (char: string) => /\p{L}/u.test(char);

export const TOTAL_LETTERS = [...SONG.join("")].filter(isLetter).length;
export const TARGET_POINTS = TOTAL_LETTERS * POINTS_PER_LETTER;

export type SongChar = { char: string; index: number | null; final: boolean };

/** The song as lines of words. `index` counts letters; punctuation has none. */
export const SONG_WORDS: SongChar[][][] = (() => {
  let count = 0;
  return SONG.map((line) =>
    line.split(" ").map((word) =>
      [...word].map((char) => {
        const index = isLetter(char) ? count++ : null;
        return {
          char,
          index,
          final: index !== null && index >= TOTAL_LETTERS - FINAL_WORD.length,
        };
      }),
    ),
  );
})();

export type PlayerScore = { good: number; bad: number; joined: boolean };
export type GameState = {
  round: number;
  phase: "lobby" | "playing" | "done";
  players: PlayerScore[];
};

/** Torrons on a player's stack: each arengada takes one off, never below zero. */
export const stackOf = ({ good, bad }: { good: number; bad: number }) =>
  Math.max(0, good - bad);

export const pointsOf = (players: PlayerScore[]) =>
  players.reduce((sum, player) => sum + stackOf(player) * POINTS_PER_CATCH, 0);

export function lettersOf(state: GameState): number {
  if (state.phase === "done") return TOTAL_LETTERS;
  return Math.min(TOTAL_LETTERS, Math.floor(pointsOf(state.players) / POINTS_PER_LETTER));
}

/** One Redis hash holds every round; a new round just reads new fields. */
export const HASH = `tio:${ROOM}`;
export const fieldFor = (round: number, name: string) => `r${round}:${name}`;

export function readState(raw: Record<string, string>): GameState {
  const num = (field: string) => Number(raw[field]) || 0;
  const round = num("round");
  const players = PLAYERS.map((_, i) => ({
    good: num(fieldFor(round, `good${i + 1}`)),
    bad: num(fieldFor(round, `bad${i + 1}`)),
    joined: num(fieldFor(round, `join${i + 1}`)) > 0,
  }));
  // `done` is stored so a late arengada cannot take the ending back.
  const done = num(fieldFor(round, "done")) > 0 || pointsOf(players) >= TARGET_POINTS;
  const started = num(fieldFor(round, "start")) > 0;
  return { round, phase: done ? "done" : started ? "playing" : "lobby", players };
}

/** The most catches of one kind a phone can report in one message. */
export const MAX_BATCH = 20;

export type Action =
  | { type: "start" | "reset"; round: number }
  | { type: "join"; round: number; player: number }
  | { type: "catch"; round: number; player: number; good: number; bad: number };

export function parseAction(body: unknown): Action | null {
  if (!body || typeof body !== "object") return null;
  const { type, round, player, good, bad } = body as Record<string, unknown>;
  const int = (v: unknown, min: number, max: number): v is number =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

  if (!int(round, 0, Number.MAX_SAFE_INTEGER)) return null;
  if (type === "start" || type === "reset") return { type, round };
  if (!int(player, 1, PLAYERS.length)) return null;
  if (type === "join") return { type, round, player };
  if (type === "catch" && int(good, 0, MAX_BATCH) && int(bad, 0, MAX_BATCH)) {
    return { type, round, player, good, bad };
  }
  return null;
}
