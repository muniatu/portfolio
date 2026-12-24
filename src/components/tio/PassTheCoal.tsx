"use client";

import { useEffect, useRef, useState } from "react";
import { nextParcel, timeFor } from "@/lib/tio/dolents";
import { PLAYERS } from "@/lib/tio/game";
import ParcelArt from "./ParcelArt";
import { playSound } from "./phone-sounds";

/** What was done with a parcel: kept it, or sent it to a player (1 to 4). */
export type Choice = { coal: boolean; to: number | null };

const QUICK = 220;
/** A mistake costs time as well as points. */
const SLOW = 1300;

/** One parcel after another, each with a little less time than the last. */
export default function PassTheCoal({ player, onChoice }: { player: number; onChoice: (choice: Choice) => void }) {
  const [turn, setTurn] = useState(() => ({ count: 0, parcel: nextParcel(0) }));
  const [result, setResult] = useState<{ good: boolean; text: string } | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const { count, parcel } = turn;

  function choose(to: number | null) {
    if (result) return;
    const { coal } = parcel;
    const good = coal === (to !== null);
    const text = good
      ? ""
      : coal
        ? "T'has quedat el carbó!"
        : `Has donat un regal a ${PLAYERS[(to ?? 1) - 1].name}!`;
    setResult({ good, text });
    playSound(good ? "good" : "bad");
    navigator.vibrate?.(good ? 15 : [60, 40, 60]);
    onChoice({ coal, to });
  }

  const tooSlow = useRef(() => {});
  useEffect(() => {
    tooSlow.current = () => {
      // Coal you do not get rid of is yours. A present just goes away.
      if (parcel.coal) choose(null);
      else {
        setResult({ good: false, text: "Massa lent! Adéu, regal." });
        playSound("bad");
      }
    };
  });

  // The clock for this parcel. It stops while the page is hidden.
  useEffect(() => {
    if (result) return;
    const clock = bar.current?.animate(
      [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration: timeFor(count), fill: "forwards" },
    );
    if (!clock) return;
    clock.onfinish = () => tooSlow.current();
    const pause = () => (document.hidden ? clock.pause() : clock.play());
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      clock.onfinish = null;
      clock.cancel();
    };
  }, [count, result]);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => {
      setTurn(({ count: before }) => ({ count: before + 1, parcel: nextParcel(before + 1) }));
      setResult(null);
    }, result.good ? QUICK : SLOW);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <div className={`flex min-h-0 flex-1 flex-col gap-3 px-4 pb-5 pt-3 transition-colors duration-150 ${result && !result.good ? "bg-[#8c2318]" : ""}`}>
      <div className="h-3 overflow-hidden rounded-full bg-black/30">
        <div ref={bar} className="h-full origin-left bg-[#ffc53d]" />
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div key={count} className={`aspect-square max-h-full w-[62%] transition-[opacity,transform] duration-200 ${result?.good ? "scale-50 opacity-0" : ""}`}>
          <ParcelArt look={parcel.look} color={parcel.color} />
        </div>
      </div>
      <p role="status" className="min-h-8 text-center text-2xl leading-tight">{result?.text}</p>
      <button
        type="button"
        onClick={() => choose(null)}
        className="h-20 touch-manipulation rounded-lg bg-[#fff3dc] text-3xl text-[#231108] active:scale-[0.98]"
      >
        Me&apos;l quedo!
      </button>
      <p className="text-center text-lg">Carbó? Tira&apos;l a...</p>
      <div className="grid grid-cols-3 gap-2">
        {PLAYERS.map(({ name, color }, i) =>
          i + 1 === player ? null : (
            <button
              key={name}
              type="button"
              onClick={() => choose(i + 1)}
              className="h-20 min-w-0 touch-manipulation truncate rounded-lg px-1 text-xl text-[#231108] active:scale-95"
              style={{ background: color }}
            >
              {name}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
