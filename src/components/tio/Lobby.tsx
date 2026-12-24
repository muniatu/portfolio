"use client";

import { useState } from "react";
import { PLAYERS } from "@/lib/tio/game";
import { BUTTON } from "./buttons";
import Tio from "./Tio";
import Tutorial, { type TutorialId } from "./Tutorial";

/** Before a game: how it works, who is in, and the start button. */
export default function Lobby({
  title,
  text,
  tutorial,
  joined,
  onStart,
}: {
  title: string;
  text: string;
  tutorial: TutorialId;
  joined: boolean[];
  onStart: () => void;
}) {
  const [starting, setStarting] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-[1.6vh]">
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
      <div className="flex gap-[1vw] text-[min(1.6vw,2.9vh)] leading-tight">
        {PLAYERS.map(({ name, color }, i) => (
          <p
            key={name}
            className={`w-[13vw] rounded-md px-2 py-[0.7vh] text-center text-[#231108] transition-opacity ${joined[i] ? "" : "opacity-40"}`}
            style={{ background: color }}
          >
            {name}
            <span className="block text-[0.8em]">{joined[i] ? "A punt!" : "Esperant..."}</span>
          </p>
        ))}
      </div>
      <button
        type="button"
        className={BUTTON}
        onClick={() => {
          setStarting(true);
          onStart();
        }}
      >
        {starting ? "Comencem..." : "Comença"}
      </button>
    </div>
  );
}
