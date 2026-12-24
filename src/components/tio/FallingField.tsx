"use client";

import { useEffect, useRef } from "react";

type Item = {
  kind: "torro" | "arengada";
  x: number;
  y: number;
  speed: number;
  tilt: number;
};
type Pop = { x: number; y: number; good: boolean; age: number };

const ARENGADA_CHANCE = 0.42;
/** Pieces start slow and reach full speed after this many seconds. */
const RAMP_SECONDS = 75;

function drawTorro(ctx: CanvasRenderingContext2D, r: number) {
  ctx.fillStyle = "#f6dfb0";
  ctx.strokeStyle = "#b9843f";
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.roundRect(-r, -r * 0.62, r * 2, r * 1.24, r * 0.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#a9652b";
  for (const [x, y, a] of [[-0.6, -0.2, 0.5], [-0.1, 0.22, -0.4], [0.2, -0.28, 0.2], [0.62, 0.12, 0.9]]) {
    ctx.beginPath();
    ctx.ellipse(x * r, y * r, r * 0.2, r * 0.12, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawArengada(ctx: CanvasRenderingContext2D, r: number) {
  ctx.fillStyle = "#7fa3b8";
  ctx.strokeStyle = "#dcecf3";
  ctx.lineWidth = r * 0.1;
  ctx.beginPath();
  ctx.moveTo(r * 0.55, 0);
  ctx.lineTo(r * 1.2, -r * 0.5);
  ctx.lineTo(r * 1.2, r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, 0, r * 0.95, r * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#12222b";
  ctx.beginPath();
  ctx.arc(-r * 0.7, -r * 0.08, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

/** Torrons and arengades fall; every tap on one is reported. Runs on the phone alone. */
export default function FallingField({ onTap }: { onTap: (good: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onTapRef = useRef(onTap);
  useEffect(() => {
    onTapRef.current = onTap;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let radius = 0;
    let items: Item[] = [];
    let pops: Pop[] = [];
    let elapsed = 0;
    let untilNext = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      radius = Math.max(28, Math.min(44, Math.min(width, height) * 0.085));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (now: number) => {
      // Capped, so coming back to the page does not drop everything at once.
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      untilNext -= dt;
      const ramp = Math.min(1, elapsed / RAMP_SECONDS);

      if (untilNext <= 0) {
        untilNext = 0.8 - 0.3 * ramp;
        const margin = radius * 1.3;
        items.push({
          kind: Math.random() < ARENGADA_CHANCE ? "arengada" : "torro",
          x: margin + Math.random() * Math.max(0, width - margin * 2),
          y: -radius,
          speed: height * (0.28 + 0.27 * ramp) * (0.85 + Math.random() * 0.3),
          tilt: (Math.random() - 0.5) * 0.9,
        });
      }

      ctx.clearRect(0, 0, width, height);
      for (const item of items) {
        item.y += item.speed * dt;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.tilt);
        (item.kind === "torro" ? drawTorro : drawArengada)(ctx, radius);
        ctx.restore();
      }
      items = items.filter((item) => item.y < height + radius);

      ctx.textAlign = "center";
      ctx.font = `700 ${radius * 0.9}px sans-serif`;
      for (const pop of pops) {
        pop.age += dt;
        ctx.globalAlpha = Math.max(0, 1 - pop.age / 0.6);
        ctx.fillStyle = pop.good ? "#ffe29a" : "#ff8d82";
        ctx.fillText(pop.good ? "+5" : "−5", pop.x, pop.y - pop.age * 90);
      }
      ctx.globalAlpha = 1;
      pops = pops.filter((pop) => pop.age < 0.6);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    const tap = (event: PointerEvent) => {
      event.preventDefault();
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      // The nearest piece under the finger, with some slack for moving targets.
      let hit = -1;
      let best = radius * 1.45;
      items.forEach((item, i) => {
        const distance = Math.hypot(item.x - x, item.y - y);
        if (distance < best) {
          best = distance;
          hit = i;
        }
      });
      if (hit < 0) return;
      const [item] = items.splice(hit, 1);
      const good = item.kind === "torro";
      pops.push({ x: item.x, y: item.y, good, age: 0 });
      navigator.vibrate?.(good ? 15 : [60, 40, 60]);
      onTapRef.current(good);
    };
    canvas.addEventListener("pointerdown", tap);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", tap);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />;
}
