"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  PLAYERS, ROOM, SONG_WORDS, lettersOf, stackOf, type GameState,
} from "@/lib/tio/game";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import Lobby from "./Lobby";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";
import Verses from "./Verses";

function Stacks({ state }: { state: GameState }) {
  const counts = state.players.map(stackOf);
  // The tallest stack fills the space once it passes 40 torrons.
  const scale = Math.max(40, ...counts);
  return (
    <div className="grid h-full grid-cols-4 gap-[2vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div key={name} className="flex min-h-0 flex-col items-center">
          <div className="flex min-h-0 w-full flex-1 flex-col-reverse items-center">
            {Array.from({ length: counts[i] }, (_, n) => (
              <div
                key={n}
                className="w-[70%] shrink-0 rounded-[3px] border-b border-[#8a5429] bg-[#f6dfb0]"
                style={{ height: `${100 / scale}%`, transform: `translateX(${((n * 7) % 5) - 2}%)` }}
              />
            ))}
          </div>
          <div className="mt-[0.8vh] w-full rounded-md px-2 py-[0.6vh] text-center text-[min(1.7vw,3vh)] leading-tight" style={{ background: color, color: "#231108" }}>
            <span className="block truncate">{name}</span>
            <span className="tabular-nums">{counts[i] * state.perTorro}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TvScreen() {
  const { state, offline, send } = useTio<GameState>("bons", 600);
  const { unlock, bells } = useBells();
  const heard = useRef<number | null>(null);

  const letters = state ? lettersOf(state) : 0;
  const phase = state?.phase;

  // Brings the phones to this game.
  useEffect(() => send({ type: "show" }), [send]);

  useEffect(() => {
    if (!phase) return;
    const before = heard.current;
    heard.current = letters;
    if (before === null || before === letters) return;
    if (phase === "done") bells(...SCALE);
    else if (letters > before) bells(SCALE[letters % SCALE.length]);
  }, [letters, phase, bells]);

  function press(type: "start" | "reset") {
    if (!state) return;
    unlock();
    send({ type, round: state.round });
  }

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && phase === "lobby" && (
        <Lobby
          key={state.round}
          tutorial="canco"
          title="Caga Tió!"
          text="Toqueu els torrons i deixeu passar les arengades. Entre tots, acabeu la cançó."
          joined={state.players.map((p) => p.joined)}
          onStart={() => press("start")}
        />
      )}

      {state && phase !== "lobby" && (
        <>
          <Verses words={SONG_WORDS} letters={letters} className="text-[min(4.1vw,5.6vh)]" />
          <div className="mt-[2vh] grid min-h-0 flex-1 grid-cols-[1fr_2.4fr] grid-rows-[minmax(0,1fr)] gap-[4vw]">
            {/* The Tió gives way, so the buttons are always on screen. */}
            <div className="flex min-h-0 flex-col items-center justify-end gap-[1.6vh] *:shrink-0">
              <Tio happy={phase === "done"} className="max-h-[28vh] min-h-0 w-full flex-1 shrink!" />
              {phase === "done" && (
                <Link href={`/tio/${ROOM}/regals`} className={BUTTON}>
                  Següent joc
                </Link>
              )}
              <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
                {phase === "done" ? "Torna a jugar" : "Torna a començar"}
              </button>
            </div>
            <Stacks state={state} />
          </div>
        </>
      )}
    </TvFrame>
  );
}
