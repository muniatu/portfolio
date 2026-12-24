"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ROOM } from "@/lib/tio/game";
import {
  DIRECTIONS, LETTER_ORDER, NORDOEST_WORD, STEPS, pathFor, type NordoestState,
} from "@/lib/tio/nordoest";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import Lobby from "./Lobby";
import PlayerChips from "./PlayerChips";
import { Stick } from "./StickPicker";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

/** One step on the map, in map units. */
const STRIDE = 100;
const toPoint = (direction: number): [number, number] => {
  const angle = (direction * Math.PI) / 4;
  return [Math.sin(angle) * STRIDE, -Math.cos(angle) * STRIDE];
};

/** The path walked so far, with the Tió always in the middle of the fog. */
function FogMap({ path, walked, pointing, home }: {
  path: number[];
  walked: number;
  /** Where the stick points, once the right way is known. */
  pointing: number | null;
  home: boolean;
}) {
  const points: [number, number][] = [[0, 0]];
  for (const direction of path.slice(0, walked)) {
    const [x, y] = points[points.length - 1];
    const [dx, dy] = toPoint(direction);
    points.push([x + dx, y + dy]);
  }
  const [x, y] = points[points.length - 1];

  return (
    <div className="relative aspect-square h-full max-w-full overflow-hidden rounded-full bg-[#dfe9e4]">
      <svg viewBox="-190 -190 380 380" className="h-full w-full" aria-hidden>
        <g className="transition-transform duration-1000 ease-in-out" style={{ transform: `translate(${-x}px, ${-y}px)` }}>
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#8a5429"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2 20"
          />
          {home && (
            <g transform={`translate(${x} ${y - 62})`}>
              <path d="M-46 0h92v58h-92z" fill="#b3261e" />
              <path d="M-60 4 0-48 60 4z" fill="#231108" />
              <path d="M-11 22h22v36h-22z" fill="#ffc53d" />
            </g>
          )}
        </g>
      </svg>
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${home ? "opacity-0" : ""}`}
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0) 22%, rgba(236,243,240,.96) 62%)" }}
      />
      {pointing !== null && (
        <div className="absolute inset-[16%] flex justify-center" style={{ transform: `rotate(${pointing * 45}deg)` }}>
          <div className="h-[34%]"><Stick /></div>
        </div>
      )}
      <Tio happy={home} className={`absolute left-1/2 w-[30%] -translate-x-1/2 -translate-y-1/2 transition-[top] duration-1000 ${home ? "top-[66%]" : "top-1/2"}`} />
    </div>
  );
}

function Word({ found }: { found: number[] }) {
  return (
    <p className="flex justify-center gap-[0.18em] text-[min(5.4vw,10vh)] leading-none text-[#ffc53d]">
      {[...NORDOEST_WORD].map((letter, i) => (
        <span key={i} className="w-[0.8em] border-b-[0.07em] border-current pb-[0.08em] text-center">
          <span className={`inline-block transition-[opacity,transform] duration-500 ${found.includes(i) ? "" : "scale-50 opacity-0"}`} aria-hidden={!found.includes(i)}>
            {found.includes(i) ? letter : "\u00a0"}
          </span>
        </span>
      ))}
    </p>
  );
}

export default function NordoestTv({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio<NordoestState>("nordoest", 600);
  const { unlock, bells } = useBells();
  const heard = useRef("");

  // Brings the phones to this game.
  useEffect(() => send({ type: "show" }), [send]);

  const phase = state?.phase;
  const picked = state?.picks.filter((pick) => pick !== null).length ?? 0;
  useEffect(() => {
    if (!phase) return;
    const sound = `${phase}${picked}`;
    const before = heard.current;
    heard.current = sound;
    if (!before || before === sound) return;
    if (phase === "done") bells(...SCALE);
    else if (phase === "reveal" && !before.startsWith("reveal")) bells(SCALE[0], SCALE[2], SCALE[3]);
    else if (phase === "choose" && picked > 0) bells(SCALE[picked]);
  }, [phase, picked, bells]);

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
            title="El Tió s'ha perdut"
            text="El Tió està perdut al bosc i ha de trobar la seva casa. Dirigeix-lo amb el bastó!"
            joined={state.joined}
            lanHost={lanHost}
            onStart={() => press("start")}
          />
        )}
      </TvFrame>
    );
  }

  const { step, left, limit, round } = state;
  const path = pathFor(round);
  const done = phase === "done";
  const walked = phase === "ready" ? 0 : phase === "choose" ? step : step + 1;

  return (
    <TvFrame waiting={false} offline={offline}>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.15fr] items-center gap-[4vw]">
        <div className="flex h-full min-h-0 items-center justify-center py-[2vh]">
          <FogMap path={path} walked={walked} pointing={phase === "reveal" ? path[step] : null} home={done} />
        </div>

        <div className="flex h-full min-h-0 flex-col justify-between gap-[2vh]">
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[3vh] text-center">
            {phase === "ready" && <p className="text-[min(6vw,11vh)]">Preparats...</p>}
            {phase === "choose" && (
              <>
                <p className="text-[min(1.8vw,3.3vh)] opacity-80">Cruïlla {step + 1} de {STEPS}</p>
                <p className="text-[min(4.6vw,8.4vh)] leading-tight">Cap on ha d&apos;anar el Tió?</p>
                <p className="text-[min(2vw,3.7vh)] opacity-80">Cada mòbil sap per on NO ha d&apos;anar. Parleu!</p>
              </>
            )}
            {phase === "reveal" && (
              <>
                <p className="text-[min(3vw,5.4vh)]">El camí era cap a</p>
                <p className="text-[min(9vw,16vh)] leading-none text-[#ffc53d]">{DIRECTIONS[path[step]]}</p>
              </>
            )}
            {done && <p className="text-[min(4.6vw,8.4vh)] leading-tight">El Tió ja és a casa!</p>}
            <Word found={LETTER_ORDER.slice(0, walked)} />
            {done && (
              <div className="flex items-center gap-[1.4vw]">
                <Link href={`/tio/${ROOM}/final`} className={BUTTON}>Resultats finals</Link>
                <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
                  Torna a jugar
                </button>
              </div>
            )}
          </div>

          {phase === "choose" && (
            <div className="h-[1.6vh] overflow-hidden rounded-full bg-black/30">
              <div
                key={step}
                className="h-full bg-[#ffc53d] transition-[width] duration-700 ease-linear"
                style={{ width: `${(left / limit) * 100}%` }}
              />
            </div>
          )}
          <PlayerChips
            points={state.points}
            solved={state.picks.map((pick) => pick !== null)}
            answering={phase === "choose"}
          />
          {!done && (
            <div className="flex justify-end gap-[1vw]">
              <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
                Torna als codis QR
              </button>
              <button
                type="button"
                className={QUIET_BUTTON}
                disabled={phase !== "choose"}
                onClick={() => send({ type: "skip", round, step })}
              >
                Salta
              </button>
            </div>
          )}
        </div>
      </div>
    </TvFrame>
  );
}
