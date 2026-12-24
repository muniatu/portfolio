"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PLAYERS, ROOM } from "@/lib/tio/game";
import { NORDOEST_WORD, type NordoestState } from "@/lib/tio/nordoest";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import { House } from "./Forest";
import Lobby from "./Lobby";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

const PLACES = ["1r", "2n", "3r", "4t"];

/** One person's Tió on his way to the house, which is on the right. */
function Lane({ player, state }: { player: number; state: NordoestState }) {
  const { name, color } = PLAYERS[player - 1];
  const i = player - 1;
  const place = state.places[i];
  const over = state.phase === "done";

  return (
    <div data-lane className={`flex min-h-0 flex-1 items-center gap-[1.4vw] ${state.joined[i] ? "" : "opacity-40"}`}>
      <p className="w-[14vw] shrink-0 rounded-md py-[1vh] text-center text-[min(1.8vw,3.3vh)] leading-tight text-[#231108]" style={{ background: color }}>
        {name}
      </p>
      <div className="relative h-full min-w-0 flex-1">
        <div className="absolute inset-x-0 bottom-[18%] h-[1.4vh] rounded-full bg-[#a9713c]" />
        {/* As wide as his walk: all of the path except his own width. */}
        <div className="absolute bottom-[18%] left-0 right-[8vw] h-[62%]">
          <div className="absolute h-full w-[8vw] transition-[left] duration-700 ease-linear" style={{ left: `${state.progress[i]}%` }}>
            {/* He looks left, and the house is on the right. */}
            <Tio happy={place !== null} className="h-full w-full -scale-x-100" />
          </div>
        </div>
      </div>
      <svg viewBox="-56 -46 112 100" className="h-[80%] w-[6vw] shrink-0" aria-hidden><House /></svg>
      <p className="w-[11vw] shrink-0 text-center text-[min(2vw,3.7vh)] leading-tight text-[#ffc53d]">
        {place && <span className="block text-[1.3em]">{PLACES[place - 1]}</span>}
        {(place || over) && <span className="block tabular-nums">{state.points[i]} punts</span>}
      </p>
    </div>
  );
}

export default function NordoestTv() {
  const { state, offline, send } = useTio<NordoestState>("nordoest", 600);
  const { unlock, bells } = useBells();
  const heard = useRef<{ phase: string; home: number } | null>(null);

  // Brings the phones to this game.
  useEffect(() => send({ type: "show" }), [send]);

  const phase = state?.phase;
  const home = state?.places.filter(Boolean).length ?? 0;
  useEffect(() => {
    if (!phase) return;
    const before = heard.current;
    heard.current = { phase, home };
    if (!before) return;
    if (phase === "done" && before.phase !== "done") bells(...SCALE);
    else if (phase === "race" && home > before.home) bells(SCALE[0], SCALE[2], SCALE[3]);
  }, [phase, home, bells]);

  function press(type: "start" | "reset") {
    if (!state) return;
    unlock();
    send({ type, round: state.round });
  }

  if (!state || phase === "lobby") {
    return (
      <TvFrame waiting={!state} offline={offline}>
        {state && (
          <Lobby
            key={state.round}
            tutorial="cami"
            title="El Tió s'ha perdut"
            text="El Tió està perdut al bosc i ha de trobar la seva casa. Porteu-l'hi amb el bastó. El primer que arriba guanya més punts!"
            joined={state.joined}
            onStart={() => press("start")}
          />
        )}
      </TvFrame>
    );
  }

  const done = phase === "done";

  return (
    <TvFrame waiting={false} offline={offline}>
      <div className="flex min-h-0 flex-1 flex-col gap-[2vh]">
        <div className="px-[6vw] text-center">
          <p className="text-[min(4.6vw,8.4vh)] leading-tight">
            {phase === "ready" ? "Preparats..." : !done ? "Porteu el Tió a casa!" : home ? "El Tió ja és a casa!" : "S'ha fet fosc al bosc!"}
          </p>
          {done && (
            <p className="text-[min(3vw,5.4vh)] leading-tight">
              La casa era al <span className="text-[min(4.6vw,8.4vh)] tracking-[0.12em] text-[#ffc53d]">{NORDOEST_WORD}</span>
            </p>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-[1vh] pr-[4vw]">
          {PLAYERS.map(({ name }, i) => <Lane key={name} player={i + 1} state={state} />)}
        </div>

        {phase === "race" && (
          <div className="h-[1.6vh] shrink-0 overflow-hidden rounded-full bg-black/30">
            <div
              className="h-full bg-[#ffc53d] transition-[width] duration-700 ease-linear"
              style={{ width: `${(state.left / state.limit) * 100}%` }}
            />
          </div>
        )}
        <div className="flex items-center justify-center gap-[1.4vw]">
          {done && <Link href={`/tio/${ROOM}/enigma2`} className={BUTTON}>Següent</Link>}
          <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
            {done ? "Torna a jugar" : "Torna a començar"}
          </button>
        </div>
      </div>
    </TvFrame>
  );
}
