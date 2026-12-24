"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ALPHABET, ENIGMA_QUESTION, LIVES, PUZZLES, hitsOf,
  type EnigmaAction, type EnigmaId, type EnigmaState,
} from "@/lib/tio/enigma";
import { PLAYERS, type CurrentGame } from "@/lib/tio/game";
import HangmanWords, { Lives } from "./HangmanWords";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { playSound } from "./phone-sounds";
import { useTio } from "./use-tio";

export default function EnigmaPhone({
  id = "enigma",
  player,
  onCurrent,
}: {
  id?: EnigmaId;
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  const next = useCallback(
    (state: EnigmaState): EnigmaAction | null =>
      state.joined[player - 1] ? null : { type: "join", round: state.round, player },
    [player],
  );
  const { state, offline, send } = useTio<EnigmaState, EnigmaAction>(id, 600, next);
  /** The turn already used here, so a second tap does nothing. */
  const [used, setUsed] = useState("");

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  const myTurn = state?.phase === "guess" && state.turn === player;
  useEffect(() => {
    if (myTurn) playSound("turn");
  }, [myTurn]);

  if (!state || state.phase === "lobby" || state.phase === "ready") {
    return (
      <PhoneFrame player={player} points={null} offline={offline}>
        <PhoneMessage>
          <p className="text-4xl leading-tight text-[#ffc53d]">{PUZZLES[id].title}</p>
          <p className="text-2xl">{ENIGMA_QUESTION}</p>
          <p className="text-xl leading-snug">Trieu una lletra cadascú, per torns. Ajudeu-vos!</p>
        </PhoneMessage>
      </PhoneFrame>
    );
  }

  const { phase, guesses, round, turn } = state;
  const points = state.points[player - 1];
  if (phase === "done") {
    return (
      <PhoneFrame player={player} points={null} offline={offline}>
        <PhoneMessage>
          <p className="text-2xl">{state.solved ? "L'heu trobada!" : "Era..."}</p>
          <p className="text-5xl leading-tight text-[#ffc53d]">{PUZZLES[id].answer}</p>
          <p className="text-2xl">Has fet {points} punts</p>
        </PhoneMessage>
      </PhoneFrame>
    );
  }

  const key = `${round}:${guesses.length}`;
  const mine = turn === player;
  const last = guesses.at(-1);

  return (
    <PhoneFrame player={player} points={points} offline={offline}>
      <div className={`flex min-h-0 flex-1 flex-col justify-between gap-3 px-4 pb-4 pt-3 transition-colors ${mine ? "bg-[#1f5a48]" : ""}`}>
        {/* Three groups that share whatever height the letters leave. */}
        <div className="flex min-h-0 flex-1 flex-col justify-evenly text-center">
          <div>
            <p className="text-3xl leading-tight">
              {mine ? "Et toca! Tria una lletra" : turn ? `Tria ${PLAYERS[turn - 1].name}. Ajudeu!` : "Un moment..."}
            </p>
            <p role="status" className="min-h-7 text-lg">
              {last &&
                (last.hits
                  ? `${PLAYERS[last.player - 1].name}: la ${last.letter} hi és!`
                  : `${PLAYERS[last.player - 1].name}: la ${last.letter} no hi és`)}
            </p>
          </div>
          <HangmanWords id={id} state={state} className="text-[1.7rem]" />
          <Lives lives={state.lives} total={LIVES} className="h-8 w-auto" />
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {[...ALPHABET].map((letter) => {
            const tried = guesses.some((guess) => guess.letter === letter);
            const right = tried && hitsOf(id, letter) > 0;
            return (
              <button
                key={letter}
                type="button"
                disabled={!mine || tried || used === key}
                onClick={() => {
                  setUsed(key);
                  playSound(hitsOf(id, letter) ? "good" : "bad");
                  navigator.vibrate?.(20);
                  send({ type: "guess", round, player, letter });
                }}
                className={`h-13 touch-manipulation rounded-lg text-2xl active:scale-95 ${
                  right
                    ? "bg-[#ffc53d] text-[#231108]"
                    : tried
                      ? "bg-[#8c2318] line-through opacity-60"
                      : `bg-[#fff3dc] text-[#231108] ${mine ? "" : "opacity-45"}`
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>
    </PhoneFrame>
  );
}
