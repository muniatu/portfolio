"use client";

import { useEffect, useState } from "react";
import { emptyBatch, type DolentsAction, type DolentsState } from "@/lib/tio/dolents";
import { PLAYERS } from "@/lib/tio/game";

const URL = "/api/tio?game=dolents";

async function post(action: DolentsAction) {
  await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...action, game: "dolents" }),
  });
}

/** One choice, a bit clumsy: now and then a mistake. */
function randomBatch(player: number) {
  const batch = emptyBatch();
  const others = PLAYERS.map((_, i) => i).filter((i) => i !== player - 1);
  const other = others[Math.floor(Math.random() * others.length)];
  const roll = Math.random();
  if (roll < 0.44) batch.kept = 1;
  else if (roll < 0.88) batch.threw[other] = 1;
  else if (roll < 0.95) batch.coal = 1;
  else batch.gave[other] = 1;
  return batch;
}

/** For testing alone: plays "Regals i carbó" for the other three people. */
export default function PretendPlayers({ me }: { me: number }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return;
    let stopped = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();

    PLAYERS.forEach((_, i) => {
      const player = i + 1;
      if (player === me) return;
      const act = async () => {
        try {
          const state: DolentsState = await (await fetch(URL, { cache: "no-store" })).json();
          if (stopped) return;
          const { round } = state;
          if (!state.players[i].joined) await post({ type: "join", round, player });
          else if (state.phase === "playing") await post({ type: "play", round, player, batch: randomBatch(player) });
        } catch {
          /* tries again on the next turn */
        }
        if (!stopped) later();
      };
      const later = () => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          void act();
        }, 1100 + Math.random() * 900);
        timers.add(timer);
      };
      void act();
    });

    return () => {
      stopped = true;
      timers.forEach(clearTimeout);
    };
  }, [on, me]);

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setOn(!on)}
      className={`rounded-md px-3 py-1.5 ${on ? "bg-[#5ccf8a] text-[#231108]" : "border border-dashed border-current"}`}
    >
      {on ? "Jugadors de mentida: sí" : "Jugadors de mentida: no"}
    </button>
  );
}
