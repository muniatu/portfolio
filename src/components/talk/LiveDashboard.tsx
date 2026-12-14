"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { COLOR_GROUPS, type ColorGroupId } from "@/lib/proto/color-groups";
import type { ProtoSession } from "@/lib/proto/session";
import type { ProtoStats } from "@/lib/proto/stats";
import { dashboardNumbers, mergeStats } from "./dashboard-numbers";

/** A poll that takes longer than this is abandoned so the next can run. */
const REQUEST_TIMEOUT_MS = 4000;

/**
 * What the audience did in the prototype, read every few seconds from the
 * session's counters. Numbers count up and bars grow as taps arrive.
 *
 * If a request fails the last good numbers stay on screen and the marker
 * dims; the next successful poll brings it back.
 */

const COLOR_LABELS: Record<ColorGroupId, string> = {
  yellow: "Amarillo",
  orange: "Naranja",
  pink: "Rosa",
  red: "Rojo",
  purple: "Morado",
  navy: "Marino",
  blue: "Azul",
  green: "Verde",
  brown: "Marrón",
  grey: "Gris",
  black: "Negro",
};

function useProtoStats(session: ProtoSession, intervalMs: number) {
  const [stats, setStats] = useState<ProtoStats | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A different session's numbers must not linger on screen.
    setStats(null);
    setLive(false);

    const poll = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch(`/api/proto-events?s=${session}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          });
          if (!res.ok) throw new Error(`status ${res.status}`);
          const json = (await res.json()) as ProtoStats;
          if (!cancelled) {
            setStats((prev) => mergeStats(prev, json));
            setLive(true);
          }
        } catch {
          // Keep whatever we last showed.
          if (!cancelled) setLive(false);
        }
      }
      if (!cancelled) timer = setTimeout(poll, intervalMs);
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [session, intervalMs]);

  return { stats, live };
}

export default function LiveDashboard({
  session,
  intervalMs = 3000,
}: {
  session: ProtoSession;
  intervalMs?: number;
}) {
  const { stats, live } = useProtoStats(session, intervalMs);

  const numbers = dashboardNumbers(stats);
  const { base, totalAdds, maxAdds } = numbers;

  const rates = [
    { label: "vieron la lista de cafés", value: numbers.rates.list },
    { label: "abrieron los filtros", value: numbers.rates.filters },
    { label: "exploraron la suscripción", value: numbers.rates.subscription },
    { label: "llegaron al checkout", value: numbers.rates.checkout },
  ];

  const addByColor = Object.fromEntries(
    (stats?.perColor ?? []).map((c) => [c.color, c.addToCart]),
  );

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-[5vw] md:grid-cols-[1.05fr_1fr]">
      <div className="flex min-h-0 flex-col justify-between gap-[3vh]">
        <div>
          <div className="flex items-center gap-2 text-[clamp(0.6rem,0.8vw,0.9rem)] uppercase tracking-[0.2em] text-white/40">
            <span
              className={`inline-block h-2 w-2 rounded-full transition-colors duration-500 ${
                live ? "animate-pulse bg-[var(--color-accent)]" : "bg-white/20"
              }`}
            />
            {live ? "En directo" : "Conectando…"}
          </div>
          <div className="mt-[2vh] font-display text-[clamp(5rem,15vw,18rem)] leading-[0.85] tracking-tighter lining-nums tabular-nums">
            <CountUp value={base} />
          </div>
          <p className="mt-[2.5vh] text-[clamp(1rem,1.6vw,1.75rem)] text-white/60">
            {base === 1
              ? "persona ha abierto el prototipo"
              : "personas han abierto el prototipo"}
          </p>
        </div>

        {base === 0 ? (
          <p className="font-display text-[clamp(1.25rem,2.4vw,2.75rem)] italic leading-tight tracking-tight text-white/50">
            Esperando a los primeros valientes…
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-[1vw]">
            {rates.map((r) => (
              <div
                key={r.label}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-[1.4vw]"
              >
                <div className="font-display text-[clamp(1.75rem,3.6vw,4.25rem)] leading-none tracking-tight lining-nums tabular-nums">
                  {r.value === null ? "—" : <CountUp value={r.value} suffix="%" />}
                </div>
                <div className="mt-[1vh] text-[clamp(0.75rem,1.05vw,1.15rem)] leading-snug text-white/60">
                  {r.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-col">
        <div className="text-[clamp(0.6rem,0.8vw,0.9rem)] uppercase tracking-[0.2em] text-white/40">
          Añadidos al carrito, por color · <CountUp value={totalAdds} />
        </div>
        <ul className="mt-[2vh] flex min-h-0 flex-1 flex-col justify-between">
          {COLOR_GROUPS.map((group) => {
            const count = addByColor[group.id] ?? 0;
            return (
              <li
                key={group.id}
                className="grid grid-cols-[7.5em_1fr_3em] items-center gap-[1vw] text-[clamp(0.8rem,1.2vw,1.35rem)]"
              >
                <div className="flex items-center gap-[0.6em] text-white/80">
                  <span
                    aria-hidden
                    className="inline-block h-[0.8em] w-[0.8em] rounded-full border border-white/25"
                    style={{ backgroundColor: group.swatch }}
                  />
                  {COLOR_LABELS[group.id]}
                </div>
                <div className="h-[0.7em] overflow-hidden rounded-full bg-white/[0.06]">
                  <Bar fraction={count / maxAdds} color={group.swatch} />
                </div>
                <div className="text-right tabular-nums text-white/70">
                  <CountUp value={count} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** A number that rolls to its new value instead of jumping. */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef({ n: value });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = () => {
      el.textContent = `${Math.round(shown.current.n).toLocaleString("es-ES")}${suffix}`;
    };
    const tween = gsap.to(shown.current, {
      n: value,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: write,
      onComplete: write,
    });
    return () => {
      tween.kill();
    };
  }, [value, suffix]);

  return (
    <span ref={ref}>
      {value.toLocaleString("es-ES")}
      {suffix}
    </span>
  );
}

function Bar({ fraction, color }: { fraction: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tween = gsap.to(el, {
      width: `${Math.round(fraction * 100)}%`,
      duration: 0.9,
      ease: "power3.out",
    });
    return () => {
      tween.kill();
    };
  }, [fraction]);

  return (
    <div
      ref={ref}
      className="h-full rounded-full"
      // The outline keeps the dark capsules (navy, black) readable on black.
      style={{
        width: 0,
        backgroundColor: color,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)",
      }}
    />
  );
}
