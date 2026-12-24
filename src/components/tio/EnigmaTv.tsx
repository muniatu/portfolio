"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ENIGMA_ANSWER, ENIGMA_HINT_MS, ENIGMA_MS, ENIGMA_QUESTION, ENIGMA_TITLE, type EnigmaState,
} from "@/lib/tio/enigma";
import { ROOM } from "@/lib/tio/game";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import PlayerChips from "./PlayerChips";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

/** The title card. It starts by itself: everyone is already in. */
export default function EnigmaTv() {
  const { state, offline, send } = useTio<EnigmaState>("enigma", 600);
  const { unlock, bells } = useBells();
  const started = useRef(-1);
  const heard = useRef("");

  // Brings the phones to this round.
  useEffect(() => {
    unlock();
    send({ type: "show" });
  }, [send, unlock]);

  // And once they are coming, opens it.
  useEffect(() => {
    if (state?.phase !== "lobby" || state.current !== "enigma" || started.current === state.round) return;
    started.current = state.round;
    send({ type: "start", round: state.round });
  }, [state, send]);

  const phase = state?.phase;
  const solvers = state?.solved.filter(Boolean).length ?? 0;
  useEffect(() => {
    if (!phase) return;
    const sound = `${phase}${solvers}`;
    const before = heard.current;
    heard.current = sound;
    if (!before || before === sound) return;
    if (phase === "done") bells(...SCALE);
    else if (phase === "guess" && solvers > 0) bells(SCALE[solvers]);
  }, [phase, solvers, bells]);

  const hint = phase === "guess" && ENIGMA_MS - (state?.left ?? 0) >= ENIGMA_HINT_MS;

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-[2vh] text-center">
          <Tio happy={phase === "done"} className="h-[24vh]" />
          <div>
            <h1 className="text-[min(9vw,17vh)] leading-none text-[#ffc53d]">{ENIGMA_TITLE}</h1>
            <p className="mt-[2.5vh] min-h-[1.2em] text-[min(5vw,9vh)] leading-tight">
              {phase === "done" ? ENIGMA_ANSWER : ENIGMA_QUESTION}
            </p>
            <p className="mt-[1.5vh] min-h-[1.3em] whitespace-pre text-[min(3vw,5.4vh)] tracking-[0.1em] opacity-80">
              {hint && ENIGMA_ANSWER.split(" ").map((word) => [...word].map(() => "_").join(" ")).join("     ")}
            </p>
          </div>
          <div className="flex w-full flex-col items-center gap-[2vh]">
            {phase === "done" ? (
              <div className="flex items-center gap-[1.4vw]">
                <Link href={`/tio/${ROOM}/apat`} className={BUTTON}>Següent joc</Link>
                <button type="button" className={QUIET_BUTTON} onClick={() => send({ type: "reset", round: state.round })}>
                  Torna a jugar
                </button>
              </div>
            ) : (
              <>
                <button type="button" className={QUIET_BUTTON} onClick={() => send({ type: "skip", round: state.round })}>
                  Mostra la resposta
                </button>
                <div className="h-[1.6vh] w-full overflow-hidden rounded-full bg-black/30">
                  <div
                    className="h-full bg-[#ffc53d] transition-[width] duration-700 ease-linear"
                    style={{ width: `${phase === "guess" ? (state.left / ENIGMA_MS) * 100 : 100}%` }}
                  />
                </div>
              </>
            )}
            <PlayerChips points={state.points} solved={state.solved} answering={phase === "guess"} />
          </div>
        </div>
      )}
    </TvFrame>
  );
}
