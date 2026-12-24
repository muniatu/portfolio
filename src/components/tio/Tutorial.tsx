"use client";

import { useEffect, useState } from "react";
import { PLAYERS } from "@/lib/tio/game";
import { DIRECTIONS } from "@/lib/tio/nordoest";
import { Stick } from "./StickPicker";

const BEAT_MS = 1500;
const CREAM = "#fff3dc";
const DARK = "#231108";
const GOLD = "#ffc53d";
const RED = "#8c2318";

/** Moves an SVG group. Without `ms` it jumps, which is how a loop restarts. */
const move = (x: number, y: number, ms = 0, more = "") => ({
  transform: `translate(${x}px, ${y}px) ${more}`,
  transition: ms ? `transform ${ms}ms ease-in-out, opacity 250ms` : "none",
});
const fade = (shown: boolean) => ({ opacity: shown ? 1 : 0, transition: "opacity 250ms" });

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <>
      <clipPath id="tutorial-screen"><rect x="146" y="6" width="108" height="188" rx="12" /></clipPath>
      <rect x="142" y="2" width="116" height="196" rx="16" fill={DARK} />
      <rect x="146" y="6" width="108" height="188" rx="12" fill="#1f5a48" />
      <g clipPath="url(#tutorial-screen)">{children}</g>
    </>
  );
}

/** The fingertip that taps. */
function Finger({ x, y, down }: { x: number; y: number; down: boolean }) {
  return (
    <g style={move(x, y, 400)}>
      <circle r={down ? 17 : 11} fill="none" stroke={CREAM} strokeWidth="3" style={{ ...fade(down), transition: "all 300ms" }} />
      <circle r="9" fill={CREAM} opacity="0.9" />
    </g>
  );
}

function Label({ x, y, size = 16, fill = CREAM, children }: {
  x: number; y: number; size?: number; fill?: string; children: React.ReactNode;
}) {
  return <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central">{children}</text>;
}

function Canco({ beat }: { beat: number }) {
  return (
    <Screen>
      <g style={{ ...move(200, beat === 0 ? -30 : 92, beat === 1 ? 1100 : 0), opacity: beat < 2 ? 1 : 0 }}>
        <rect x="-32" y="-20" width="64" height="40" rx="6" fill="#f6dfb0" stroke="#b9843f" strokeWidth="4" />
        {[[-18, -6], [-2, 7], [8, -8], [20, 5]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="4" fill="#a9652b" />)}
      </g>
      <g style={fade(beat === 2)}><Label x={200} y={70} size={30} fill={GOLD}>+5</Label></g>
      <g style={move(200, beat < 4 ? -30 : 235, beat === 4 ? 1400 : 0)}>
        <path d="M18 0 40-16v32z" fill="#7fa3b8" stroke="#dcecf3" strokeWidth="3" />
        <ellipse cx="-5" rx="31" ry="15" fill="#7fa3b8" stroke="#dcecf3" strokeWidth="3" />
        <circle cx="-23" cy="-3" r="3" fill="#12222b" />
      </g>
      <Finger x={beat < 3 ? 206 : 236} y={beat === 1 ? 118 : beat === 2 ? 98 : 160} down={beat === 2} />
    </Screen>
  );
}

function Regals({ beat }: { beat: number }) {
  const thrown = beat >= 4;
  return (
    <>
      <Screen>
        <rect x="156" y="124" width="88" height="26" rx="6" fill={beat === 1 ? GOLD : CREAM} />
        <Label x={200} y={137} size={13} fill={DARK}>Me&apos;l quedo!</Label>
        {[1, 2, 3].map((p) => <rect key={p} x={126 + p * 30} y="158" width="28" height="26" rx="5" fill={PLAYERS[p].color} />)}
        <g style={{ ...move(200, 66, 300, beat === 0 ? "scale(1)" : "scale(.2)"), opacity: beat === 0 ? 1 : 0 }}>
          <rect x="-30" y="-24" width="60" height="52" rx="4" fill="#b3261e" />
          <path d="M-6-24H6v52H-6zM-30-4h60v10h-60z" fill={GOLD} />
          <path d="M0-24C-30-50-26-20 0-24 26-20 30-50 0-24z" fill="none" stroke={GOLD} strokeWidth="6" />
        </g>
        <g style={fade(beat === 1)}><Label x={200} y={66} size={30} fill={GOLD}>+5</Label></g>
        <Finger x={beat < 2 ? 226 : 178} y={beat < 2 ? 142 : 176} down={beat === 1 || beat === 3} />
      </Screen>
      <g style={{ ...move(thrown ? 330 : 200, 66, beat === 4 ? 700 : 0, thrown ? "rotate(300deg)" : ""), opacity: beat >= 2 ? 1 : 0 }}>
        <path d="M-28 9-18-15 4-22l22 17-6 23-30 5z" fill="#1b1614" stroke="#8d7f77" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <rect x="290" y="92" width="80" height="44" rx="8" fill={PLAYERS[1].color} />
      <Label x={330} y={114} fill={DARK}>{beat >= 5 ? "−2" : PLAYERS[1].name}</Label>
    </>
  );
}

const WORD = "NEULA";
const PICKS = ["E", "X", "N"];

