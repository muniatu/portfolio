"use client";

import { useState } from "react";
import { DIRECTIONS } from "@/lib/tio/nordoest";

/** Where a direction sits around the circle, as a share of its box. */
const spot = (direction: number, radius: number) => {
  const angle = (direction * Math.PI) / 4;
  return { left: `${50 + Math.sin(angle) * radius}%`, top: `${50 - Math.cos(angle) * radius}%` };
};

/** The Tió's stick, pointing north at 0. */
export function Stick() {
  return (
    <svg viewBox="0 0 40 200" className="h-full" aria-hidden>
      <path d="M20 196C16 150 25 110 19 62L20 14" fill="none" stroke="#5a3417" strokeWidth="17" strokeLinecap="round" />
      <path d="M20 194C16 150 25 110 19 62L20 16" fill="none" stroke="#a9713c" strokeWidth="10" strokeLinecap="round" />
      <path d="M20 96l13-15M19 132l-12-12" stroke="#5a3417" strokeWidth="6" strokeLinecap="round" />
      <path d="M20 2 34 24H6z" fill="#ffc53d" />
    </svg>
  );
}

/**
 * Turn the stick to point the way, then send it. It skips the directions
 * this person already knows are wrong.
 */
export default function StickPicker({ wrong, onPick }: { wrong: number[]; onPick: (direction: number) => void }) {
  /** In eighths of a turn, and not wrapped, so it always turns the short way. */
  const [turn, setTurn] = useState<number | null>(null);
  const chosen = turn === null ? null : ((turn % 8) + 8) % 8;

  function point(direction: number) {
    if (wrong.includes(direction)) return;
    setTurn((old) => {
      const from = old ?? 0;
      const gap = (((direction - from) % 8) + 12) % 8 - 4;
      return from + gap;
    });
  }

  function follow(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.08) return;
    point((Math.round(Math.atan2(x, -y) / (Math.PI / 4)) + 8) % 8);
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative aspect-square w-full max-w-sm touch-none rounded-full bg-black/20"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
      >
        <div
          className={`pointer-events-none absolute inset-[24%] flex justify-center transition-[transform,opacity] duration-200 ease-out ${turn === null ? "opacity-50" : ""}`}
          style={{ transform: `rotate(${(turn ?? 0) * 45}deg)` }}
        >
          <Stick />
        </div>
        {DIRECTIONS.map((name, direction) => {
          const no = wrong.includes(direction);
          return (
            <button
              key={name}
              type="button"
              disabled={no}
              aria-pressed={chosen === direction}
              aria-label={no ? `${name}: per aquí no` : name}
              onClick={() => point(direction)}
              className={`absolute flex h-[21%] w-[21%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-3xl ${
                no
                  ? "bg-[#8c2318] text-[#fff3dc]"
                  : chosen === direction
                    ? "bg-[#ffc53d] text-[#231108]"
                    : "bg-[#fff3dc] text-[#231108]"
              }`}
              style={spot(direction, 39)}
            >
              {name}
              {no && (
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
                  <path d="M20 20 80 80" stroke="#fff3dc" strokeWidth="8" strokeLinecap="round" opacity=".75" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={chosen === null}
        onClick={() => chosen !== null && onPick(chosen)}
        className="h-16 w-full max-w-sm touch-manipulation rounded-lg bg-[#ffc53d] text-2xl text-[#231108] active:scale-[0.98] disabled:opacity-35"
      >
        {chosen === null ? "Gira el bastó" : `Cap allà: ${DIRECTIONS[chosen]}!`}
      </button>
    </div>
  );
}
