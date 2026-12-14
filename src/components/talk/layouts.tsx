import Image from "next/image";
import Placeholder from "./Placeholder";

/**
 * Ready-made slide layouts. Each fills the deck frame and sizes its type
 * from the viewport, so a slide reads the same on a laptop and on a shared
 * screen. A plain slide is one of these plus a few lines of text; a bespoke
 * slide can ignore them and build on `SlideShell` or nothing at all.
 */

/** Padding that keeps content clear of the logo and tags at the top. */
const PAD = "px-[6vw] pt-[9vh] pb-[6vh]";

const EYEBROW =
  "text-[clamp(0.65rem,0.85vw,0.95rem)] uppercase tracking-[0.2em] text-white/40";
const BODY =
  "text-[clamp(1rem,1.55vw,1.75rem)] leading-relaxed text-white/60";

export function SlideShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative flex h-full w-full flex-col ${PAD} ${className}`}>
      {children}
    </div>
  );
}

/** Opening and closing slides. `children` render behind the text (a scene). */
export function TitleSlide({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative h-full w-full">
      {children && <div className="absolute inset-0">{children}</div>}
      <div
        className={`pointer-events-none relative flex h-full flex-col justify-end ${PAD}`}
      >
        {eyebrow && <p className={`${EYEBROW} mb-[3vh]`}>{eyebrow}</p>}
        <h1 className="font-display text-[clamp(3rem,10vw,12rem)] leading-[0.85] tracking-tighter">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-[4vh] font-display text-[clamp(1.1rem,2vw,2.25rem)] italic tracking-tight text-white/70">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

/** Chapter divider: a large number and the chapter's name. */
export function SectionSlide({
  number,
  title,
  lead,
}: {
  number: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
}) {
  return (
    <SlideShell className="justify-center">
      <div className="grid grid-cols-1 items-end gap-[4vw] md:grid-cols-[auto_1fr]">
        <span
          aria-hidden
          className="font-display text-[clamp(6rem,22vw,26rem)] italic leading-[0.75] tracking-tighter text-white/10"
        >
          {number}
        </span>
        <div className="pb-[2vh]">
          <h1 className="font-display text-[clamp(2.5rem,6.5vw,8rem)] leading-[0.9] tracking-tighter">
            {title}
          </h1>
          {lead && <p className={`${BODY} mt-[3vh] max-w-[36ch]`}>{lead}</p>}
        </div>
      </div>
    </SlideShell>
  );
}

/** One big sentence. */
export function StatementSlide({
  children,
  footnote,
}: {
  children: React.ReactNode;
  footnote?: React.ReactNode;
}) {
  return (
    <SlideShell className="justify-center">
      <div className="max-w-[22ch] font-display text-[clamp(2.25rem,6vw,7.5rem)] leading-[0.95] tracking-tighter">
        {children}
      </div>
      {footnote && (
        <div className={`${BODY} mt-[5vh] max-w-[48ch]`}>{footnote}</div>
      )}
    </SlideShell>
  );
}

/**
 * An image or a video. `bleed` fills the whole slide; otherwise the media
 * sits inside the slide's padding. Without `src` it shows a placeholder
 * naming what is missing.
 */
export function MediaSlide({
  src,
  kind = "image",
  alt = "",
  title,
  caption,
  bleed = false,
  placeholder = "imagen o vídeo",
}: {
  src?: string;
  kind?: "image" | "video";
  alt?: string;
  title?: React.ReactNode;
  caption?: React.ReactNode;
  bleed?: boolean;
  placeholder?: string;
}) {
  const media = !src ? (
    <Placeholder label={placeholder} />
  ) : kind === "video" ? (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      className={`h-full w-full ${bleed ? "object-cover" : "object-contain"}`}
    />
  ) : (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="100vw"
      priority
      className={bleed ? "object-cover" : "object-contain"}
    />
  );

  if (bleed) {
    return (
      <div className="relative h-full w-full">
        <div className="absolute inset-0">{media}</div>
        {(title || caption) && (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent ${PAD} pt-[14vh]`}
          >
            {title && (
              <h1 className="font-display text-[clamp(2rem,4.5vw,5.5rem)] leading-[0.95] tracking-tighter">
                {title}
              </h1>
            )}
            {caption && <p className={`${BODY} mt-[2vh] text-white/70`}>{caption}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <SlideShell className="gap-[3vh]">
      {title && (
        <h1 className="font-display text-[clamp(1.75rem,3.6vw,4.5rem)] leading-[0.95] tracking-tighter">
          {title}
        </h1>
      )}
      <div className="relative min-h-0 flex-1">{media}</div>
      {caption && (
        <p className="text-[clamp(0.8rem,1.05vw,1.15rem)] text-white/50">{caption}</p>
      )}
    </SlideShell>
  );
}

/** Text on the left, media (or anything) on the right. */
export function SplitSlide({
  eyebrow,
  title,
  children,
  media,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  media: React.ReactNode;
}) {
  return (
    <SlideShell>
      <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-[5vw] md:grid-cols-2">
        <div>
          {eyebrow && <p className={`${EYEBROW} mb-[3vh]`}>{eyebrow}</p>}
          <h1 className="font-display text-[clamp(2rem,4.8vw,6rem)] leading-[0.92] tracking-tighter">
            {title}
          </h1>
          {children && (
            <div className={`${BODY} mt-[4vh] max-w-[40ch] space-y-[2vh]`}>
              {children}
            </div>
          )}
        </div>
        <div className="relative h-full min-h-[30vh] max-h-[70vh]">{media}</div>
      </div>
    </SlideShell>
  );
}
