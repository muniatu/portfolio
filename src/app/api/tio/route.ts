import { NextResponse } from "next/server";
import { hdel, hgetall, hincrby, hset, hsetnx, isKvAvailable } from "@/lib/proto/kv";
import {
  CURRENT_FIELD, CURRENT_GAMES, HASH, PLAYERS, fieldFor, hereNow, parseAction, readState, seenField, stackOf,
  type Action, type CurrentGame, type MinigameResult,
} from "@/lib/tio/game";
import {
  batchFields, dolentsField, dolentsResult, parseDolents, readDolents, type DolentsAction,
} from "@/lib/tio/dolents";
import {
  canGuess, enigmaField, enigmaResult, packGuess, parseEnigma, readEnigma, roundField,
  type EnigmaAction, type EnigmaId,
} from "@/lib/tio/enigma";
import {
  nordoestField, nordoestResult, parseNordoest, readNordoest, type NordoestAction,
} from "@/lib/tio/nordoest";
import {
  isSolved, parseTaberna, readTaberna, tabernaField, tabernaResult, type TabernaAction,
} from "@/lib/tio/taberna";

export const runtime = "edge";

type Raw = Record<string, string>;

const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

const isEnigma = (game: CurrentGame): game is EnigmaId => game === "enigma" || game === "enigma2";

/** Everyone's points this evening: the finished games, and the one on screen as it goes. */
function totalsOf(raw: Raw, game: CurrentGame) {
  const now = Date.now();
  const rounds = roundsOf(raw);
  const { bons } = rounds;
  const live: Record<CurrentGame, number[]> = {
    bons: bons.players.map((player) => stackOf(player) * bons.perTorro),
    dolents: rounds.dolents.points,
    enigma: rounds.enigma.points,
    taberna: rounds.taberna.points,
    nordoest: rounds.nordoest.points,
    enigma2: rounds.enigma2.points,
  };
  const finished: Record<CurrentGame, MinigameResult[]> = {
    bons: bons.games,
    dolents: dolentsResult(raw),
    enigma: enigmaResult(raw, now, "enigma"),
    taberna: tabernaResult(raw, now),
    nordoest: nordoestResult(raw, now),
    enigma2: enigmaResult(raw, now, "enigma2"),
  };
  return PLAYERS.map((_, i) =>
    CURRENT_GAMES.reduce((sum, id) => {
      const playing = id === game && rounds[id].phase !== "lobby";
      return sum + (playing ? live[id][i] : (finished[id][0]?.scores[i].points ?? 0));
    }, 0),
  );
}

/** One game's state, plus what every screen needs: the game on the TV, who is connected and the totals. */
function answer(raw: Raw, game: CurrentGame) {
  const current = CURRENT_GAMES[Number(raw[CURRENT_FIELD]) || 0] ?? "bons";
  const now = Date.now();
  const shared = { current, here: hereNow(raw, now), totals: totalsOf(raw, game) };
  if (game === "taberna") {
    return NextResponse.json({ ...readTaberna(raw, now), ...shared }, { headers: NO_STORE });
  }
  if (game === "dolents") {
    return NextResponse.json({ ...readDolents(raw), ...shared }, { headers: NO_STORE });
  }
  if (isEnigma(game)) {
    return NextResponse.json({ ...readEnigma(raw, now, game), ...shared }, { headers: NO_STORE });
  }
  if (game === "nordoest") {
    return NextResponse.json({ ...readNordoest(raw, now), ...shared }, { headers: NO_STORE });
  }
  const state = readState(raw);
  // In the order they are played.
  const games = [
    ...state.games,
    ...dolentsResult(raw),
    ...enigmaResult(raw, now, "enigma"),
    ...tabernaResult(raw, now),
    ...nordoestResult(raw, now),
    ...enigmaResult(raw, now, "enigma2"),
  ];
  return NextResponse.json({ ...state, games, ...shared }, { headers: NO_STORE });
}

async function add(raw: Raw, field: string, by = 1) {
  const value = await hincrby(HASH, field, by);
  if (value === null) throw new Error("write failed");
  raw[field] = String(value);
}

