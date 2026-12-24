import { NextResponse } from "next/server";
import { hgetall, hincrby, hset, hsetnx, isKvAvailable } from "@/lib/proto/kv";
import {
  CURRENT_FIELD, CURRENT_GAMES, HASH, fieldFor, parseAction, readState,
  type Action, type CurrentGame,
} from "@/lib/tio/game";
import {
  batchFields, dolentsField, dolentsResult, parseDolents, readDolents, type DolentsAction,
} from "@/lib/tio/dolents";
import {
  enigmaField, enigmaResult, everyoneSolved, isEnigmaSolved, parseEnigma, readEnigma,
  type EnigmaAction,
} from "@/lib/tio/enigma";
import {
  isSolved, parseTaberna, readTaberna, tabernaField, tabernaResult, type TabernaAction,
} from "@/lib/tio/taberna";

export const runtime = "edge";

type Raw = Record<string, string>;

const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

/** One game's state, plus what every screen needs: the game on the TV. */
function answer(raw: Raw, game: CurrentGame) {
  const current = CURRENT_GAMES[Number(raw[CURRENT_FIELD]) || 0] ?? "bons";
  const now = Date.now();
  if (game === "taberna") {
    return NextResponse.json({ ...readTaberna(raw, now), current }, { headers: NO_STORE });
  }
  if (game === "dolents") {
    return NextResponse.json({ ...readDolents(raw), current }, { headers: NO_STORE });
  }
  if (game === "enigma") {
    return NextResponse.json({ ...readEnigma(raw, now), current }, { headers: NO_STORE });
  }
  const state = readState(raw);
  // In the order they are played.
  const games = [
    ...state.games,
    ...dolentsResult(raw),
    ...enigmaResult(raw, now),
    ...tabernaResult(raw, now),
  ];
  return NextResponse.json({ ...state, games, current }, { headers: NO_STORE });
}

async function add(raw: Raw, field: string, by = 1) {
  const value = await hincrby(HASH, field, by);
  if (value === null) throw new Error("write failed");
  raw[field] = String(value);
}

/** Stores the moment something first happened. */
async function stamp(raw: Raw, field: string, now: number) {
  if (!(await hsetnx(HASH, field, now))) throw new Error("write failed");
  raw[field] ??= String(now);
}

async function playBons(raw: Raw, action: Action) {
  const { round, phase, players } = readState(raw);
  // Late messages from an earlier round change nothing.
  if (action.round !== round) return;
  const bump = (name: string, by = 1) => add(raw, fieldFor(round, name), by);

  if (action.type === "reset") {
    await add(raw, "round");
  } else if (action.type === "start" && phase === "lobby") {
    // Nobody scanned yet? Assume all four are about to.
    await bump("start", players.filter((p) => p.joined).length || players.length);
  } else if (action.type === "join") {
    await bump(`join${action.player}`);
  } else if (action.type === "catch" && phase === "playing") {
    if (action.good) await bump(`good${action.player}`, action.good);
    if (action.bad) await bump(`bad${action.player}`, action.bad);
    if (readState(raw).phase === "done") await bump("done");
  }
}

async function playTaberna(raw: Raw, action: TabernaAction) {
  const now = Date.now();
  const state = readTaberna(raw, now);
  if (action.round !== state.round) return;
  const mark = (name: string) => stamp(raw, tabernaField(state.round, name), now);

  if (action.type === "reset") await add(raw, "t:round");
  else if (action.type === "start") await mark("start");
  else if (action.type === "join") await mark(`join${action.player}`);
  else if (action.type === "skip") {
    const playing = state.phase === "word" || state.phase === "hunt";
    if (playing && state.step === action.step) await mark(`skip${action.step}`);
  } else if (action.type === "solve" && isSolved(state, action.step, action.answer)) {
    await mark(`s${action.step}p${action.player}`);
  }
}

async function playDolents(raw: Raw, action: DolentsAction) {
  const { round, phase, players } = readDolents(raw);
  if (action.round !== round) return;
  const bump = (name: string, by = 1) => add(raw, dolentsField(round, name), by);

  if (action.type === "reset") {
    await add(raw, "d:round");
  } else if (action.type === "start" && phase === "lobby") {
    await bump("start", players.filter((p) => p.joined).length || players.length);
  } else if (action.type === "join") {
    await bump(`join${action.player}`);
  } else if (action.type === "play" && phase === "playing") {
    await Promise.all(batchFields(action.player, action.batch).map(([name, by]) => bump(name, by)));
    if (readDolents(raw).phase === "done") await bump("done");
  }
}

async function playEnigma(raw: Raw, action: EnigmaAction) {
  const now = Date.now();
  const { round, phase } = readEnigma(raw, now);
  if (action.round !== round) return;
  const mark = (name: string) => stamp(raw, enigmaField(round, name), now);

  if (action.type === "reset") await add(raw, "e:round");
  else if (action.type === "start") await mark("start");
  else if (action.type === "join") await mark(`join${action.player}`);
  else if (phase !== "guess") return;
  else if (action.type === "skip") await mark("done");
  else if (action.type === "solve" && isEnigmaSolved(action.answer)) {
    await mark(`solved${action.player}`);
    // Read again: somebody else may have answered at the same moment.
    Object.assign(raw, await hgetall(HASH, { strict: true }));
    if (everyoneSolved(readEnigma(raw, now))) await mark("done");
  }
}

const toGame = (value: unknown): CurrentGame =>
  CURRENT_GAMES.find((game) => game === value) ?? "bons";

/** Compared with the Host header, so it also holds for a phone on the LAN. */
function isForeign(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.get("host");
  } catch {
    return true;
  }
}

/**
 * GET /api/tio, or /api/tio?game=taberna, dolents or enigma
 *
 * The games share this file and one hash, so in development they also share
 * the in-memory store.
 */
export async function GET(req: Request) {
  if (!isKvAvailable()) return fail("unavailable", 503);
  const game = toGame(new URL(req.url).searchParams.get("game"));
  try {
    return answer(await hgetall(HASH, { strict: true }), game);
  } catch (e) {
    console.warn("[tio] read failed", e);
    return fail("unavailable", 503);
  }
}

/** Applies one action and answers with the state after it. */
export async function POST(req: Request) {
  if (isForeign(req)) return fail("forbidden", 403);
  if (!isKvAvailable()) return fail("unavailable", 503);

  const body = await req.json().catch(() => null);
  const game = toGame(body?.game);
  // The TV says which game it is showing.
  const show = body?.type === "show";
  const taberna = !show && game === "taberna" ? parseTaberna(body) : null;
  const bons = !show && game === "bons" ? parseAction(body) : null;
  const dolents = !show && game === "dolents" ? parseDolents(body) : null;
  const enigma = !show && game === "enigma" ? parseEnigma(body) : null;
  if (!show && !taberna && !dolents && !enigma && !bons) return fail("bad action", 400);

  try {
    const raw = await hgetall(HASH, { strict: true });
    if (show) {
      const index = CURRENT_GAMES.indexOf(game);
      if (!(await hset(HASH, CURRENT_FIELD, index))) throw new Error("write failed");
      raw[CURRENT_FIELD] = String(index);
    }
    if (taberna) await playTaberna(raw, taberna);
    if (dolents) await playDolents(raw, dolents);
    if (enigma) await playEnigma(raw, enigma);
    if (bons) await playBons(raw, bons);
    return answer(raw, game);
  } catch (e) {
    console.warn("[tio] write failed", e);
    return fail("unavailable", 503);
  }
}
