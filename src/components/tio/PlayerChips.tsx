import { PLAYERS } from "@/lib/tio/game";

/** Everyone's points, and who has already answered, or whose turn it is. */
export default function PlayerChips({
  points,
  solved,
  answering = false,
  turn = null,
}: {
  points: number[];
  solved?: boolean[];
  answering?: boolean;
  /** In games with turns, the player (1 to 4) who has it. */
  turn?: number | null;
}) {
  return (
    <div className="grid w-full grid-cols-4 gap-[1vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div
          key={name}
          className={`rounded-md px-2 py-[0.8vh] text-center text-[min(1.6vw,2.9vh)] leading-tight transition-opacity duration-300 ${turn !== null && turn !== i + 1 ? "opacity-50" : ""}`}
          style={{ background: color, color: "#231108" }}
        >
          <span className="block truncate">{name}</span>
          <span className="block tabular-nums">{points[i]}</span>
          <span className="block">{answering ? (solved?.[i] ? "Fet!" : "...") : turn === i + 1 ? "Tria lletra" : "\u00a0"}</span>
        </div>
      ))}
    </div>
  );
}
