"use client";

import { useEffect, useRef } from "react";
import {
  ENIGMA_QUESTION, LIVES, PUZZLES, type EnigmaId, type EnigmaState,
} from "@/lib/tio/enigma";
import { PLAYERS, ROOM } from "@/lib/tio/game";
import BottomBar, { BarButton } from "./BottomBar";
import HangmanWords, { Lives } from "./HangmanWords";
import Lobby from "./Lobby";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";

/** Where each hangman comes from and leads to. */
const NEXT = {
  enigma: { back: "/regals", path: "apat", label: "Següent" },
  enigma2: { back: "/cami", path: "final", label: "Resultats" },
};

/** The title card and its hangman. */
export default function EnigmaTv({ id }: { id: EnigmaId }) {
  const { state, offline, send } = useTio<EnigmaState>(id, 600);
  const { unlock, bells } = useBells();
  const heard = useRef<string | null>(null);

  // Brings the phones to this round.
  useEffect(() => send({ type: "show" }), [send]);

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
    else if (hits > 0) bells(...SCALE.slice(0, hits + 1));
  }, [phase, count, hits, bells]);

  const done = phase === "done";
  let line = ENIGMA_QUESTION;
  if (done && state?.solved) line = "L'heu trobada!";
  else if (done) line = state?.lives === 0 ? "Us heu quedat sense Tions!" : "Era això!";
  else if (last) {
    const { name } = PLAYERS[last.player - 1];
    line = last.hits ? `${name}: la ${last.letter} hi és!` : `${name}: la ${last.letter} no hi és`;
  }

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && phase === "lobby" && (
        <Lobby
          key={state.round}
          tutorial="enigma"
          title={PUZZLES[id].title}
          text={`${ENIGMA_QUESTION} Endevineu-ho lletra a lletra, entre tots.`}
          totals={state.totals}
          here={state.here}
          back={NEXT[id].back}
          onStart={() => {
            unlock();
            send({ type: "start", round: state.round });
          }}
        />
      )}
      {state && phase !== "lobby" && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-[2vh] text-center">
          <div className="flex items-center gap-[2.5vw]">
            <Tio happy={done && state.solved} className="h-[20vh]" />
            <div>
              <h1 className="text-[min(6.4vw,12vh)] leading-none text-[#ffc53d]">{PUZZLES[id].title}</h1>
              <p className="mt-[1.4vh] text-[min(3.2vw,6vh)] leading-tight">{line}</p>
            </div>
          </div>
          <HangmanWords id={id} state={state} className="text-[min(6.6vw,13vh)]" />
          <Lives lives={state.lives} total={LIVES} className="h-[7vh] w-auto" />
          <BottomBar
            points={state.totals}
            here={state.here}
            turn={state.turn}
          >
            {done ? (
              <>
                <BarButton onClick={() => send({ type: "reset", round: state.round })}>Torna a jugar</BarButton>
                <BarButton main href={`/tio/${ROOM}/${NEXT[id].path}`}>{NEXT[id].label}</BarButton>
              </>
            ) : (
              <>
                <BarButton onClick={() => send({ type: "reset", round: state.round })}>Torna a començar</BarButton>
                <BarButton
                  disabled={state.turn === null}
                  onClick={() => send({ type: "pass", round: state.round, player: state.turn })}
                >
                  Passa el torn
                </BarButton>
                <BarButton onClick={() => send({ type: "skip", round: state.round })}>Mostra la resposta</BarButton>
              </>
            )}
          </BottomBar>
        </div>
      )}
    </TvFrame>
  );
}
