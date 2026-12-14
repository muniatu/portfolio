"use client";

import { Component, type ReactNode } from "react";

/** Stand-in for a chrome ASCII scene when WebGL is unavailable. */
export function FlatText({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <span className="font-mono text-[clamp(6rem,24vw,26rem)] font-bold leading-none tracking-tighter text-black">
        {text}
      </span>
    </div>
  );
}

/**
 * Wrap a slide's WebGL scene in this. If the scene throws, or the browser
 * has no WebGL, it renders `fallback` (nothing by default) and the rest of
 * the slide stays up.
 *
 * Scenes are loaded the way the rest of the site loads R3F:
 *
 *   const ChromeAsciiScene = dynamic(() => import("@/components/talk/ChromeAsciiScene"), { ssr: false });
 *   …
 *   <SceneBoundary fallback={<FlatText text="01" />}><ChromeAsciiScene text="01" /></SceneBoundary>
 */
export class SceneBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[talk] scene failed, showing the slide without it", error);
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
