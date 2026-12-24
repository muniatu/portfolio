"use client";

import { useCallback, useEffect, useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";
import {
  DIRECTIONS, NORDOEST_WORD, STEPS, cluesFor, pathFor, type NordoestAction, type NordoestState,
} from "@/lib/tio/nordoest";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { playSound } from "./phone-sounds";
import StickPicker from "./StickPicker";
import { useTio } from "./use-tio";

export default function NordoestPhone({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  const next = useCallback(
    (state: NordoestState): NordoestAction | null =>
      state.joined[player - 1] ? null : { type: "join", round: state.round, player },
    [player],
  );
  const { state, offline, send } = useTio<NordoestState, NordoestAction>("nordoest", 600, next);
  /** The pick made here, so the phone does not wait for the server to say so. */
  const [sent, setSent] = useState({ key: "", direction: 0 });

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  // How this person's own choice turned out. No choice is a miss too.
  const outcome =
    state?.phase === "reveal"
      ? state.picks[player - 1] === pathFor(state.round)[state.step] ? "win" : "bad"
      : null;
  useEffect(() => {
    if (outcome) playSound(outcome);
  }, [outcome]);

  if (!state) {
    return (
      <PhoneFrame player={player} points={null} offline={offline}>
        <PhoneMessage><p className="text-2xl">Connectant...</p></PhoneMessage>
      </PhoneFrame>
    );
  }

  const { phase, step, round } = state;
  const key = `${round}:${step}`;
  const pick = state.picks[player - 1] ?? (sent.key === key ? sent.direction : null);
  const wrong = cluesFor(round, step, state.dealt)[player] ?? [];
  const right = pathFor(round)[step];
  const points = state.points[player - 1];

  return (
    <PhoneFrame player={player} points={phase === "lobby" || phase === "done" ? null : points} offline={offline}>
      {phase === "choose" && pick === null ? (
        <div className="flex flex-1 flex-col justify-center gap-4 px-5 pb-4">
          <p className="text-center text-2xl leading-snug">
            {wrong.length > 0
              ? "Tu saps que per les vermelles NO hi va. Pregunteu-vos què sap cadascú!"
              : "Tu no tens cap pista. Escolta els altres!"}
          </p>
          <StickPicker
            key={key}
            wrong={wrong}
            onPick={(direction) => {
              setSent({ key, direction });
              playSound("pick");
              navigator.vibrate?.(20);
              send({ type: "pick", round, player, step, direction });
            }}
          />
          <p className="text-center text-lg opacity-80">Només pots triar una vegada.</p>
        </div>
      ) : (
        <PhoneMessage>
          {phase === "lobby" && (
            <>
              <p className="text-4xl leading-tight">El Tió s&apos;ha perdut</p>
              <p className="text-2xl leading-snug">
                El Tió està perdut al bosc i ha de trobar la seva casa. Dirigeix-lo amb el bastó!
              </p>
              <p className="text-xl leading-snug">
                Cada mòbil sap per on NO ha d&apos;anar. Ajunteu les pistes... si us en refieu!
              </p>
              <p className="text-lg opacity-75">Mira la tele, comencem de seguida.</p>
            </>
          )}
          {phase === "ready" && <p className="text-4xl">Preparats...</p>}
          {phase === "choose" && pick !== null && (
            <>
              <p className="text-2xl">Has triat</p>
              <p className="text-7xl text-[#ffc53d]">{DIRECTIONS[pick]}</p>
              {wrong.length > 0 && (
                <p className="text-xl leading-snug">
                  Per aquí no: {wrong.map((d) => DIRECTIONS[d]).join(", ")}
                </p>
              )}
            </>
          )}
          {phase === "reveal" && (
            <>
              <p className="text-3xl">{pick === right ? "Molt bé!" : pick === null ? "Massa tard!" : "Per aquí no era!"}</p>
              <p className="text-7xl text-[#ffc53d]">{DIRECTIONS[right]}</p>
              <p className="text-xl">Cruïlla {step + 1} de {STEPS}</p>
            </>
          )}
          {phase === "done" && (
            <>
              <p className="text-2xl">La paraula és</p>
              <p className="text-6xl tracking-wide text-[#ffc53d]">{NORDOEST_WORD}</p>
              <p className="text-2xl">Has fet {points} punts</p>
            </>
          )}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}
