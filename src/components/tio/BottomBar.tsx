import Link from "next/link";
import { PLAYERS } from "@/lib/tio/game";

/** Names and buttons are all the same size. */
const BOX = "flex w-[10vw] flex-col items-center justify-center rounded-md border-2 px-[0.4vw] py-[0.5vh] text-center";
const FOCUS = "focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white";
const MAIN = "border-[#ffc53d] bg-[#ffc53d] text-[min(1.6vw,2.9vh)] text-[#231108]";
const QUIET = "border-current text-[min(1.3vw,2.4vh)] opacity-75 hover:opacity-100 focus-visible:opacity-100";

/** A button of the bar, or a link when it has somewhere to go. */
export function BarButton({ main = false, href, onClick, disabled, children }: {
  /** The one that moves the evening forward. */
  main?: boolean;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const look = `${BOX} ${FOCUS} transition-[transform,opacity] hover:scale-[1.03] active:scale-95 disabled:opacity-35 ${main ? MAIN : QUIET}`;
  if (href) return <Link href={href} className={look}>{children}</Link>;
  return <button type="button" className={look} onClick={onClick} disabled={disabled}>{children}</button>;
}

/** Before a game nobody has any. */
export const NO_POINTS = PLAYERS.map(() => 0);

/**
 * The bottom of every TV screen: everyone's points on the left, or that we
 * are still waiting for them, and the buttons on the right, the way forward always last.
 */
export default function BottomBar({ points, here, turn = null, children }: {
  points: number[];
  /** Whoever is not connected is only an outline. */
  here: boolean[];
  /** In games with turns, the player (1 to 4) who has it. */
  turn?: number | null;
  children: React.ReactNode;
}) {
  return (
    <div className="-mx-[4vw] -mb-[3vh] mt-[2vh] flex shrink-0 justify-between self-stretch bg-black/25 px-[2vw] py-[1.4vh] leading-tight">
      <div className="flex gap-[0.7vw] text-[min(1.3vw,2.4vh)]">
        {PLAYERS.map(({ name, color }, i) => (
          <p
            key={name}
            className={`${BOX} transition-colors duration-300 ${turn === i + 1 ? "outline-4 outline-[#fff3dc]" : ""}`}
            style={{ borderColor: color, background: here[i] ? color : "transparent", color: here[i] ? "#231108" : color }}
          >
            <span>{name}</span>
            <span className="text-[0.85em] tabular-nums">{here[i] ? `${points[i]} punts` : "Esperant..."}</span>
          </p>
        ))}
      </div>
      <div className="flex gap-[0.7vw]">{children}</div>
    </div>
  );
}
