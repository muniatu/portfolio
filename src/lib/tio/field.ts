/**
 * What falls on the phone, and what a finger hits. No drawing, and no
 * imports on purpose, so the Node test runner can load it directly.
 */

export type Kind = "torro" | "arengada";
export type Piece = {
  kind: Kind;
  x: number;
  y: number;
  speed: number;
  tilt: number;
  /** An arengada dressed as a torró: the blue, the tail and the eye give it away. */
  disguised: boolean;
  /** Sideways swing, shared by the whole bunch. */
  sway: number;
  phase: number;
  age: number;
  /** Where a treacherous torró turns into an arengada; null if it never does. */
  turnsAt: number | null;
  /** 0 to 1 while turning over. */
  turn: number;
};

/** Pieces reach full speed after this many seconds. */
const RAMP_SECONDS = 45;
/** The first seconds are honest: nothing is disguised or changes. */
const HONEST_SECONDS = 8;
const TRAITOR_CHANCE = 0.28;
const DISGUISE_CHANCE = 0.35;
const TURN_SECONDS = 0.3;

export const rampAt = (elapsed: number) => Math.min(1, elapsed / RAMP_SECONDS);
export const gapAt = (elapsed: number) => 0.95 - 0.4 * rampAt(elapsed);

/**
 * One to three pieces falling together, partly covering each other. A bunch
 * always mixes both kinds, so there is something to avoid next to the prize.
 */
export function spawnBunch(
  width: number,
  height: number,
  radius: number,
  elapsed: number,
  random: () => number = Math.random,
): Piece[] {
  const roll = random();
  const size = roll < 0.2 ? 1 : roll < 0.65 ? 2 : 3;
  const step = radius * 1.15;
  const half = ((size - 1) * step) / 2 + radius * 1.2;
  const center = half + random() * Math.max(0, width - half * 2);
  const speed = height * (0.36 + 0.44 * rampAt(elapsed)) * (0.85 + random() * 0.3);

  const sway = radius * 1.5 * rampAt(elapsed);
  const phase = random() * Math.PI * 2;
  const honest = elapsed <= HONEST_SECONDS;

  const kinds: Kind[] = Array.from({ length: size }, () =>
    random() < 0.5 ? "torro" : "arengada",
  );
  if (size > 1 && new Set(kinds).size === 1) {
    kinds[Math.floor(random() * size)] = kinds[0] === "torro" ? "arengada" : "torro";
  }

  const pieces = kinds.map((kind, i): Piece => ({
    kind,
    x: center + (i - (size - 1) / 2) * step,
    y: -radius * 1.8 + (random() - 0.5) * radius * 1.1,
    speed,
    tilt: (random() - 0.5) * 1.1,
    disguised: kind === "arengada" && !honest && random() < DISGUISE_CHANCE,
    sway,
    phase,
    age: 0,
    turnsAt:
      kind === "torro" && !honest && random() < TRAITOR_CHANCE
        ? height * (0.25 + random() * 0.4)
        : null,
    turn: 0,
  }));
  // The last one is drawn on top, so shuffle who covers whom.
  return random() < 0.5 ? pieces : pieces.reverse();
}

export function movePiece(piece: Piece, dt: number) {
  piece.y += piece.speed * dt;
  piece.age += dt;
  piece.x += Math.cos(piece.age * 3 + piece.phase) * piece.sway * dt;
  if (piece.turnsAt === null || piece.y < piece.turnsAt || piece.turn >= 1) return;
  piece.turn = Math.min(1, piece.turn + dt / TURN_SECONDS);
  // It changes edge-on, so what counts is always what the player sees.
  if (piece.turn >= 0.5) piece.kind = "arengada";
}

function covers(piece: Piece, x: number, y: number, radius: number, slack: number) {
  const dx = x - piece.x;
  const dy = y - piece.y;
  const cos = Math.cos(piece.tilt);
  const sin = Math.sin(piece.tilt);
  const along = Math.abs(dx * cos + dy * sin) / radius;
  const across = Math.abs(dy * cos - dx * sin) / radius;
  const [long, short] = piece.kind === "torro" || piece.disguised ? [1.05, 0.68] : [1.15, 0.5];
  return along <= long + slack && across <= short + slack;
}

/** The top piece under the finger, or a near miss when nothing is right there. */
export function pieceAt(pieces: Piece[], x: number, y: number, radius: number): number {
  for (const slack of [0, 0.3]) {
    const hit = pieces.findLastIndex((piece) => covers(piece, x, y, radius, slack));
    if (hit >= 0) return hit;
  }
  return -1;
}
