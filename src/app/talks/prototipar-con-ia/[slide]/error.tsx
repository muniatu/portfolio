"use client";

import { useEffect } from "react";
import { useDeck } from "@/components/talk/DeckContext";

/**
 * A slide that throws stays contained here. The frame around it is in the
 * layout, so the keys and arrows still move the deck on.
 */
export default function SlideError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { slides, index } = useDeck();
  const title = slides[index]?.title;

  useEffect(() => {
    console.error("[talk] slide failed", error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-8 text-center">
      {title && (
        <h1 className="font-display text-[clamp(2rem,5vw,5rem)] leading-[0.95] tracking-tighter">
          {title}
        </h1>
      )}
      <p className="text-sm uppercase tracking-[0.2em] text-white/40">
        Esta diapositiva ha fallado
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-full border border-white/20 px-5 py-2.5 text-[13px] text-white/70 transition-colors hover:border-white/40 hover:text-white"
      >
        Reintentar
      </button>
    </div>
  );
}
