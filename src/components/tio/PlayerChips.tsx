import { PLAYERS } from "@/lib/tio/game";

/** Everyone's points, and who has already answered. */
export default function PlayerChips({
  points,
  solved,
  answering,
}: {
  points: number[];
  solved: boolean[];
  answering: boolean;
}) {
  return (
    <div className="grid w-full grid-cols-4 gap-[1vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div
          key={name}
          className="rounded-md px-2 py-[0.8vh] text-center text-[min(1.6vw,2.9vh)] leading-tight"
          style={{ background: color, color: "#231108" }}
        >
          <span className="block truncate">{name}</span>
          <span className="block tabular-nums">{points[i]}</span>
          <span className="block">{answering ? (solved[i] ? "Fet!" : "...") : "\u00a0"}</span>
        </div>
      ))}
    </div>
  );
}
