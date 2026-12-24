"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; depth: number; phase: number };

const FLAKES = 140;

/** Snow behind the TV screen. Near flakes are bigger, brighter and faster. */
export default function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Positions are fractions of the screen, so resizing keeps the snow spread out.
    const flakes: Flake[] = Array.from({ length: FLAKES }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: Math.random(),
      phase: Math.random() * Math.PI * 2,
    }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      const unit = height / 900;
      for (const { x, y, depth, phase } of flakes) {
        const sway = Math.sin(time * 0.7 + phase) * (8 + depth * 18) * unit;
        ctx.globalAlpha = 0.2 + depth * 0.45;
        ctx.beginPath();
        ctx.arc(x * width + sway, y * (height + 20) - 10, (1.5 + depth * 4) * unit, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const fall = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      for (const flake of flakes) {
        flake.y += dt * (0.04 + flake.depth * 0.09);
        if (flake.y > 1) {
          flake.y = 0;
          flake.x = Math.random();
        }
      }
      paint();
      frame = requestAnimationFrame(fall);
    };
    if (!still) frame = requestAnimationFrame(fall);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    />
  );
}
