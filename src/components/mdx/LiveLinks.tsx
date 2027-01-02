import { ReactNode } from "react";

/**
 * Call-to-action block for case studies of things that are live: a short
 * pitch and one or two buttons out to the product. The primary button is
 * solid, the optional second one is outlined like PhoneEmbed's link.
 */
export default function LiveLinks({
  eyebrow = "Try it",
  title,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  children,
}: {
  eyebrow?: string;
  title: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  children?: ReactNode;
}) {
  return (
    <aside className="not-prose mx-auto my-12 max-w-3xl rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
      <div className="text-[11px] font-normal uppercase tracking-[0.12em] text-white/40">
        {eyebrow}
      </div>
      <h3 className="font-display mt-1 text-[24px] leading-tight tracking-tight text-white">
        {title}
      </h3>
      {children ? (
        <div className="mt-2 text-[16px] leading-relaxed text-white/60 [&_p]:m-0">
          {children}
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] text-black transition-colors hover:bg-white/85"
        >
          {primaryLabel}
          <Arrow />
        </a>
        {secondaryLabel && secondaryHref ? (
          <a
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[13px] text-white/70 transition-colors hover:border-white/40 hover:text-white"
          >
            {secondaryLabel}
            <Arrow />
          </a>
        ) : null}
      </div>
    </aside>
  );
}

/** Up-right arrow: the link leaves the portfolio. */
function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M3 9l6-6M4.5 3H9v4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
