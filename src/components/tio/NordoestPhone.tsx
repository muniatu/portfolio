"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";
import { NORDOEST_WORD, type NordoestAction, type NordoestState } from "@/lib/tio/nordoest";
import PathRunner from "./PathRunner";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { useTio } from "./use-tio";

const PLACES = ["El primer!", "El segon!", "El tercer!", "El quart!"];

export default function NordoestPhone({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  /** How far this Tió is, and in which round. */
  const mine = useRef({ round: -1, progress: 0 });
  const next = useCallback(
    (state: NordoestState): NordoestAction | null => {
      const { round, phase } = state;
      if (!state.joined[player - 1]) return { type: "join", round, player };
      const { progress } = mine.current;
      const news = mine.current.round === round && progress > state.progress[player - 1];
      return phase === "race" && news ? { type: "run", round, player, progress } : null;
    },
    [player],
  );
  const { state, offline, send } = useTio<NordoestState, NordoestAction>("nordoest", 600, next);

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  // Everyone sets off at the same moment, not when their phone next asks.
  const [off, setOff] = useState(-1);
  const ready = state?.phase === "ready";
  const round = state?.round ?? -1;
  const left = state?.left ?? 0;
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setOff(round), left);
    return () => clearTimeout(timer);
  }, [ready, round, left]);

  if (!state) {
    return (
      <PhoneFrame player={player} points={null} offline={offline}>
        <PhoneMessage><p className="text-2xl">Connectant...</p></PhoneMessage>
      </PhoneFrame>
    );
  }

  const { phase } = state;
  const place = state.places[player - 1];
  const racing = phase === "race" || (ready && off === round);

  return (
    <PhoneFrame player={player} points={null} offline={offline}>
      {racing && !place ? (
        <PathRunner
          key={round}
          from={state.progress[player - 1]}
          onMove={(progress) => {
            mine.current = { round, progress };
            if (progress === 100) send({ type: "run", round, player, progress });
          }}
        />
      ) : (
        <PhoneMessage>
          {phase === "lobby" && (
            <>
              <p className="text-4xl leading-tight">El Tió s&apos;ha perdut</p>
              <p className="text-2xl leading-snug">
                Porta el teu Tió a casa. Quan s&apos;escapi, pica&apos;l al cap i tornarà al camí.
              </p>
              <p className="text-xl leading-snug">
                Per darrere no, que corre més! I si va bé, deixa&apos;l tranquil. El primer que arriba guanya més punts!
              </p>
              <p className="text-lg opacity-75">Mira la tele, comencem de seguida.</p>
            </>
          )}
          {ready && <p className="text-4xl">Preparats...</p>}
          {phase === "race" && place && (
            <>
              <p className="text-3xl">Ja és a casa!</p>
              <p className="text-5xl text-[#ffc53d]">{PLACES[place - 1]}</p>
              <p className="text-2xl">{state.points[player - 1]} punts</p>
            </>
          )}
          {phase === "done" && (
            <>
              <p className="text-3xl">{place ? PLACES[place - 1] : "El teu Tió encara és al bosc"}</p>
              <p className="text-2xl">Has fet {state.points[player - 1]} punts</p>
              <p className="text-2xl">La casa era al</p>
              <p className="text-6xl tracking-wide text-[#ffc53d]">{NORDOEST_WORD}</p>
            </>
          )}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}
