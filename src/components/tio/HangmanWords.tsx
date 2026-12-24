import { PUZZLES, type EnigmaId, type EnigmaState } from "@/lib/tio/enigma";
import Tio from "./Tio";

/** The blanks. Letters nobody found show in white once it is over. */
export default function HangmanWords({
  id,
  state,
  className,
}: {
  id: EnigmaId;
  state: EnigmaState;
  className: string;
}) {
  const found = new Set(state.guesses.map((guess) => guess.letter));
  return (
    <p className={`flex flex-wrap justify-center gap-x-[0.9em] gap-y-[0.35em] leading-none ${className}`}>
      {PUZZLES[id].answer.split(" ").map((word) => (
        <span key={word} className="flex gap-[0.14em]">
          {[...word].map((letter, i) => {
            const shown = found.has(letter) || state.phase === "done";
            return (
              <span key={i} className={`w-[0.78em] border-b-[0.07em] border-[#fff3dc] pb-[0.08em] text-center ${found.has(letter) ? "text-[#ffc53d]" : ""}`}>
                <span className={`inline-block transition-[opacity,transform] duration-500 ${shown ? "" : "scale-50 opacity-0"}`}>
                  {shown ? letter : "\u00a0"}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </p>
  );
}

/** One little Tió per life; one of them fades for every wrong letter. */
export function Lives({ lives, total, className }: { lives: number; total: number; className: string }) {
  return (
    <div className="flex justify-center gap-[0.6em]" role="img" aria-label={`${lives} vides`}>
      {Array.from({ length: total }, (_, i) => (
        <Tio
          key={i}
          happy={false}
          className={`transition-[opacity,scale,filter] duration-500 ${className} ${i < lives ? "" : "scale-75 opacity-25 grayscale"}`}
        />
      ))}
    </div>
  );
}
