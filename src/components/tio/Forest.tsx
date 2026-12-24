import { memo } from "react";
import type { Runner } from "@/lib/tio/nordoest";
import Tio from "./Tio";

/** The view, in its own units, and where the Tió stands in it. */
const WIDTH = 300;
const HEIGHT = 400;
const FEET = 270;
/** Half the path, which is 1 for the rules. */
const HALF = 36;
/** How long the walk home is. */
const LENGTH = 2600;

/** The middle of the path at a distance from the start. The bends grow towards the house. */
const middle = (far: number) => {
  const bend = 36 + 20 * Math.max(0, Math.min(1, far / LENGTH));
  return WIDTH / 2 + bend * Math.sin(far / 70) + 8 * Math.sin(far / 37);
};
/** Where the Tió is on screen, for drawing him and for tapping him. */
export function tioAt({ progress, x }: Runner): [number, number] {
  const walked = (progress / 100) * LENGTH;
  return [Math.max(36, Math.min(WIDTH - 36, middle(walked) + x * HALF)), FEET];
}

/** The Tió's stick, held from below. */
export function Stick() {
  return (
    <g strokeLinecap="round" fill="none">
      <path d="M0 0C-3 26 5 48 0 78" stroke="#5a3417" strokeWidth="13" />
      <path d="M0 0C-3 26 5 48 0 78" stroke="#a9713c" strokeWidth="7" />
      <path d="M1 34l9-9M1 54l-8-8" stroke="#5a3417" strokeWidth="4" />
    </g>
  );
}

export function House() {
  return (
    <g>
      <path d="M-40 0h80v52h-80z" fill="#b3261e" />
      <path d="M-54 4 0-44 54 4z" fill="#231108" />
      <path d="M-10 18h20v34h-20z" fill="#ffc53d" />
    </g>
  );
}

const Tree = () => (
  <g>
    <path d="M-5 14h10v16h-10z" fill="#5a3417" />
    <path d="M-24 16 0-14 24 16zM-19-2 0-30 19-2z" fill="#0c2a21" />
  </g>
);

/** All the walk, drawn once: from well below the start to beyond the house. */
const STEPS = Array.from({ length: Math.ceil((LENGTH + 1050) / 10) }, (_, i) => i * 10 - 1000);
const PATH = STEPS.map((far) => `${middle(far).toFixed(1)},${-far}`).join(" ");
const TREES = Array.from({ length: Math.ceil((LENGTH + 2000) / 70) }, (_, n) => {
  const far = n * 70 - 1000;
  return { far, x: middle(far) + (n % 2 ? 1 : -1) * (94 + ((n * 37) % 22)) };
});

/** It never changes, so it only slides: nothing appears or disappears. */
const Woods = memo(function Woods() {
  return (
    <>
      <polyline points={PATH} fill="none" stroke="#a9713c" strokeWidth={HALF * 2 + 8} strokeLinejoin="round" />
      <polyline points={PATH} fill="none" stroke="#e2b274" strokeWidth={HALF * 2} strokeLinejoin="round" />
      {TREES.map(({ far, x }) => <g key={far} transform={`translate(${x} ${-far})`}><Tree /></g>)}
      <g transform={`translate(${middle(LENGTH + 60)} ${-LENGTH - 60})`}><House /></g>
    </>
  );
});

/** The woods from above, sliding down as the Tió walks up the path. */
export default function Forest({ tio, stick }: {
  tio: Runner;
  /** The last tap, for a moment. */
  stick: { x: number; y: number; id: number } | null;
}) {
  const walked = (tio.progress / 100) * LENGTH;
  const [x] = tioAt(tio);
  const facing = tio.veer || 1;
  // Little hops and wriggles, wilder while he escapes.
  const wild = tio.veer ? 1 : 0.5;
  const still = tio.stun > 0 || tio.progress >= 100;
  const hop = still ? 0 : -Math.abs(Math.sin(tio.age / (tio.veer ? 48 : 75))) * 13 * wild;
  const lean = still ? 0 : tio.veer * 12 + Math.sin(tio.age / 38) * 13 * wild;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="pointer-events-none h-full w-full overflow-visible" role="img" aria-label="El Tió al camí" data-veer={tio.veer}>
      <g transform={`translate(0 ${FEET + walked})`}><Woods /></g>
      <g transform={`translate(${x} ${FEET + hop}) rotate(${lean}) scale(${-facing} 1)`}>
        <Tio x={-42} y={-35} width={84} height={61} happy={tio.progress >= 100} />
      </g>
      {tio.stun > 0 && <text x={x} y={FEET - 52} textAnchor="middle" fontSize="26" fill="#fff3dc">Ai!</text>}
      {stick && (
        <g key={stick.id} transform={`translate(${stick.x} ${stick.y})`}>
          <g className="motion-safe:animate-[tio-stick_180ms_ease-out]" style={{ transform: "rotate(-38deg)" }}><Stick /></g>
        </g>
      )}
      <style>{"@keyframes tio-stick{from{transform:rotate(30deg)}to{transform:rotate(-38deg)}}"}</style>
    </svg>
  );
}