/** Stores a moment, or a pick, once: the first one stays. */
async function stamp(raw: Raw, field: string, value: number) {
  if (!(await hsetnx(HASH, field, value))) throw new Error("write failed");
  raw[field] ??= String(value);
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

async function playEnigma(raw: Raw, action: EnigmaAction, id: EnigmaId) {
  const now = Date.now();
  const state = readEnigma(raw, now, id);
  if (action.round !== state.round) return;
  const mark = (name: string, value = now) => stamp(raw, enigmaField(id, state.round, name), value);

  if (action.type === "reset") await add(raw, roundField(id));
  else if (action.type === "start") await mark("start");
  else if (action.type === "skip") await mark("done");
  else if (action.type === "join") await mark(`join${action.player}`);
  else if (action.type === "pass") {
    // Only the turn on screen, so a double press does not skip two people.
    if (state.turn === action.player) {
      await add(raw, enigmaField(id, state.round, `pass${state.guesses.length}`));
    }
  } else if (canGuess(state, action.player, action.letter)) {
    await mark(`g${state.guesses.length}`, packGuess(now, action.player, action.letter));
  }
}

async function playNordoest(raw: Raw, action: NordoestAction) {
  const now = Date.now();
  const state = readNordoest(raw, now);
  if (action.round !== state.round) return;
  const mark = (name: string) => stamp(raw, nordoestField(state.round, name), now);

  if (action.type === "reset") await add(raw, "n:round");
  else if (action.type === "start") await mark("start");
  else if (action.type === "join") await mark(`join${action.player}`);
  else if (state.phase !== "race" || action.progress <= state.progress[action.player - 1]) return;
  else if (action.progress === 100) await mark(`home${action.player}`);
  else {
    const field = nordoestField(state.round, `run${action.player}`);
    if (!(await hset(HASH, field, action.progress))) throw new Error("write failed");
    raw[field] = String(action.progress);
  }
}

/** Every game's round: where it is stored, where it stands, and its fields. `end` is the one that ends it. */
function roundsOf(raw: Raw) {
  const now = Date.now();
  const bons = readState(raw);
  const dolents = readDolents(raw);
  const taberna = readTaberna(raw, now);
  const nordoest = readNordoest(raw, now);
  const enigma = readEnigma(raw, now, "enigma");
  const enigma2 = readEnigma(raw, now, "enigma2");
  return {
    bons: { ...bons, prefix: "", end: "done", field: (name: string) => fieldFor(bons.round, name) },
    dolents: { ...dolents, prefix: "d:", end: "done", field: (name: string) => dolentsField(dolents.round, name) },
    taberna: { ...taberna, prefix: "t:", end: "end", field: (name: string) => tabernaField(taberna.round, name) },
    nordoest: { ...nordoest, prefix: "n:", end: "end", field: (name: string) => nordoestField(nordoest.round, name) },
    enigma: { ...enigma, prefix: "e:", end: "done", field: (name: string) => enigmaField("enigma", enigma.round, name) },
    enigma2: { ...enigma2, prefix: "f:", end: "done", field: (name: string) => enigmaField("enigma2", enigma2.round, name) },
  };
}

/**
 * Gives every finished game a new round, so the evening never opens on an
 * old answer. Their scores still count.
 */
async function clearFinished(raw: Raw) {
  const finished = Object.values(roundsOf(raw)).filter(({ phase }) => phase === "done");
  await Promise.all(finished.map(({ prefix }) => add(raw, `${prefix}round`)));
}

/** Everything back to its start, and everyone back to zero points. */
async function startEvening(raw: Raw) {
  await Promise.all(
    Object.values(roundsOf(raw)).map(async ({ prefix, phase, round }) => {
      if (phase !== "lobby") await add(raw, `${prefix}round`);
      const from = phase === "lobby" ? round : Number(raw[`${prefix}round`]);
      if (!(await hset(HASH, `${prefix}from`, from))) throw new Error("write failed");
      raw[`${prefix}from`] = String(from);
    }),
  );
}

/** A game about to start forgets whoever has left, so nobody waits for them. */
async function forgetGone(raw: Raw, game: CurrentGame, from: unknown) {
  const { round, phase, field } = roundsOf(raw)[game];
  const here = hereNow(raw, Date.now());
  if (from !== round || phase !== "lobby" || !here.some(Boolean)) return;
  const gone = here.flatMap((is, i) => (is ? [] : [field(`join${i + 1}`)])).filter((name) => raw[name]);
  await Promise.all(
    gone.map(async (name) => {
      if (!(await hdel(HASH, name))) throw new Error("write failed");
      delete raw[name];
    }),
  );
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
 * GET /api/tio, or /api/tio?game=taberna, dolents, enigma, nordoest or enigma2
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
  // A phone saying it is still there, or that its page is closing.
  if (body?.type === "here" || body?.type === "bye") {
    if (!PLAYERS[body.player - 1]) return fail("bad player", 400);
    const saved = await hset(HASH, seenField(body.player), body.type === "here" ? Date.now() : 0).catch(() => false);
    return saved ? NextResponse.json({ ok: true }, { headers: NO_STORE }) : fail("unavailable", 503);
  }
  const game = toGame(body?.game);
  // The TV says which game it is showing.
  const welcome = body?.type === "welcome";
  const evening = body?.type === "evening";
  const finish = body?.type === "finish";
  const show = welcome || evening || body?.type === "show";
  // These are the same for every game, so no game has to know them.
  const shared = show || finish;
  const taberna = !shared && game === "taberna" ? parseTaberna(body) : null;
  const bons = !shared && game === "bons" ? parseAction(body) : null;
  const dolents = !shared && game === "dolents" ? parseDolents(body) : null;
  const enigma = !shared && isEnigma(game) ? parseEnigma(body) : null;
  const nordoest = !shared && game === "nordoest" ? parseNordoest(body) : null;
  if (!shared && !taberna && !dolents && !enigma && !nordoest && !bons) return fail("bad action", 400);

  try {
    const raw = await hgetall(HASH, { strict: true });
    if (show) {
      const index = CURRENT_GAMES.indexOf(game);
      if (!(await hset(HASH, CURRENT_FIELD, index))) throw new Error("write failed");
      raw[CURRENT_FIELD] = String(index);
    }
    if (welcome) await clearFinished(raw);
    if (evening) await startEvening(raw);
    if (finish) {
      const { round, phase, end, field } = roundsOf(raw)[game];
      if (body.round === round && phase !== "done") await stamp(raw, field(end), Date.now());
    }
    if (body?.type === "start") await forgetGone(raw, game, body.round);
    if (taberna) await playTaberna(raw, taberna);
    if (dolents) await playDolents(raw, dolents);
    if (enigma && isEnigma(game)) await playEnigma(raw, enigma, game);
    if (nordoest) await playNordoest(raw, nordoest);
    if (bons) await playBons(raw, bons);
    return answer(raw, game);
  } catch (e) {
    console.warn("[tio] write failed", e);
    return fail("unavailable", 503);
  }
}
