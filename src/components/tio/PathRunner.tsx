"use client";

import { useEffect, useRef, useState } from "react";
import { hit, isOff, newRunner, run, type Runner } from "@/lib/tio/nordoest";
import Forest, { tioAt } from "./Forest";
import { playSound } from "./phone-sounds";

/** Generous: a fingertip is wide and he does not stand still. */
const REACH = 85;

function words(tio: Runner) {
  if (tio.progress >= 100) return "Ja és a casa!";
  if (tio.stun > 0) return "Ai! Si anava bé!";
  if (isOff(tio)) return "Fora del camí! Pica'l!";
  if (tio.veer) return "Ep, que s'escapa!";
  return "Molt bé, endavant!";
}

/** One person's Tió. It tells how far he is through `onMove`. */
export default function PathRunner({ from, onMove }: { from: number; onMove: (progress: number) => void }) {
  const [tio, setTio] = useState(() => newRunner(from));
  const [stick, setStick] = useState<{ x: number; y: number; id: number } | null>(null);
  const now = useRef(tio);
  const tell = useRef(onMove);

  useEffect(() => {
    tell.current = onMove;
  });

  useEffect(() => {
    let last = performance.now();
    let frame = requestAnimationFrame(function draw(time) {
      const before = now.current;
      // After a pause, such as a locked phone, he carries on from where he was.
      const next = run(before, Math.max(0, Math.min(100, time - last)));
      last = time;
      now.current = next;
      setTio(next);
      if (isOff(next) && !isOff(before)) navigator.vibrate?.(60);
      if (Math.floor(next.progress) !== Math.floor(before.progress)) tell.current(Math.floor(next.progress));
      if (next.progress < 100) frame = requestAnimationFrame(draw);
      else playSound("win");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!stick) return;
    const timer = setTimeout(() => setStick(null), 260);
    return () => clearTimeout(timer);
  }, [stick]);

  function strike(event: React.PointerEvent<HTMLDivElement>) {
    const matrix = event.currentTarget.querySelector("svg")?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    setStick({ x, y, id: event.timeStamp });
    const [tioX, tioY] = tioAt(now.current);
    if (Math.hypot(x - tioX, y - tioY) > REACH) return;
    const { tio: next, how } = hit(now.current);
    now.current = next;
    if (how === "none") return;
    playSound(how === "back" ? "pick" : "bad");
    navigator.vibrate?.(how === "back" ? 20 : 120);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className={`py-2 text-center text-2xl ${isOff(tio) ? "text-[#ffc53d]" : ""}`}>{words(tio)}</p>
      <div className="min-h-0 flex-1 touch-none overflow-hidden bg-[#1f5a48]" data-woods onPointerDown={strike}>
        <Forest tio={tio} stick={stick} />
      </div>
    </div>
  );
}
