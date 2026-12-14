import { NextResponse } from "next/server";
import { ALLOWED_EVENTS } from "@/lib/proto/events";
import { hincrby } from "@/lib/proto/kv";
import { isCrossSite } from "@/lib/proto/request-guard";
import { eventsHashFor, parseSession } from "@/lib/proto/session";
import { getProtoStats } from "@/lib/proto/stats";

export const runtime = "edge";

/**
 * POST /api/proto-events
 * Body: { event: string, session?: "gif" | "ensayo" }
 *
 * Validates against the allowlists, then HINCRBYs the matching field in the
 * events hash: the portfolio's own, or the session's when one is given.
 * Returns 204 on success — there's nothing for the client to do with the
 * response, this is fire-and-forget telemetry.
 */
export async function POST(req: Request) {
  // Only pages on this site may post. Not a rate limit, but it stops other
  // sites' visitors from being used to inflate the live numbers.
  if (isCrossSite(req)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const fields =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const event = fields.event;

  if (typeof event !== "string" || !ALLOWED_EVENTS.has(event)) {
    return NextResponse.json({ error: "unknown event" }, { status: 400 });
  }

  // A session that is present must be a known one. Falling back to the
  // portfolio hash would mix talk taps into the case study's numbers.
  const hasSession = fields.session !== undefined && fields.session !== null;
  const session = parseSession(fields.session);
  if (hasSession && !session) {
    return NextResponse.json({ error: "unknown session" }, { status: 400 });
  }

  // `prototype_opened` is the session baseline; it has no meaning outside one.
  if (event === "prototype_opened" && !session) {
    return NextResponse.json({ error: "session required" }, { status: 400 });
  }

  // Without KV in production `hincrby` no-ops; in development it writes to
  // the in-memory store. Either way the client gets a 204.
  try {
    await hincrby(eventsHashFor(session), event, 1);
  } catch (e) {
    console.warn("[proto-events] hincrby failed", e);
    // Still 204 — we don't want to leak infra errors back to the client.
  }
  return new NextResponse(null, { status: 204 });
}

/**
 * GET /api/proto-events?s=<session>
 *
 * Counters for one session, for the talk's live dashboard. Cached at the
 * CDN for two seconds so Redis reads don't grow with the number of people
 * who have the dashboard slide open.
 *
 * Lives in this file rather than its own route so that, in development,
 * reads and writes share the same in-memory store.
 */
export async function GET(req: Request) {
  const session = parseSession(new URL(req.url).searchParams.get("s"));
  if (!session) {
    return NextResponse.json({ error: "unknown session" }, { status: 400 });
  }

  let stats;
  try {
    stats = await getProtoStats(session);
  } catch (e) {
    // Never answer an outage with zeros: the dashboard keeps what it has.
    console.warn("[proto-events] stats read failed", e);
    return NextResponse.json(
      { error: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "public, s-maxage=2, stale-while-revalidate=5",
    },
  });
}
