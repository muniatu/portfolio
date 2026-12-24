"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FINAL_WORD, MAX_BATCH, PLAYERS, TOTAL_LETTERS,
  lettersOf, stackOf, type Action, type CurrentGame, type GameState,
} from "@/lib/tio/game";
import FallingField from "./FallingField";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { useTio } from "./use-tio";

const NONE = { good: 0, bad: 0 };

/** One person's phone: wait, tap torrons, see the word. */
export default function PhoneGame({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  const { color } = PLAYERS[player - 1];
  /** Taps the server has not been told about yet, and the round they belong to. */
  const pending = useRef({ round: -1, ...NONE });
  /** Everything tapped since the page opened, for an instant score. */
  const [tally, setTally] = useState({ round: -1, baseGood: 0, baseBad: 0, ...NONE });

  const next = useCallback(
    (state: GameState): Action | null => {
      const { round } = state;
      if (!state.players[player - 1].joined) return { type: "join", round, player };
      const taps = pending.current;
      if (taps.round !== round || state.phase !== "playing") {
        pending.current = { round, ...NONE };
        return null;
      }
      const good = Math.min(taps.good, MAX_BATCH);
      const bad = Math.min(taps.bad, MAX_BATCH);
      if (!good && !bad) return null;
      pending.current = { round, good: taps.good - good, bad: taps.bad - bad };
      return { type: "catch", round, player, good, bad };
    },
    [player],
  );

  // A message that did not arrive goes back in the queue.
  const onFail = useCallback((action: Action) => {
    if (action.type !== "catch" || action.round !== pending.current.round) return;
    pending.current.good += action.good;
    pending.current.bad += action.bad;
  }, []);

  const { state, offline } = useTio<GameState, Action>("bons", 700, next, onFail);

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  // A new round, or a reloaded page, starts from what the server knows.
  if (state && tally.round !== state.round) {
    const { good, bad } = state.players[player - 1];
    setTally({ round: state.round, baseGood: good, baseBad: bad, ...NONE });
  }

  const round = state?.round ?? -1;
  const onTap = useCallback(
    (good: boolean) => {
      const key = good ? "good" : "bad";
      if (pending.current.round !== round) pending.current = { round, ...NONE };
      pending.current[key] += 1;
      setTally((t) => ({ ...t, [key]: t[key] + 1 }));
    },
    [round],
  );

  const phase = state?.phase;
  const points =
    stackOf({ good: tally.baseGood + tally.good, bad: tally.baseBad + tally.bad }) *
    (state?.perTorro ?? 0);
  // The final score is the server's: taps after the last letter do not count.
  const finalPoints = state ? stackOf(state.players[player - 1]) * state.perTorro : 0;

  return (
    <PhoneFrame player={player} points={phase === "playing" ? points : null} offline={offline}>
      {phase === "playing" && state ? (
        <>
          <div className="h-2 bg-black/30">
            <div
              className="h-full transition-[width] duration-500"
              style={{ width: `${(lettersOf(state) / TOTAL_LETTERS) * 100}%`, background: color }}
            />
          </div>
          <div className="relative flex-1">
            <FallingField key={round} perTorro={state.perTorro} onTap={onTap} />
          </div>
        </>
      ) : (
        <PhoneMessage>
          {phase === "done" ? (
            <>
              <p className="text-2xl">La paraula és</p>
              <p className="text-7xl tracking-wide text-[#ffc53d]">{FINAL_WORD}</p>
              <p className="text-2xl">Has fet {finalPoints} punts</p>
            </>
          ) : phase === "lobby" ? (
            <>
              <p className="text-4xl leading-tight">Toca els torrons!</p>
              <p className="text-2xl leading-snug">
                Si toques una arengada, perds el doble. I vigila: alguns torrons es giren, i algunes arengades van disfressades!
              </p>
              <p className="text-lg opacity-75">Mira la tele, comencem de seguida.</p>
            </>
          ) : (
            <p className="text-2xl">Connectant...</p>
          )}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}