function Enigma({ beat }: { beat: number }) {
  const picked = PICKS.slice(0, beat);
  const turn = Math.min(beat, 3);
  return (
    <>
      {[...WORD].map((letter, i) => (
        <g key={letter}>
          <path d={`M${92 + i * 46} 74h36`} stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
          <g style={fade(picked.includes(letter))}><Label x={110 + i * 46} y={50} size={38} fill={GOLD}>{letter}</Label></g>
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={106 + i * 33} y="94" width="24" height="13" rx="3" fill="#f6dfb0" style={{ opacity: i === 5 && beat >= 2 ? 0.2 : 1, transition: "opacity 300ms" }} />
      ))}
      {PLAYERS.map(({ name, color }, i) => (
        <g key={name} style={{ opacity: i === turn ? 1 : 0.45, transition: "opacity 300ms" }}>
          <rect x={16 + i * 94} y="154" width="86" height="30" rx="7" fill={color} />
          <Label x={59 + i * 94} y={169} size={15} fill={DARK}>{name}</Label>
        </g>
      ))}
      {PICKS.map((letter, i) => (
        <g key={letter} style={fade(beat === i)}>
          <circle cx={59 + i * 94} cy="132" r="17" fill={CREAM} />
          <Label x={59 + i * 94} y={132} size={21} fill={DARK}>{letter}</Label>
        </g>
      ))}
    </>
  );
}

const TILES = ["M", "A", "S", "P", "O", "R"];
const DISH = [3, 4, 0, 1];

function Apat({ beat }: { beat: number }) {
  const chosen = DISH.slice(0, beat);
  const next = DISH[beat];
  const tile = (i: number): [number, number] => [164 + (i % 3) * 36, 122 + Math.floor(i / 3) * 38];
  return (
    <Screen>
      <Label x={200} y={26} size={12}>Fruita vermella</Label>
      {DISH.map((from, i) => (
        <g key={from}>
          <path d={`M${157 + i * 23} 78h17`} stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
          <g style={fade(i < beat)}><Label x={165.5 + i * 23} y={62} size={22} fill={GOLD}>{TILES[from]}</Label></g>
        </g>
      ))}
      {TILES.map((letter, i) => {
        const [x, y] = tile(i);
        return (
          <g key={letter} style={{ opacity: chosen.includes(i) ? 0.2 : 1, transition: "opacity 250ms" }}>
            <rect x={x - 15} y={y - 15} width="30" height="30" rx="5" fill="#f6dfb0" />
            <Label x={x} y={y} size={18} fill={DARK}>{letter}</Label>
          </g>
        );
      })}
      {next !== undefined && <Finger x={tile(next)[0] + 13} y={tile(next)[1] + 15} down={false} />}
    </Screen>
  );
}

/** Who rules out what; only south-east is left. */
const CLUES = [[0, 4], [2, 7], [1, 6], [5]];

function Cami({ beat }: { beat: number }) {
  const wrong = CLUES.slice(0, beat + 1).flat();
  const pointing = beat >= 4;
  return (
    <>
      {PLAYERS.map(({ name, color }, i) => (
        <g key={name} style={{ opacity: beat >= i ? 1 : 0.3, transition: "opacity 300ms" }}>
          <rect x="4" y={12 + i * 46} width="150" height="36" rx="8" fill={color} />
          <Label x={79} y={30 + i * 46} size={14} fill={DARK}>
            {name}: {CLUES[i].map((d) => DIRECTIONS[d]).join(", ")} no
          </Label>
        </g>
      ))}
      <circle cx="292" cy="100" r="98" fill="rgba(0,0,0,.2)" />
      <g style={{ transform: `translate(292px, 100px) rotate(${pointing ? 135 : 0}deg)`, transition: "transform 600ms ease-out" }}>
        <svg x="-11" y="-55" width="22" height="110" viewBox="0 0 40 200"><Stick /></svg>
      </g>
      {DIRECTIONS.map((name, d) => {
        const x = 292 + Math.sin((d * Math.PI) / 4) * 77;
        const y = 100 - Math.cos((d * Math.PI) / 4) * 77;
        const no = wrong.includes(d);
        const yes = pointing && !no;
        return (
          <g key={name}>
            <circle cx={x} cy={y} r="18" fill={no ? RED : yes ? GOLD : CREAM} style={{ transition: "fill 300ms" }} />
            <Label x={x} y={y} size={15} fill={no ? CREAM : DARK}>{name}</Label>
          </g>
        );
      })}
    </>
  );
}

/** Each demo and what it says at every beat. */
const TUTORIALS = {
  canco: { Art: Canco, says: [...Array(3).fill("Toca els torrons!"), ...Array(2).fill("Deixa passar les arengades")] },
  regals: { Art: Regals, says: [...Array(2).fill("Un regal? Me'l quedo!"), ...Array(4).fill("Carbó? Tira'l a algú, de pressa!")] },
  enigma: { Art: Enigma, says: ["Una lletra cadascú, per torns", "Una lletra cadascú, per torns", "Si no hi és, perdeu un torró", "Ajudeu-vos entre tots!"] },
  apat: { Art: Apat, says: [...Array(3).fill("Llegeix la pista i escriu el plat"), ...Array(3).fill("Compte, sobren lletres!")] },
  cami: { Art: Cami, says: [...Array(2).fill("Cada mòbil sap per on NO"), ...Array(2).fill("Ajunteu totes les pistes"), ...Array(2).fill("Gireu el bastó cap on queda!")] },
};
export type TutorialId = keyof typeof TUTORIALS;

/** A small looping demo. The words beside it say the same to everyone. */
export default function Tutorial({ id }: { id: TutorialId }) {
  const [beat, setBeat] = useState(0);
  const { Art, says } = TUTORIALS[id];

  useEffect(() => {
    const timer = setInterval(() => setBeat((b) => (b + 1) % says.length), BEAT_MS);
    return () => clearInterval(timer);
  }, [says.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-[1vh]" aria-hidden data-tutorial>
      <svg viewBox="0 0 400 200" className="min-h-0 w-[min(80vw,84vh)] flex-1">
        <Art beat={beat} />
      </svg>
      <p className="text-[min(2.4vw,4.2vh)] leading-tight text-[#ffc53d]">{says[beat]}</p>
    </div>
  );
}
