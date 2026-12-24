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
  { name: "MONTSE", color: "#ff6b5e" },
  { name: "PERE", color: "#ffc53d" },
  { name: "CRISTINA", color: "#5ccf8a" },
  { name: "DAVID", color: "#6db7ff" },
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

export const POINTS_PER_LETTER = 10;

/** One arengada costs this many torrons. */
export const TORRONS_PER_ARENGADA = 2;

/**
 * What one torró is worth, for one to four people. The fewer people play,
 * the more it counts, so more people do not just finish sooner.
 */
const TORRO_POINTS = [5, 3, 2, 2];
export const torroPointsFor = (people: number) =>
  TORRO_POINTS[Math.min(Math.max(people, 1), TORRO_POINTS.length) - 1];

const isLetter = (char: string) => /\p{L}/u.test(char);

export const TOTAL_LETTERS = [...SONG.join("")].filter(isLetter).length;
export const TARGET_POINTS = TOTAL_LETTERS * POINTS_PER_LETTER;

export type SongChar = { char: string; index: number | null; final: boolean };

/** A text as lines of words. `index` counts letters; punctuation has none. */
export function toWords(lines: string[], finalWord: string): SongChar[][][] {
  const total = [...lines.join("")].filter(isLetter).length;
  let count = 0;
  return lines.map((line) =>
    line.split(" ").map((word) =>
      [...word].map((char) => {
        const index = isLetter(char) ? count++ : null;
        return { char, index, final: index !== null && index >= total - finalWord.length };
      }),
    ),
  );
}

export const SONG_WORDS = toWords(SONG, FINAL_WORD);

export type PlayerScore = { good: number; bad: number; joined: boolean };
export type GameState = {
  round: number;
  phase: "lobby" | "playing" | "done";
  /** Points for one torró, fixed when the game starts. */
  perTorro: number;
  players: PlayerScore[];
  /** Finished minigames, for the overall scores. */
  games: MinigameResult[];
};

/** Torrons on a player's stack: each arengada takes some off, never below zero. */
export const stackOf = ({ good, bad }: { good: number; bad: number }) =>
  Math.max(0, good - bad * TORRONS_PER_ARENGADA);

export const pointsOf = (players: PlayerScore[], perTorro: number) =>
  players.reduce((sum, player) => sum + stackOf(player) * perTorro, 0);

export function lettersOf(state: GameState): number {
  if (state.phase === "done") return TOTAL_LETTERS;
  return Math.min(TOTAL_LETTERS, Math.floor(pointsOf(state.players, state.perTorro) / POINTS_PER_LETTER));
}

/** One finished minigame, with one entry per player. */
export type MinigameResult = {
  name: string;
  scores: { points: number; bad: number; played: boolean }[];
};

export type Place = { player: number; points: number; place: number; last: boolean };

/**
 * The overall ranking: every minigame's points added up, best first, for
 * everyone who played at least one. On equal points, whoever made more
 * mistakes is behind; if that is equal too, they share the place.
 */
export function rankingOf(games: MinigameResult[]): Place[] {
  const rows = PLAYERS.map((_, i) => {
    const mine = games.map((game) => game.scores[i]);
    return {
      player: i + 1,
      played: mine.some((score) => score.played),
      points: mine.reduce((sum, score) => sum + score.points, 0),
      bad: mine.reduce((sum, score) => sum + score.bad, 0),
    };
  })
    .filter((row) => row.played)
    .sort((a, b) => b.points - a.points || a.bad - b.bad);
  const same = (a: (typeof rows)[number], b: (typeof rows)[number]) =>
    a.points === b.points && a.bad === b.bad;
  return rows.map((row) => ({
    player: row.player,
    points: row.points,
    place: rows.findIndex((other) => same(other, row)) + 1,
    last: same(row, rows[rows.length - 1]),
  }));
}

/** Which game is on the TV. Phones follow it, so nobody scans twice. */
export type CurrentGame = "bons" | "taberna" | "dolents" | "enigma" | "nordoest" | "enigma2";
export const CURRENT_GAMES: CurrentGame[] = ["bons", "taberna", "dolents", "enigma", "nordoest", "enigma2"];
export const CURRENT_FIELD = "current";

/** Phones say they are there every few seconds; after this long, they are gone. */
export const BEAT_MS = 4_000;
const GONE_MS = 12_000;
export const seenField = (player: number) => `seen${player}`;
export const hereNow = (raw: Record<string, string>, now: number) =>
  PLAYERS.map((_, i) => now - num(raw, seenField(i + 1)) < GONE_MS);

/** One Redis hash holds every round; a new round just reads new fields. */
export const HASH = `tio:${ROOM}`;
export const fieldFor = (round: number, name: string) => `r${round}:${name}`;

const num = (raw: Record<string, string>, field: string) => Number(raw[field]) || 0;

function readRound(raw: Record<string, string>, round: number) {
  const players = PLAYERS.map((_, i) => ({
    good: num(raw, fieldFor(round, `good${i + 1}`)),
    bad: num(raw, fieldFor(round, `bad${i + 1}`)),
    joined: num(raw, fieldFor(round, `join${i + 1}`)) > 0,
  }));
  // `start` holds how many people were in when the game began.
  const people = num(raw, fieldFor(round, "start"));
  const perTorro = torroPointsFor(people || PLAYERS.length);
  // `done` is stored so a late arengada cannot take the ending back.
  const done =
    num(raw, fieldFor(round, "done")) > 0 || pointsOf(players, perTorro) >= TARGET_POINTS;
  const phase: GameState["phase"] = done ? "done" : people > 0 ? "playing" : "lobby";
  return { round, phase, perTorro, players };
}

/** The minigames finished since `from`, the first round of this evening. Replaying one replaces its score, never adds to it. */
function readGames(raw: Record<string, string>, round: number): MinigameResult[] {
  for (let n = round; n >= num(raw, "from"); n--) {
    const { phase, players, perTorro } = readRound(raw, n);
    if (phase !== "done") continue;
    return [
      {
        name: FINAL_WORD,
        scores: players.map((score) => ({
          points: stackOf(score) * perTorro,
          bad: score.bad,
          played: score.joined || score.good > 0 || score.bad > 0,
        })),
      },
    ];
  }
  return [];
}

export function readState(raw: Record<string, string>): GameState {
  const round = num(raw, "round");
  return { ...readRound(raw, round), games: readGames(raw, round) };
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
