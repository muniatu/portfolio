"use client";

import { useEffect, useRef } from "react";
import { gapAt, movePiece, pieceAt, spawnBunch, type Piece } from "@/lib/tio/field";
import { TORRONS_PER_ARENGADA } from "@/lib/tio/game";
import { playSound } from "./phone-sounds";

type Pop = { x: number; y: number; good: boolean; age: number };

/** After touching an arengada, the hand is slimy and taps do nothing. */
const SLIMY_SECONDS = 1.2;

const TORRO_COLORS = { fill: "#f6dfb0", edge: "#b9843f", nuts: "#a9652b" };
/** The blues of an arengada, for the ones dressed as a torró. */
const DISGUISE_COLORS = { fill: "#7fa3b8", edge: "#dcecf3", nuts: "#4f7489" };

function drawTorro(ctx: CanvasRenderingContext2D, r: number, colors = TORRO_COLORS) {
  ctx.fillStyle = colors.fill;
  ctx.strokeStyle = colors.edge;
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.roundRect(-r, -r * 0.62, r * 2, r * 1.24, r * 0.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = colors.nuts;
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

/** An arengada in the shape of a torró: blue, with its tail and an eye showing. */
function drawDisguised(ctx: CanvasRenderingContext2D, r: number) {
  ctx.fillStyle = "#7fa3b8";
  ctx.beginPath();
  ctx.moveTo(r * 0.9, 0);
  ctx.lineTo(r * 1.34, -r * 0.36);
  ctx.lineTo(r * 1.34, r * 0.36);
  ctx.closePath();
  ctx.fill();
  drawTorro(ctx, r, DISGUISE_COLORS);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-r * 0.66, r * 0.26, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#12222b";
  ctx.beginPath();
  ctx.arc(-r * 0.66, r * 0.26, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
}

/** Torrons and arengades fall; every tap on one is reported. Runs on the phone alone. */
export default function FallingField({
  perTorro,
  onTap,
}: {
  perTorro: number;
  onTap: (good: boolean) => void;
}) {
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
    let pieces: Piece[] = [];
    let pops: Pop[] = [];
    let elapsed = 0;
    let untilNext = 0;
    let slimy = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      radius = Math.max(44, Math.min(72, Math.min(width, height) * 0.14));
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
      slimy = Math.max(0, slimy - dt);

      if (untilNext <= 0) {
        untilNext = gapAt(elapsed);
        pieces.push(...spawnBunch(width, height, radius, elapsed));
      }

      ctx.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        movePiece(piece, dt);
        ctx.save();
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.tilt);
        // Turning over: narrows to an edge, then opens as an arengada.
        ctx.scale(Math.max(0.06, Math.abs(Math.cos(piece.turn * Math.PI))), 1);
        if (piece.disguised) drawDisguised(ctx, radius);
        else if (piece.kind === "torro") drawTorro(ctx, radius);
        else drawArengada(ctx, radius);
        ctx.restore();
      }
      pieces = pieces.filter((piece) => piece.y < height + radius * 1.5);

      ctx.textAlign = "center";
      if (slimy > 0) {
        ctx.fillStyle = "rgba(140, 35, 24, 0.55)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#fff3dc";
        ctx.font = `${getComputedStyle(canvas).fontWeight} ${width * 0.17}px ${getComputedStyle(canvas).fontFamily}`;
        ctx.fillText("Ecs!", width / 2, height / 2);
      }

      ctx.font = `700 ${radius * 0.7}px sans-serif`;
      for (const pop of pops) {
        pop.age += dt;
        ctx.globalAlpha = Math.max(0, 1 - pop.age / 0.6);
        ctx.fillStyle = pop.good ? "#ffe29a" : "#ffffff";
        const text = pop.good ? `+${perTorro}` : `−${perTorro * TORRONS_PER_ARENGADA}`;
        ctx.fillText(text, pop.x, pop.y - pop.age * 90);
      }
      ctx.globalAlpha = 1;
      pops = pops.filter((pop) => pop.age < 0.6);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    const tap = (event: PointerEvent) => {
      event.preventDefault();
      if (slimy > 0) return;
      const box = canvas.getBoundingClientRect();
      const hit = pieceAt(pieces, event.clientX - box.left, event.clientY - box.top, radius);
      if (hit < 0) return;
      const [piece] = pieces.splice(hit, 1);
      const good = piece.kind === "torro";
      if (!good) slimy = SLIMY_SECONDS;
      pops.push({ x: piece.x, y: piece.y, good, age: 0 });
      playSound(good ? "good" : "bad");
      navigator.vibrate?.(good ? 15 : [60, 40, 60]);
      onTapRef.current(good);
    };
    canvas.addEventListener("pointerdown", tap);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", tap);
    };
  }, [perTorro]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />;
}
