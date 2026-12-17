/**
 * The 14″ MacBook Pro mockup PNG with content on its screen: the laptop
 * counterpart of `PhoneShell` (src/components/projects/nespresso/PhoneFrame.tsx).
 *
 * The content starts just under the notch and fills the rest of the screen,
 * ≈ 1.6:1. The strip above it takes `screenColor`: set it to the content's
 * top-edge colour so it reads as the page's margin, not a bar.
 *
 * With `url`, the screen becomes a browser: a black menu-bar strip under
 * the notch, a slim toolbar, then an exact 16:9 area for a recording, with
 * a black band of about the menu bar's height left below it.
 *
 * Size it from outside with `className` / `style` on the wrapper: a width,
 * or a height plus `aspect-ratio: 1216 / 735`.
 */

export const LAPTOP_W = 1216;
export const LAPTOP_H = 735;

// The PNG's transparent screen opening is x 124–1091, y 18–645. The box
// reaches one pixel under the bezel on every side so no seam shows.
const SCREEN_LEFT_PCT = (123 / LAPTOP_W) * 100;
const SCREEN_RIGHT_PCT = (123 / LAPTOP_W) * 100;
const SCREEN_TOP_PCT = (17 / LAPTOP_H) * 100;
const SCREEN_BOTTOM_PCT = (88 / LAPTOP_H) * 100;
// ≈ 12px top corners on the 970px-wide box.
const SCREEN_RADIUS = "1.3% 1.3% 0 0 / 1.9% 1.9% 0 0";

type Props = {
  /** What the screen shows, under the notch (≈ 1.6:1). Fill it: it is sized and clipped for you. */
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** The strip under the notch, and the colour behind the content. Defaults to white. Ignored with `url`: black. */
  screenColor?: string;
  /** Show a slim browser toolbar with this address in place of the plain strip. */
  url?: string;
};

export function LaptopShell({
  children,
  className = "",
  style,
  screenColor = "#fff",
  url,
}: Props) {
  return (
    <div className={`relative inline-block ${className}`} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/talks/prototipar-con-ia/macbook.png"
        alt=""
        width={LAPTOP_W}
        height={LAPTOP_H}
        aria-hidden
        draggable={false}
        className="pointer-events-none relative z-20 block h-full w-full select-none"
      />

      <div
        className="absolute z-10 flex flex-col overflow-hidden [container-type:size]"
        style={{
          background: url ? "#000" : screenColor,
          top: `${SCREEN_TOP_PCT}%`,
          bottom: `${SCREEN_BOTTOM_PCT}%`,
          left: `${SCREEN_LEFT_PCT}%`,
          right: `${SCREEN_RIGHT_PCT}%`,
          borderRadius: SCREEN_RADIUS,
        }}
      >
        {url ? (
          <>
            {/* Black like a notched MacBook's menu bar, so the notch sits on black. */}
            <div aria-hidden className="h-[4.2cqh] shrink-0 bg-black" />
            <div
              aria-hidden
              className="relative flex h-[5cqh] shrink-0 items-center border-b border-[#dcdcdc] bg-[#ededed] px-[1.4cqw]"
            >
              <div className="flex gap-[0.6cqw]">
                <span className="size-[0.95cqw] rounded-full bg-[#ff5f57]" />
                <span className="size-[0.95cqw] rounded-full bg-[#febc2e]" />
                <span className="size-[0.95cqw] rounded-full bg-[#28c840]" />
              </div>
              <div className="absolute left-1/2 top-1/2 flex h-[3.2cqh] w-[30cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[0.5cqw] bg-[#e0e0e0] font-[family-name:var(--font-talk)] text-[1.05cqw] font-medium leading-none text-[#4a4a4a]">
                {url}
              </div>
            </div>
            {/* Exactly 16:9; the ≈ 4% left under it stays black. */}
            <div className="relative aspect-video w-full shrink-0 overflow-hidden">{children}</div>
          </>
        ) : (
          <>
            {/* Clears the notch (solid to y 37 of the PNG, ≈ 3.3% of the screen) with a
                little to spare, in the screen colour so it reads as the page's own margin. */}
            <div aria-hidden className="h-[4.2cqh] shrink-0" />
            <div className="relative min-h-0 w-full flex-1 overflow-hidden">{children}</div>
          </>
        )}
      </div>
    </div>
  );
}
