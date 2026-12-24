import type { Look } from "@/lib/tio/dolents";

function Lumps({ y }: { y: number }) {
  return (
    <g fill="#1b1614" stroke="#4a403b" strokeWidth="3" strokeLinejoin="round">
      <path d={`M52 ${y}l10-26 26-8 20 16-4 22z`} />
      <path d={`M94 ${y}l4-34 28-10 24 20-6 26z`} />
    </g>
  );
}

/**
 * A parcel. The lies always show a little: coal in gift wrap has sooty
 * fingerprints and a lump peeking out; a present in black paper is clean
 * and wears a gold ribbon.
 */
export default function ParcelArt({ look, color }: { look: Look; color: string }) {
  if (look === "coal") {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
        <Lumps y={84} />
        <path d="M40 78h120l14 96c-42 18-106 18-148 0z" fill="#9b7b4f" stroke="#6b5130" strokeWidth="5" strokeLinejoin="round" />
        <path d="M36 78q64 18 128 0" fill="none" stroke="#6b5130" strokeWidth="9" strokeLinecap="round" />
        <path d="M66 112l10 50M134 112l-10 50" stroke="#6b5130" strokeWidth="4" opacity=".5" />
      </svg>
    );
  }
  const paper = look === "black" ? "#2a2523" : color;
  const ribbon = look === "black" ? "#ffc53d" : "#fff3dc";
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      {look === "fake" && (
        <path d="M128 70l8-20 22-4 10 24z" fill="#1b1614" stroke="#4a403b" strokeWidth="3" strokeLinejoin="round" />
      )}
      <rect x="32" y="84" width="136" height="92" rx="6" fill={paper} />
      <rect x="24" y="64" width="152" height="30" rx="6" fill={paper} stroke="rgba(0,0,0,.25)" strokeWidth="3" />
      <path d="M90 64h20v112H90z" fill={ribbon} />
      <path d="M100 62C60 62 58 26 78 28s22 34 22 34 2-32 22-34 18 34-22 34z" fill="none" stroke={ribbon} strokeWidth="11" strokeLinejoin="round" />
      {look === "fake" && (
        <g fill="#1b1614" opacity=".6">
          <ellipse cx="54" cy="142" rx="9" ry="12" transform="rotate(-20 54 142)" />
          <ellipse cx="70" cy="130" rx="7" ry="10" transform="rotate(-8 70 130)" />
          <ellipse cx="144" cy="158" rx="9" ry="7" />
        </g>
      )}
    </svg>
  );
}
