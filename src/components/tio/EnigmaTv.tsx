"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  ENIGMA_QUESTION, ENIGMA_TITLE, LIVES, type EnigmaState,
} from "@/lib/tio/enigma";
import { PLAYERS, ROOM } from "@/lib/tio/game";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import HangmanWords, { Lives } from "./HangmanWords";
import PlayerChips from "./PlayerChips";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

/** The title card and its hangman. It starts by itself: everyone is already in. */
export default function EnigmaTv() {
  const { state, offline, send } = useTio<EnigmaState>("enigma", 600);
  const { unlock, bells } = useBells();
  const started = useRef(-1);
  const heard = useRef<string | null>(null);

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
  const guesses = state?.guesses;
  const last = guesses?.at(-1);
  const count = guesses?.length ?? 0;
  const hits = last?.hits ?? 0;
  useEffect(() => {
    if (!phase) return;
    const sound = `${phase === "done"}${count}`;
    const before = heard.current;
    heard.current = sound;
    if (before === null || before === sound) return;
    if (phase === "done") bells(...SCALE);
    else if (count > 0) bells(...(hits ? SCALE.slice(0, hits + 1) : [150]));
  }, [phase, count, hits, bells]);

  const done = phase === "done";
  let line = ENIGMA_QUESTION;
  if (done && state?.solved) line = "L'heu trobada!";
  else if (done) line = state?.lives === 0 ? "Us heu quedat sense torrons!" : "Era això!";
  else if (last) {
    const { name } = PLAYERS[last.player - 1];
    line = last.hits ? `${name}: la ${last.letter} hi és!` : `${name}: la ${last.letter} no hi és`;
  }

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-[2vh] text-center">
          <div className="flex items-center gap-[2.5vw]">
            <Tio happy={done && state.solved} className="h-[20vh]" />
            <div>
              <h1 className="text-[min(6.4vw,12vh)] leading-none text-[#ffc53d]">{ENIGMA_TITLE}</h1>
              <p className="mt-[1.4vh] text-[min(3.2vw,6vh)] leading-tight">{line}</p>
            </div>
          </div>
          <HangmanWords state={state} className="text-[min(6.6vw,13vh)]" />
          <Lives lives={state.lives} total={LIVES} className="h-[3.4vh] w-[5vw]" />
          <div className="flex w-full flex-col items-center gap-[2vh]">
            {done ? (
              <div className="flex items-center gap-[1.4vw]">
                <Link href={`/tio/${ROOM}/apat`} className={BUTTON}>Següent joc</Link>
                <button type="button" className={QUIET_BUTTON} onClick={() => send({ type: "reset", round: state.round })}>
                  Torna a jugar
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-[1.4vw]">
                <button
                  type="button"
                  className={QUIET_BUTTON}
                  disabled={state.turn === null}
                  onClick={() => send({ type: "pass", round: state.round, player: state.turn })}
                >
                  Passa el torn
                </button>
                <button type="button" className={QUIET_BUTTON} onClick={() => send({ type: "skip", round: state.round })}>
                  Mostra la resposta
                </button>
              </div>
            )}
            <PlayerChips points={state.points} turn={state.turn} />
          </div>
        </div>
      )}
    </TvFrame>
  );
}
