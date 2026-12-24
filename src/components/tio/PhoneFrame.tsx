import { PLAYERS } from "@/lib/tio/game";

/** The strip with the player's name and points, and the game under it. */
export default function PhoneFrame({
  player,
  points,
  offline,
  children,
}: {
  player: number;
  /** Shown in the strip while playing. */
  points: number | null;
  offline: boolean;
  children: React.ReactNode;
}) {
  const { name, color } = PLAYERS[player - 1];
  return (
    <div className="relative flex h-[100svh] select-none flex-col overflow-hidden">
      <header className="flex items-center justify-between px-5 py-4 text-2xl" style={{ background: color, color: "#231108" }}>
        <span>{name}</span>
        {points !== null && <span className="tabular-nums">{points} punts</span>}
      </header>
      {children}
      {offline && (
        <p role="status" className="absolute inset-x-0 bottom-0 bg-[#8c2318] px-4 py-3 text-center text-lg">
          Sense connexió. Ho tornem a provar...
        </p>
      )}
    </div>
  );
}

/** Centred text for waiting and results. */
export function PhoneMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
      {children}
    </div>
  );
}
