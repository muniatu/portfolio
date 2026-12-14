"use client";

import { useMemo } from "react";
import QRCode from "qrcode";

type Matrix = { size: number; d: string };

/** Where the audience's phones go. A phone cannot open the presenter's
 * localhost, so the code always points at the public site, matching the
 * short link printed next to it. */
const PUBLIC_ORIGIN = "https://adriacompte.com";

/** White margin around the code, in QR modules. */
const QUIET = 2;

/** A QR code for a path on the public site. */
export default function QR({
  path,
  origin = PUBLIC_ORIGIN,
  size = 220,
  className = "",
}: {
  /** Path on the site, e.g. "/gif". */
  path: string;
  /** Site the path is on. Defaults to the public site. */
  origin?: string;
  /** Width and height: pixels, or any CSS length. */
  size?: number | string;
  className?: string;
}) {
  // Needs no browser APIs, so it renders with the page instead of popping
  // in after mount.
  const matrix = useMemo<Matrix | null>(() => {
    try {
      const { modules } = QRCode.create(origin + path, { errorCorrectionLevel: "M" });
      let d = "";
      for (let row = 0; row < modules.size; row++) {
        for (let col = 0; col < modules.size; col++) {
          if (modules.get(row, col)) d += `M${col} ${row}h1v1h-1z`;
        }
      }
      return { size: modules.size, d };
    } catch (e) {
      console.warn("[talk] could not draw the QR code", e);
      return null;
    }
  }, [origin, path]);

  return (
    <div
      className={`aspect-square shrink-0 overflow-hidden rounded-[8%] bg-white ${className}`}
      style={{ width: size }}
    >
      {matrix && (
        <svg
          // The white margin lives in the drawing: CSS % padding would be
          // measured against the parent's width, not this box's.
          viewBox={`${-QUIET} ${-QUIET} ${matrix.size + 2 * QUIET} ${matrix.size + 2 * QUIET}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={`Código QR de ${origin}${path}`}
          className="block h-auto w-full"
        >
          <path d={matrix.d} fill="#0a0a0a" />
        </svg>
      )}
    </div>
  );
}
