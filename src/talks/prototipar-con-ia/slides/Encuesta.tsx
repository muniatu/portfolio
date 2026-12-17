"use client";

import { useEffect, useState } from "react";
import { useDeck } from "@/components/talk/DeckContext";
import QR from "@/components/talk/QR";
import { GIF_SLIDE } from "@/components/talk/gif-style";
import type { ProtoSession } from "@/lib/proto/session";
import { SURVEY_LEVELS, type SurveyCounts } from "@/lib/proto/survey";

const POLL_MS = 2000;
const REQUEST_TIMEOUT_MS = 4000;

/** Live counts for a session. Keeps the last good numbers through an outage. */
function useSurveyCounts(session: ProtoSession, enabled: boolean) {
  const [data, setData] = useState<SurveyCounts | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A different session's numbers must not linger on screen.
    setData(null);
    setLive(false);

    const poll = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch(`/api/talk-survey?s=${session}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          });
          if (!res.ok) throw new Error(`status ${res.status}`);
          const json = (await res.json()) as SurveyCounts;
          if (!cancelled) {
            setData(json);
            setLive(true);
          }
        } catch {
          if (!cancelled) setLive(false);
        }
      }
      if (!cancelled) timer = setTimeout(poll, POLL_MS);
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [session, enabled]);

  return { data, live };
}

/**
 * The closing satisfaction survey: the audience votes on their phones at
 * /voto (rehearsal: /voto-ensayo) and the votes fill the bars live.
 */
export default function Encuesta() {
  const { session, sessionReady } = useDeck();
  const { data, live } = useSurveyCounts(session, sessionReady);

  const votePath = session === "ensayo" ? "/voto-ensayo" : "/voto";
  const counts = data?.counts ?? [0, 0, 0, 0, 0];
  const total = data?.total ?? 0;
  const max = Math.max(...counts, 1);

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col gap-[4vh] px-[6vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+3vh)]">
        <div className="flex items-start justify-between gap-[4vw]">
          <div>
            <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
              Encuesta
            </p>
            <h1 className="mt-[2vh] text-[clamp(2.25rem,4.5vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
              ¿Qué te ha parecido
              <br />
              la charla?
            </h1>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-[1.2vh]">
            <QR path={votePath} size="min(13vw, 22vh)" />
            <p className="text-[clamp(0.95rem,1.4vw,1.75rem)] font-semibold tracking-[-0.01em]">
              adriacompte.com{votePath}
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 grid-cols-5 gap-[3vw]">
            {SURVEY_LEVELS.map(({ level, emoji, label }, i) => {
              const count = counts[i];
              return (
                <div key={level} className="flex min-h-0 flex-col items-center">
                  <div className="relative flex w-full min-h-0 flex-1 flex-col justify-end">
                    <p className="mb-[1vh] text-center text-[clamp(1.25rem,2.6vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                      {count}
                    </p>
                    <div
                      className="w-full rounded-t-[0.6vw] bg-[#0d0d0d] transition-[height] duration-700 ease-out"
                      style={{ height: `${(count / max) * 80}%`, minHeight: "2px" }}
                    />
                  </div>
                  <p className="mt-[1.5vh] text-[clamp(2rem,4vw,5rem)] leading-none" role="img" aria-label={label}>
                    {emoji}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-[2.5vh] flex items-center justify-between border-t border-black/15 pt-[1.5vh] text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            <span className="flex items-center gap-[0.6em]">
              <span
                className={`inline-block h-[0.6em] w-[0.6em] rounded-full transition-colors duration-500 ${
                  live ? "animate-pulse bg-[#e5342a]" : "bg-black/20"
                }`}
              />
              {live ? "En directo" : "Conectando…"}
            </span>
            <span className="tabular-nums">
              {total} {total === 1 ? "voto" : "votos"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
