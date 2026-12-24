"use client";

import { useState } from "react";
import { ROOM } from "@/lib/tio/game";
import BottomBar, { BarButton } from "./BottomBar";
import Tio from "./Tio";
import Tutorial, { type TutorialId } from "./Tutorial";

/** Before a game: how it works, who is in, and the start button. */
export default function Lobby({
  title,
  text,
  tutorial,
  totals,
  here,
  back,
  onStart,
}: {
  title: string;
  text: string;
  tutorial: TutorialId;
  totals: number[];
  here: boolean[];
  /** The path of the screen before this one. */
  back: string;
  onStart: () => void;
}) {
  const [starting, setStarting] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-between">
      <Tio happy={false} className="absolute left-[2vw] top-[3vh] h-[14vh]" />
      <div className="text-center">
        <h1 className="text-[min(5.6vw,10vh)] leading-none">{title}</h1>
        <p className="mt-[1.2vh] text-[min(2vw,3.6vh)] leading-snug">
          {/* One sentence per line. */}
          {text.split(/(?<=[.?!]) /).map((sentence) => (
            <span key={sentence} className="block">{sentence}</span>
          ))}
        </p>
      </div>
      <Tutorial id={tutorial} />
      <BottomBar points={totals} here={here}>
        <BarButton href={`/tio/${ROOM}${back}`}>Enrere</BarButton>
        <BarButton
          main
          onClick={() => {
            setStarting(true);
            onStart();
          }}
        >
          {starting ? "Comencem..." : "Comença"}
        </BarButton>
      </BottomBar>
    </div>
  );
}
