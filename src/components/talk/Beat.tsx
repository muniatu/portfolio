"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useBeats, useDeck } from "./DeckContext";

/**
 * Declares how many beats a slide has, for slides built from layouts that
 * are not client components themselves:
 *
 *   <Beats count={2}>
 *     <StatementSlide>
 *       Primero esto. <Beat at={1}>Luego esto.</Beat> <Beat at={2}>Y esto.</Beat>
 *     </StatementSlide>
 *   </Beats>
 */
export function Beats({
  count,
  children,
}: {
  count: number;
  children: React.ReactNode;
}) {
  useBeats(count);
  return <>{children}</>;
}

/**
 * Hidden until the slide reaches beat `at`, then rises in. Stepping back
 * hides it again. Needs `useBeats` or `<Beats>` somewhere above it.
 */
export default function Beat({
  at,
  children,
  className = "",
  inline = false,
}: {
  at: number;
  children: React.ReactNode;
  className?: string;
  /** Render as a span, for a reveal inside a sentence. */
  inline?: boolean;
}) {
  const { beat, instant } = useDeck();
  const ref = useRef<HTMLElement>(null);
  const mounted = useRef(false);
  const visible = beat >= at;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    // First paint and backwards entries jump straight to the right state.
    if (!mounted.current || instant) {
      mounted.current = true;
      gsap.killTweensOf(el);
      gsap.set(el, { autoAlpha: visible ? 1 : 0, y: 0 });
      return;
    }

    if (visible) {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", overwrite: true },
      );
    } else {
      gsap.to(el, {
        autoAlpha: 0,
        y: 12,
        duration: 0.25,
        ease: "power2.in",
        overwrite: true,
      });
    }
  }, [visible, instant]);

  const Tag = inline ? "span" : "div";
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement & HTMLSpanElement>}
      className={`${inline ? "inline-block" : ""} ${className}`}
      style={{ visibility: "hidden", opacity: 0 }}
    >
      {children}
    </Tag>
  );
}
