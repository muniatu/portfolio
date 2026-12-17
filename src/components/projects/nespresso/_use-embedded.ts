"use client";

import { useEffect, useState } from "react";

/**
 * True when the prototype runs inside the case study's phone mockup (an
 * iframe), where the mock status bar takes the top 60px. False on a direct
 * visit, e.g. on a real phone, where there is no status bar. Always false
 * on the first render, so the server and client markup match.
 */
export function useEmbedded(): boolean {
  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    setEmbedded(window.self !== window.top);
  }, []);

  return embedded;
}
