"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PLAYERS, ROOM } from "@/lib/tio/game";
import { HIDDEN, HINT_MS, MENU, ORDER, type TabernaState } from "@/lib/tio/taberna";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import Lobby from "./Lobby";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

/** The menu on the wall. Dishes appear in their place as they are played. */
function Menu({ found, latest }: { found: number[]; latest: number | null }) {
  return (
    <div className="flex h-full flex-col rounded-xl bg-[#fff3dc] px-[2.4vw] py-[2.4vh] text-[#231108]">
      <h2 className="text-center text-[min(2.6vw,4.8vh)]">La carta</h2>
      <ol className="mt-[1vh] flex flex-1 flex-col justify-evenly text-[min(3.4vw,6.2vh)] leading-none">
        {MENU.map(({ word }, i) => (
          <li key={word} className={`border-b-2 border-dotted border-[#8a5429]/50 pb-[0.6vh] ${latest === i ? "text-[#b3261e]" : ""}`}>
            {found.includes(i) ? (
              word
            ) : (
              <span className="opacity-0" aria-hidden>·</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Scores({ state }: { state: TabernaState }) {
  const answering = state.phase === "word" || state.phase === "hunt";
  return (
    <div className="grid grid-cols-4 gap-[1vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div
          key={name}
          className="rounded-md px-2 py-[0.8vh] text-center text-[min(1.6vw,2.9vh)] leading-tight"
          style={{ background: color, color: "#231108" }}
        >
          <span className="block truncate">{name}</span>
          <span className="block tabular-nums">{state.points[i]}</span>
          <span className="block">{answering ? (state.solved[i] ? "Fet!" : "...") : "\u00a0"}</span>
        </div>
      ))}
    </div>
  );
}

export default function TabernaTv({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio<TabernaState>("taberna", 600);
  const { unlock, bells } = useBells();
  const heard = useRef("");

  // Brings the phones to this game.
  useEffect(() => send({ type: "show" }), [send]);

  const phase = state?.phase;
  const solvers = state?.solved.filter(Boolean).length ?? 0;

  useEffect(() => {
    if (!phase) return;
    const sound = `${phase}${solvers}`;
    const before = heard.current;
    heard.current = sound;
    if (!before || before === sound) return;
    if (phase === "done") bells(...SCALE);
    else if (phase === "reveal" && !before.startsWith("reveal")) bells(SCALE[0], SCALE[2], SCALE[3]);
    else if ((phase === "word" || phase === "hunt") && solvers > 0) bells(SCALE[solvers]);
  }, [phase, solvers, bells]);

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
            title="L'àpat del Tió"
            text="Descobriu els set plats de la carta. Després, busqueu la paraula que amaguen."
            joined={state.joined}
            lanHost={lanHost}
            onStart={() => press("start")}
          />
        )}
      </TvFrame>
    );
  }

  const { step, left, limit } = state;
  const playing = phase === "word" || phase === "reveal";
  const shown = phase === "ready" ? 0 : phase === "word" ? step : step + 1;
  const hint = phase === "hunt" && limit - left >= HINT_MS;

  return (
    <TvFrame waiting={false} offline={offline}>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.15fr] gap-[4vw]">
        <Menu
          found={ORDER.slice(0, shown)}
          latest={phase === "reveal" ? ORDER[step] : null}
        />

        <div className="flex min-h-0 flex-col justify-between gap-[2vh]">
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[3vh] text-center">
            {phase === "ready" && <p className="text-[min(6vw,11vh)]">Preparats...</p>}
            {playing && (
              <>
                <p className="text-[min(1.8vw,3.3vh)] opacity-80">Plat {step + 1} de {ORDER.length}</p>
                <p className="text-[min(4vw,7.4vh)] leading-tight">{MENU[ORDER[step]].clue}</p>
                <p className="text-[min(4vw,7.4vh)] tracking-[0.12em] text-[#ffc53d]">
                  {phase === "reveal"
                    ? MENU[ORDER[step]].word
                    : [...MENU[ORDER[step]].word].map(() => "_").join(" ")}
                </p>
              </>
            )}
            {phase === "hunt" && (
              <>
                <p className="text-[min(4.6vw,8.4vh)] leading-tight">Trobeu la paraula amagada ordenant les lletres verticalment</p>
                <p className="min-h-[2.4em] text-[min(2.4vw,4.4vh)] text-[#ffc53d]">
                  {hint && "Pista: mireu com comença cada plat."}
                </p>
              </>
            )}
            {phase === "done" && (
              <>
                <Tio happy className="h-[24vh]" />
                <p className="text-[min(7vw,13vh)] leading-none text-[#ffc53d]">{HIDDEN}</p>
                <div className="flex items-center gap-[1.4vw]">
                  <Link href={`/tio/${ROOM}/regals`} className={BUTTON}>Següent joc</Link>
                  <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
                    Torna a jugar
                  </button>
                </div>
              </>
            )}
          </div>

          {(phase === "word" || phase === "hunt") && (
            <div className="h-[1.6vh] overflow-hidden rounded-full bg-black/30">
              <div
                key={step}
                className="h-full bg-[#ffc53d] transition-[width] duration-700 ease-linear"
                style={{ width: `${(left / limit) * 100}%` }}
              />
            </div>
          )}
          <Scores state={state} />
          {phase !== "done" && (
            <div className="flex justify-end gap-[1vw]">
              <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
                Torna als codis QR
              </button>
              <button
                type="button"
                className={QUIET_BUTTON}
                disabled={phase !== "word" && phase !== "hunt"}
                onClick={() => send({ type: "skip", round: state.round, step })}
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
