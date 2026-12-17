import { NextResponse } from "next/server";
import { hgetall, hincrby, isKvAvailable } from "@/lib/proto/kv";
import { isCrossSite } from "@/lib/proto/request-guard";
import { parseSession } from "@/lib/proto/session";
import { parseLevel, surveyCounts, surveyHashFor } from "@/lib/proto/survey";

export const runtime = "edge";

/**
 * POST /api/talk-survey
 * Body: { level: 1-5, session: "gif" | "ensayo" }
 *
 * One vote. Once per phone is enforced on the phone (localStorage), like the
 * prototype's events: this is a talk survey, not an election.
 */
export async function POST(req: Request) {
  if (isCrossSite(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const fields = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  const level = parseLevel(fields.level);
  const session = parseSession(fields.session);
  if (!level || !session) {
    return NextResponse.json({ error: "bad vote" }, { status: 400 });
  }

  try {
    await hincrby(surveyHashFor(session), String(level), 1);
  } catch (e) {
    console.warn("[talk-survey] hincrby failed", e);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  return new NextResponse(null, { status: 204 });
}

/**
 * GET /api/talk-survey?s=<session>
 *
 * The session's counts for the results slide. Cached at the CDN for two
 * seconds, like /api/proto-events. An outage is a 503, never zeros, so the
 * slide keeps the numbers it has.
 */
export async function GET(req: Request) {
  const session = parseSession(new URL(req.url).searchParams.get("s"));
  if (!session) {
    return NextResponse.json({ error: "unknown session" }, { status: 400 });
  }

  let raw: Record<string, string>;
  try {
    raw = isKvAvailable() ? await hgetall(surveyHashFor(session), { strict: true }) : {};
  } catch (e) {
    console.warn("[talk-survey] read failed", e);
    return NextResponse.json(
      { error: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(surveyCounts(raw), {
    headers: { "Cache-Control": "public, s-maxage=2, stale-while-revalidate=5" },
  });
}
