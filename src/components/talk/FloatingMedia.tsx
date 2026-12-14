"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

export type FloatItem = {
  /** GIF, image, or a short .mp4/.webm loop. */
  src: string;
  alt: string;
  /** Card's top-left corner, as a share of the slide (e.g. "6%"). */
  left: string;
  top: string;
  /** Card width, e.g. "15vw". */
  width: string;
  /** Width / height. Defaults to 4/3. */
  aspect?: number;
  /** 0–1: how far the card follows the mouse. Bigger reads as closer. */
  depth?: number;
  /** Resting tilt in degrees. */
  rotate?: number;
};

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

function Media({ item }: { item: FloatItem }) {
  const [missing, setMissing] = useState(false);
  const fill = "absolute inset-0 h-full w-full object-cover";

  // A file not dropped in yet shows its expected name instead of a broken image.
  if (missing) {
    return (
      <div className="absolute inset-0 flex items-center justify-center border border-dashed border-black/20 p-2 text-center text-[clamp(9px,0.7vw,13px)] text-black/40">
        {item.src.split("/").pop()}
      </div>
    );
  }
  if (isVideo(item.src)) {
    return (
      <video
        src={item.src}
        aria-label={item.alt}
        className={fill}
        autoPlay
        muted
        loop
        playsInline
        onError={() => setMissing(true)}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- animated GIFs gain nothing from next/image
    <img src={item.src} alt={item.alt} className={fill} onError={() => setMissing(true)} />
  );
}

/**
 * Cards floating around a slide's title, after garajedeideas.com: they drop
 * in one after another, bob gently, and shift with the mouse by their depth.
 */
export default function FloatingMedia({ items }: { items: FloatItem[] }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 60, scale: 0.85 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: still ? 0 : 1.1,
          ease: "power3.out",
          stagger: still ? 0 : 0.12,
          delay: still ? 0 : 0.15,
        },
      );
      if (still) return;

      // Each card bobs on its own rhythm so they never move in step.
      gsap.utils.toArray<HTMLElement>("[data-bob]").forEach((bob, i) => {
        gsap.to(bob, {
          y: i % 2 ? 14 : -14,
          x: i % 3 ? 6 : -6,
          rotate: i % 2 ? 1.2 : -1.2,
          duration: 3.2 + i * 0.7,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });
    }, el);

    if (still) return () => ctx.revert();

    const layers = gsap.utils.toArray<HTMLElement>("[data-depth]", el).map((layer) => ({
      depth: Number(layer.dataset.depth),
      x: gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3" }),
      y: gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3" }),
    }));
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      for (const l of layers) {
        l.x(-nx * 60 * l.depth);
        l.y(-ny * 40 * l.depth);
      }
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((item) => (
        <div
          key={item.src}
          data-depth={item.depth ?? 0.5}
          className="absolute"
          style={{ left: item.left, top: item.top, width: item.width }}
        >
          <div data-bob>
            <div
              data-card
              className="invisible relative overflow-hidden rounded-[0.5vw] bg-black/5"
              style={{ aspectRatio: item.aspect ?? 4 / 3, rotate: `${item.rotate ?? 0}deg` }}
            >
              <Media item={item} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
