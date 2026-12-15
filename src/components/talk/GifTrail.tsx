"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

type Props = {
  /** Clips (.mp4/.webm) or images. One card per source; they take turns. */
  sources: string[];
  /** Card width as a CSS length. Height follows `aspect`. */
  width?: string;
  /** Width / height of every card. */
  aspect?: number;
  /** Pixels the mouse must travel before the next card drops. */
  spacing?: number;
  /** Seconds a card stays before fading out. */
  life?: number;
  /** Seconds the fade-out takes. */
  fade?: number;
};

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

/**
 * Cards that drop where the mouse goes and fade away shortly after, like
 * an image trail. A small fixed pool is reused, so moving the mouse never
 * creates new elements; every clip keeps playing while it is hidden.
 *
 * Fills its positioned parent and listens on the window. Does nothing
 * with reduced motion.
 */
export default function GifTrail({
  sources,
  width = "13vw",
  aspect = 4 / 3,
  spacing = 110,
  life = 0.35,
  fade = 0.6,
}: Props) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-trail]", el);
    gsap.set(cards, { autoAlpha: 0, xPercent: -50, yPercent: -50 });

    let next = 0;
    let z = 1;
    let last: { x: number; y: number } | null = null;

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return;
      if (last && Math.hypot(x - last.x, y - last.y) < spacing) return;
      last = { x, y };

      const card = cards[next];
      next = (next + 1) % cards.length;
      gsap.killTweensOf(card);
      gsap
        .timeline()
        .set(card, {
          x,
          y,
          zIndex: z++,
          autoAlpha: 1,
          scale: 0.6,
          rotate: gsap.utils.random(-8, 8),
        })
        .to(card, { scale: 1, duration: 0.35, ease: "back.out(1.7)" })
        .to(card, {
          autoAlpha: 0,
          scale: 0.85,
          y: y + 24,
          duration: fade,
          ease: "power2.inOut",
          delay: life,
        });
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(cards);
    };
  }, [spacing, life, fade]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {sources.map((src) => (
        <div
          key={src}
          data-trail
          className="invisible absolute left-0 top-0 overflow-hidden rounded-[0.5vw] bg-black/5"
          style={{ width, aspectRatio: aspect }}
        >
          {isVideo(src) ? (
            <video src={src} className="h-full w-full object-cover" autoPlay muted loop playsInline />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- animated GIFs gain nothing from next/image
            <img src={src} alt="" className="h-full w-full object-cover" />
          )}
        </div>
      ))}
    </div>
  );
}
