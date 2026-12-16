/**
 * The iPhone mockup PNG with an iframe overlaid on the screen area. The
 * iframe loads a real prototype route, so navigation, drag, cursor, and
 * menu state all happen inside the iframe document.
 *
 * Bare on purpose: no captions or links. `PhoneEmbed` wraps it for the
 * case study; the talk's prototype slide uses it directly. For anything
 * other than an iframe on the screen (a screen recording, say), use
 * `PhoneShell`.
 *
 * Size it from outside with `className` / `style` on the wrapper. Give it
 * a width (the PNG's aspect ratio sets the height) or a height plus
 * `aspect-ratio: 448 / 916`.
 */

export const PHONE_FRAME_W = 448;
export const PHONE_FRAME_H = 916;
const BEZEL_LEFT_PCT = 5.36;
const BEZEL_RIGHT_PCT = 4.91;
const BEZEL_TOP_PCT = 2.2;
const BEZEL_BOTTOM_PCT = 2.2;
// 60px corners on the 448px-wide PNG, as percentages of the screen area
// (≈402 × 876px) so the radius scales with the frame.
const SCREEN_RADIUS = "14.92% / 6.85%";

type ShellProps = {
  /** What the screen shows. Fill the box: it is sized and clipped for you. */
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Colour behind the screen's content while it loads. Defaults to white. */
  screenColor?: string;
};

/** The mockup PNG with `children` on its screen, clipped to the screen's rounded corners. */
export function PhoneShell({ children, className = "", style, screenColor = "#fff" }: ShellProps) {
  return (
    <div className={`relative inline-block ${className}`} style={style}>
      {/* Mockup PNG drives wrapper height via intrinsic aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/projects/nespresso/mockup/Phone.png"
        alt=""
        width={PHONE_FRAME_W}
        height={PHONE_FRAME_H}
        aria-hidden
        draggable={false}
        className="pointer-events-none relative z-20 block h-full w-full select-none"
      />

      {/* Wrapper sized via insets — iframes default to 300×150 when
          given width:auto/height:auto, so we drive the size with a
          div and let the content fill it 100%. */}
      <div
        className="absolute z-10 overflow-hidden"
        style={{
          background: screenColor,
          top: `${BEZEL_TOP_PCT}%`,
          bottom: `${BEZEL_BOTTOM_PCT}%`,
          left: `${BEZEL_LEFT_PCT}%`,
          right: `${BEZEL_RIGHT_PCT}%`,
          borderRadius: SCREEN_RADIUS,
        }}
      >
        {children}
      </div>
    </div>
  );
}

type Props = {
  src: string;
  /** Iframe accessible label. */
  title?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Receives the iframe element (and null on unmount). */
  onIframe?: (el: HTMLIFrameElement | null) => void;
  loading?: "lazy" | "eager";
  /** Fires when the iframe's page has loaded. */
  onLoad?: () => void;
  /** Extra classes for the iframe, e.g. to fade it in on load. */
  iframeClassName?: string;
  /** Colour behind the iframe while it loads. Defaults to white. */
  screenColor?: string;
};

export default function PhoneFrame({
  src,
  title = "Mobile prototype",
  className = "",
  style,
  onIframe,
  loading = "lazy",
  onLoad,
  iframeClassName = "",
  screenColor = "#fff",
}: Props) {
  return (
    <PhoneShell className={className} style={style} screenColor={screenColor}>
      <iframe
        ref={onIframe}
        src={src}
        title={title}
        loading={loading}
        onLoad={onLoad}
        className={`block h-full w-full bg-white ${iframeClassName}`}
        style={{ border: "none" }}
      />
    </PhoneShell>
  );
}
