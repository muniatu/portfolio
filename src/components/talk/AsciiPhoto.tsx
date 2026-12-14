"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * A photo that turns into ASCII art on hover.
 *
 * The ASCII version is drawn once per size: the photo is sampled one value
 * per character cell, contrast-stretched and dithered (Bayer 4×4), then
 * each cell gets a character from light to dense. On hover the cells flip
 * from photo to character in a wave that starts where the pointer came in,
 * and flip back the same way when it leaves.
 */

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Characters from lightest to densest. The first should be a space. */
  characters?: string;
  /** Text rows from top to bottom of the image. */
  rows?: number;
  background?: string;
  ink?: string;
  /** Seconds for the wave to cross the whole picture. */
  duration?: number;
};

const CELL_ASPECT = 0.6; // monospace width / height
const SHARPEN = 1.4;
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

type Layers = {
  photo: HTMLCanvasElement;
  ascii: HTMLCanvasElement;
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  order: Float32Array;
};

export default function AsciiPhoto({
  src,
  alt,
  className = "",
  characters = " .,:-=+*#%@",
  rows = 92,
  background = "#e9e9e9",
  ink = "#0d0d0d",
  duration = 0.7,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const layers = useRef<Layers | null>(null);
  const progress = useRef(0);
  const target = useRef(0);
  const raf = useRef(0);
  const last = useRef(0);

  const draw = useCallback(() => {
    const c = canvas.current;
    const l = layers.current;
    if (!c || !l) return;
    const ctx = c.getContext("2d")!;
    const p = progress.current;
    if (p >= 1) {
      ctx.drawImage(l.ascii, 0, 0);
      return;
    }
    ctx.drawImage(l.photo, 0, 0);
    if (p <= 0) return;
    for (let r = 0; r < l.rows; r++) {
      for (let col = 0; col < l.cols; col++) {
        if (l.order[r * l.cols + col] >= p) continue;
        const x = col * l.cw;
        const y = r * l.ch;
        ctx.drawImage(l.ascii, x, y, l.cw, l.ch, x, y, l.cw, l.ch);
      }
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      const dt = last.current ? (now - last.current) / 1000 : 0;
      last.current = now;
      const step = dt / duration;
      const p = progress.current;
      progress.current =
        target.current > p ? Math.min(1, p + step) : Math.max(0, p - step);
      draw();
      if (progress.current !== target.current) {
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = 0;
      }
    },
    [draw, duration],
  );

  const animateTo = useCallback(
    (to: 0 | 1) => {
      target.current = to;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        progress.current = to;
        draw();
        return;
      }
      if (!raf.current) {
        last.current = 0;
        raf.current = requestAnimationFrame(tick);
      }
    },
    [draw, tick],
  );

  /** The wave starts at (fx, fy), as fractions of the picture. */
  const setOrigin = useCallback((fx: number, fy: number) => {
    const l = layers.current;
    if (!l) return;
    const w = l.cols * l.cw;
    const h = l.rows * l.ch;
    const ox = fx * w;
    const oy = fy * h;
    const far = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(w - ox, oy),
      Math.hypot(ox, h - oy),
      Math.hypot(w - ox, h - oy),
    );
    for (let r = 0; r < l.rows; r++) {
      for (let col = 0; col < l.cols; col++) {
        const d = Math.hypot((col + 0.5) * l.cw - ox, (r + 0.5) * l.ch - oy) / far;
        // A little noise so the front reads as characters, not a circle.
        l.order[r * l.cols + col] = d * 0.85 + Math.random() * 0.15;
      }
    }
  }, []);

  const build = useCallback(() => {
    const el = wrap.current;
    const c = canvas.current;
    const image = img.current;
    if (!el || !c || !image) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(el.clientWidth * dpr);
    const H = Math.round(el.clientHeight * dpr);
    if (!W || !H) return;
    c.width = W;
    c.height = H;

    // Cover-fit the photo into the box.
    const scale = Math.max(W / image.naturalWidth, H / image.naturalHeight);
    const dw = image.naturalWidth * scale;
    const dh = image.naturalHeight * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;

    const photo = document.createElement("canvas");
    photo.width = W;
    photo.height = H;
    photo.getContext("2d")!.drawImage(image, dx, dy, dw, dh);

    const ch = H / rows;
    const cw = ch * CELL_ASPECT;
    const cols = Math.ceil(W / cw);

    // One sample per cell.
    const sample = document.createElement("canvas");
    sample.width = cols;
    sample.height = rows;
    const sctx = sample.getContext("2d", { willReadFrequently: true })!;
    sctx.drawImage(image, (dx * cols) / W, (dy * rows) / H, (dw * cols) / W, (dh * rows) / H);
    const data = sctx.getImageData(0, 0, cols, rows).data;
    const raw = new Float32Array(cols * rows);
    for (let i = 0; i < raw.length; i++) {
      raw[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    }
    // Sharpen at the cell level (unsharp mask over a 5×5 neighbourhood):
    // skin and wall are close greys, and edges are what make a face read
    // once it is reduced to characters.
    const lum = new Float32Array(raw.length);
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        let sum = 0;
        let count = 0;
        for (let y = Math.max(0, r - 2); y <= Math.min(rows - 1, r + 2); y++) {
          for (let x = Math.max(0, col - 2); x <= Math.min(cols - 1, col + 2); x++) {
            sum += raw[y * cols + x];
            count++;
          }
        }
        const v = raw[r * cols + col];
        lum[r * cols + col] = v + SHARPEN * (v - sum / count);
      }
    }
    // Stretch contrast between the 2nd and 98th percentiles, so the wall
    // and the white T-shirt read as paper and the beard as solid ink.
    const sorted = Array.from(lum).sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.02)];
    const hi = sorted[Math.floor(sorted.length * 0.98)];
    const span = Math.max(0.05, hi - lo);

    const chars = [...characters];
    const n = chars.length;
    const ascii = document.createElement("canvas");
    ascii.width = W;
    ascii.height = H;
    const actx = ascii.getContext("2d")!;
    actx.fillStyle = background;
    actx.fillRect(0, 0, W, H);
    actx.fillStyle = ink;
    actx.font = `700 ${ch * 0.95}px Menlo, Consolas, "DejaVu Sans Mono", monospace`;
    actx.textAlign = "center";
    actx.textBaseline = "middle";
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const l = Math.min(1, Math.max(0, (lum[r * cols + col] - lo) / span));
        let density = Math.pow(1 - l, 1.15);
        density += (BAYER4[(r % 4) * 4 + (col % 4)] / 16 - 0.5) / n;
        const idx = Math.max(0, Math.min(n - 1, Math.round(density * (n - 1))));
        if (idx === 0) continue;
        actx.fillText(chars[idx], (col + 0.5) * cw, (r + 0.5) * ch);
      }
    }

    layers.current = { photo, ascii, cols, rows, cw, ch, order: new Float32Array(cols * rows) };
    setOrigin(0.5, 0.5);
    draw();
  }, [background, characters, draw, ink, rows, setOrigin]);

  useEffect(() => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    let cancelled = false;
    image.onload = () => {
      if (cancelled) return;
      img.current = image;
      build();
      canvas.current?.classList.remove("opacity-0");
    };
    const ro = new ResizeObserver(() => build());
    if (wrap.current) ro.observe(wrap.current);
    return () => {
      cancelled = true;
      ro.disconnect();
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [src, build]);

  const fromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
  };

  return (
    <div
      ref={wrap}
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden ${className}`}
      onPointerEnter={(e) => {
        // Start a new wave only from rest; mid-way, just change direction.
        if (progress.current === 0) setOrigin(...fromPointer(e));
        animateTo(1);
      }}
      onPointerLeave={() => animateTo(0)}
    >
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
      />
    </div>
  );
}
