import { NextResponse } from "next/server";
import { hgetall, hincrby, isKvAvailable } from "@/lib/proto/kv";
import { HASH, fieldFor, parseAction, readState } from "@/lib/tio/game";

export const runtime = "edge";

const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: NO_STORE });

async function add(field: string, by = 1) {
  const value = await hincrby(HASH, field, by);
  if (value === null) throw new Error("write failed");
  return String(value);
}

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

export async function GET() {
  if (!isKvAvailable()) return fail("unavailable", 503);
  try {
    return NextResponse.json(readState(await hgetall(HASH, { strict: true })), {
      headers: NO_STORE,
    });
  } catch (e) {
    console.warn("[tio] read failed", e);
    return fail("unavailable", 503);
  }
}

/** Applies one action and answers with the state after it. */
export async function POST(req: Request) {
  if (isForeign(req)) return fail("forbidden", 403);
  if (!isKvAvailable()) return fail("unavailable", 503);

  const action = parseAction(await req.json().catch(() => null));
  if (!action) return fail("bad action", 400);

  try {
    const raw = await hgetall(HASH, { strict: true });
    const { round, phase, players } = readState(raw);

    // Late messages from an earlier round change nothing.
    if (action.round === round) {
      const bump = async (name: string, by = 1) => {
        const field = fieldFor(round, name);
        raw[field] = await add(field, by);
      };
      if (action.type === "reset") {
        raw.round = await add("round");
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
    return NextResponse.json(readState(raw), { headers: NO_STORE });
  } catch (e) {
    console.warn("[tio] write failed", e);
    return fail("unavailable", 503);
  }
}
