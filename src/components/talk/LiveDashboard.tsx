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
      <div className="flex min-h-0 flex-col gap-[4vh]">
        <div>
          <div className="flex h-[1.5em] items-center gap-[0.6em] leading-none text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            <span
              className={`inline-block h-[0.6em] w-[0.6em] rounded-full transition-colors duration-500 ${
                live ? "animate-pulse bg-[#e5342a]" : "bg-black/20"
              }`}
            />
            {live ? "En directo" : "Conectando…"}
          </div>
          <div className="mt-[1.5vh] text-[clamp(5rem,14vw,17rem)] font-extrabold leading-[0.85] tracking-[-0.06em] lining-nums tabular-nums">
            <CountUp value={base} />
          </div>
          <p className="mt-[2vh] text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
            {base === 1
              ? "persona ha abierto el prototipo"
              : "personas han abierto el prototipo"}
          </p>
        </div>

        {base === 0 ? (
          <p className="text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-black/45">
            Esperando a los primeros valientes…
          </p>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[1vw]">
            {rates.map((r) => (
              <div
                key={r.label}
                className="flex flex-col justify-between rounded-[1vw] bg-white p-[1.4vw]"
              >
                <div className="text-[clamp(1.75rem,3.6vw,4.25rem)] font-extrabold leading-none tracking-[-0.05em] lining-nums tabular-nums">
                  {r.value === null ? "—" : <CountUp value={r.value} suffix="%" />}
                </div>
                <div className="mt-[1vh] text-[clamp(0.8rem,1.1vw,1.3rem)] font-medium leading-snug text-black/45">
                  {r.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-col">
        <div className="flex h-[1.5em] items-center leading-none text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
          <span>
            Añadidos al carrito, por color · <CountUp value={totalAdds} />
          </span>
        </div>
        <ul className="mt-[2vh] flex min-h-0 flex-1 flex-col justify-between">
          {COLOR_GROUPS.map((group) => {
            const count = addByColor[group.id] ?? 0;
            return (
              <li
                key={group.id}
                className="grid grid-cols-[7.5em_1fr_3em] items-center gap-[1vw] text-[clamp(0.85rem,1.3vw,1.5rem)] font-medium"
              >
                <div className="flex items-center gap-[0.6em]">
                  <span
                    aria-hidden
                    className="inline-block h-[0.8em] w-[0.8em] rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: group.swatch }}
                  />
                  {COLOR_LABELS[group.id]}
                </div>
                <div className="h-[0.7em] overflow-hidden rounded-full bg-black/[0.06]">
                  <Bar fraction={count / maxAdds} color={group.swatch} />
                </div>
                <div className="text-right tabular-nums">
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
      // A faint outline keeps the light capsules (yellow, grey) visible on grey.
      style={{
        width: 0,
        backgroundColor: color,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1)",
      }}
    />
  );
}
