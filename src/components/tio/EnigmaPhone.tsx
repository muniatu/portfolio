"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ENIGMA_ANSWER, ENIGMA_QUESTION, ENIGMA_TITLE, isEnigmaSolved, type EnigmaAction, type EnigmaState,
} from "@/lib/tio/enigma";
import type { CurrentGame } from "@/lib/tio/game";
import GuessForm from "./GuessForm";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { useTio } from "./use-tio";

export default function EnigmaPhone({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  const next = useCallback(
    (state: EnigmaState): EnigmaAction | null =>
      state.joined[player - 1] ? null : { type: "join", round: state.round, player },
    [player],
  );
  const { state, offline, send } = useTio<EnigmaState, EnigmaAction>("enigma", 700, next);
  /** The round just solved here, so the phone does not wait for the server to say so. */
  const [sent, setSent] = useState(-1);

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  const phase = state?.phase;
  const solved = state ? state.solved[player - 1] || sent === state.round : false;

  return (
    <PhoneFrame player={player} points={null} offline={offline}>
      {state && phase === "guess" && !solved ? (
        <GuessForm
          key={state.round}
          title={<><span className="text-[#ffc53d]">{ENIGMA_TITLE}</span><br />{ENIGMA_QUESTION}</>}
          wrongText="No és això. Torna-ho a provar!"
          isRight={isEnigmaSolved}
          onSolved={(answer) => {
            setSent(state.round);
            navigator.vibrate?.(30);
            send({ type: "solve", round: state.round, player, answer });
          }}
        />
      ) : (
        <PhoneMessage>
          {phase === "guess" && (
            <>
              <p className="text-5xl text-[#ffc53d]">Molt bé!</p>
              <p className="text-2xl">No ho diguis! Esperem els altres.</p>
            </>
          )}
          {state && phase === "done" && (
            <>
              <p className="text-2xl">{ENIGMA_TITLE} és una</p>
              <p className="text-5xl leading-tight text-[#ffc53d]">{ENIGMA_ANSWER}</p>
              <p className="text-2xl">Has fet {state.points[player - 1]} punts</p>
            </>
          )}
          {phase !== "guess" && phase !== "done" && <p className="text-2xl">Mira la tele...</p>}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}
