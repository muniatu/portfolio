import QR from "@/components/talk/QR";
import { GIF_SLIDE } from "@/components/talk/gif-style";
import { SOURCES, shortPath } from "../bibliography";

/**
 * The reading list behind the talk. Each title links to the source; each
 * QR code opens its short link (adriacompte.com/b/<slug>), which works
 * once the site is deployed.
 */
export default function Bibliografia() {
  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col gap-[4vh] px-[6vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+3vh)]">
        <h1 className="text-[clamp(2rem,4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          Bibliografía
        </h1>

        <ol className="max-w-[84vw] border-t border-black/15">
          {SOURCES.map((source) => (
            <li
              key={source.slug}
              className="grid grid-cols-[1fr_auto] items-center gap-x-[3vw] gap-y-[0.5vh] border-b border-black/15 py-[0.9vh] md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_5vw_auto]"
            >
              <span className="text-[clamp(0.95rem,1.4vw,1.75rem)] font-medium leading-[1.2] text-black/45">
                {source.author}
              </span>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`order-first col-span-2 text-[clamp(1.1rem,1.9vw,2.4rem)] font-semibold leading-[1.15] tracking-[-0.02em] underline decoration-black/20 underline-offset-[0.2em] transition-colors hover:decoration-black md:order-none md:col-span-1 ${
                  source.book ? "italic" : ""
                }`}
              >
                {source.title}
              </a>
              <span className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium tabular-nums text-black/45">
                {source.year}
              </span>
              <QR path={shortPath(source)} size="min(4.2vw, 7.5vh)" className="rounded-[10%]" />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
