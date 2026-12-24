"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DOLENTS_WORD, addBatch, batchSize, emptyBatch, type DolentsAction, type DolentsState,
} from "@/lib/tio/dolents";
import { PLAYERS, type CurrentGame } from "@/lib/tio/game";
import PassTheCoal, { type Choice } from "./PassTheCoal";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { playSound } from "./phone-sounds";
import { useTio } from "./use-tio";

export default function RegalsPhone({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  /** Choices the server has not been told about yet, and their round. */
  const pending = useRef({ round: -1, batch: emptyBatch() });
  const thrown = useRef<{ round: number; at: number[] } | null>(null);
  const [notice, setNotice] = useState("");

  const next = useCallback(
    (state: DolentsState): DolentsAction | null => {
      const { round } = state;
      if (!state.players[player - 1].joined) return { type: "join", round, player };
      const { batch, round: from } = pending.current;
      pending.current = { round, batch: emptyBatch() };
      if (from !== round || state.phase !== "playing" || batchSize(batch) === 0) return null;
      return { type: "play", round, player, batch };
    },
    [player],
  );

  // A message that did not arrive goes back in the queue.
  const onFail = useCallback((action: DolentsAction) => {
    if (action.type !== "play" || action.round !== pending.current.round) return;
    pending.current.batch = addBatch(pending.current.batch, action.batch);
  }, []);

  const { state, offline } = useTio<DolentsState, DolentsAction>("dolents", 600, next, onFail);

  useEffect(() => {
    if (!state) return;
    onCurrent(state.current);
    // Who threw coal at me since the last answer?
    const at = state.players.map((other) => other.threw[player - 1]);
    const before = thrown.current;
    thrown.current = { round: state.round, at };
    if (!before || before.round !== state.round || state.phase !== "playing") return;
    const names = PLAYERS.filter((_, i) => at[i] > before.at[i]).map(({ name }) => name);
    if (names.length === 0) return;
    playSound("turn");
    setNotice(`Carbó de ${new Intl.ListFormat("ca").format(names)}!`);
  }, [state, player, onCurrent]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 1400);
    return () => clearTimeout(timer);
  }, [notice]);

  const round = state?.round ?? -1;
  const onChoice = useCallback(
    ({ coal, to }: Choice) => {
      if (pending.current.round !== round) pending.current = { round, batch: emptyBatch() };
      const { batch } = pending.current;
      if (to !== null) (coal ? batch.threw : batch.gave)[to - 1] += 1;
      else if (coal) batch.coal += 1;
      else batch.kept += 1;
    },
    [round],
  );

  const phase = state?.phase;
  const points = state?.points[player - 1] ?? 0;

  return (
    <PhoneFrame player={player} points={phase === "playing" ? points : null} offline={offline}>
      {phase === "playing" ? (
        <>
          <PassTheCoal key={round} player={player} onChoice={onChoice} />
          <p
            role="status"
            className={`pointer-events-none absolute inset-x-6 top-24 rounded-lg bg-[#1b1614] px-4 py-3 text-center text-xl transition-opacity duration-200 ${notice ? "" : "opacity-0"}`}
          >
            {notice || "\u00a0"}
          </p>
        </>
      ) : (
        <PhoneMessage>
          {phase === "lobby" && (
            <>
              <p className="text-4xl leading-tight">Regals i carbó</p>
              <p className="text-2xl leading-snug">
                Si és un regal, queda-te&apos;l. Si és carbó, tira&apos;l a algú abans que s&apos;acabi el temps!
              </p>
              <p className="text-xl leading-snug">Fixa-t&apos;hi bé: el paper enganya.</p>
              <p className="text-lg opacity-75">Mira la tele, comencem de seguida.</p>
            </>
          )}
          {phase === "done" && (
            <>
              <p className="text-2xl">La paraula és</p>
              <p className="text-6xl tracking-wide text-[#ffc53d]">{DOLENTS_WORD}</p>
              <p className="text-2xl">Has fet {points} punts</p>
            </>
          )}
          {!phase && <p className="text-2xl">Connectant...</p>}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}
