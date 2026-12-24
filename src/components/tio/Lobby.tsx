"use client";

import { useState } from "react";
import { PLAYERS } from "@/lib/tio/game";
import Tio from "./Tio";
import Tutorial, { type TutorialId } from "./Tutorial";

/** The names and the button in the bottom bar are all the same size. */
const BOX = "w-[10vw] rounded-md text-center text-[#231108]";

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
      <div className="-mx-[4vw] -mb-[3vh] flex shrink-0 justify-between self-stretch bg-black/25 px-[2vw] py-[1.6vh] leading-tight">
        <div className="flex gap-[0.7vw] text-[min(1.3vw,2.4vh)]">
          {PLAYERS.map(({ name, color }, i) => (
            <p
              key={name}
              className={`${BOX} py-[0.6vh] transition-opacity ${joined[i] ? "" : "opacity-40"}`}
              style={{ background: color }}
            >
              {name}
              <span className="block text-[0.85em]">{joined[i] ? "A punt!" : "Esperant..."}</span>
            </p>
          ))}
        </div>
        <button
          type="button"
          className={`${BOX} bg-[#ffc53d] text-[min(1.6vw,2.9vh)] transition-transform hover:scale-[1.03] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-95`}
          onClick={() => {
            setStarting(true);
            onStart();
          }}
        >
          {starting ? "Comencem..." : "Comença"}
        </button>
      </div>
    </div>
  );
}
