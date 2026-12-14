/**
 * The case study's phone: the bare `PhoneFrame` with a lead-in line, a
 * note on AI prototyping and a link to open the prototype on its own.
 *
 * Use from MDX:
 *   <PhoneEmbed src="/projects/nespresso-color-filter/homepage" />
 */

import PhoneFrame, { PHONE_FRAME_W } from "./PhoneFrame";

type Props = {
  src: string;
  /** Total frame width including bezel. Defaults to 448 (matches the PNG). */
  width?: number;
  /** Iframe accessible label. */
  title?: string;
};

export default function PhoneEmbed({
  src,
  width = PHONE_FRAME_W,
  title = "Mobile prototype",
}: Props) {
  return (
    <div className="not-prose my-12 flex flex-col items-center gap-5">
      <p className="max-w-lg text-center text-[22px] mb-2 leading-snug text-white">
        Try purchasing some capsules with this prototype:
      </p>
      <PhoneFrame
        src={src}
        title={title}
        style={{ width: `min(100%, ${width}px)` }}
      />

      <p className="max-w-lg text-center text-[16px] my-2 italic leading-snug text-white/70">
        Prototyping is changing fast, with AI we can now build projects like
        this one in a few hours. Results are much more accurate & measurable
        than they used to be with Figma.
      </p>

      {/* Open the prototype standalone, full browser, in a new tab */}
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[13px] text-white/70 transition-colors hover:border-white/40 hover:text-white"
      >
        <span>Open prototype in a new tab</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M14 5h5v5" />
          <path d="M19 5 10 14" />
          <path d="M19 13v6H5V5h6" />
        </svg>
      </a>
    </div>
  );
}
