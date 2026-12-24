import type { SongChar } from "@/lib/tio/game";

/** A rhyme that fills in letter by letter. The hidden word at the end is gold. */
export default function Verses({
  words,
  letters,
  className,
}: {
  words: SongChar[][][];
  /** How many letters are showing. */
  letters: number;
  /** The text size. */
  className: string;
}) {
  return (
    <div className={`text-center leading-[1.22] ${className}`}>
      {words.map((line, l) => (
        <p key={l} className="flex justify-center gap-[0.32em]">
          {line.map((word, w) => (
            <span key={w} className="flex">
              {word.map(({ char, index, final }, c) => {
                // Punctuation appears with the letter before it.
                const place = index ?? word[c - 1]?.index ?? 0;
                const shown = place < letters;
                if (index === null) {
                  return <span key={c} className={shown ? "" : "opacity-0"}>{char}</span>;
                }
                return (
                  <span
                    key={c}
                    className={`relative inline-block min-w-[0.5em] text-center ${final ? "mx-[0.04em] uppercase text-[#ffc53d]" : ""}`}
                  >
                    <span className={`inline-block transition-[opacity,transform] duration-300 ${shown ? "" : "scale-50 opacity-0"}`} aria-hidden={!shown}>
                      {shown ? char : "n"}
                    </span>
                    {!shown && (
                      <span className={`absolute inset-x-[0.05em] bottom-[0.16em] h-[0.08em] rounded-full ${final ? "bg-[#ffc53d]" : "bg-current opacity-35"}`} />
                    )}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
