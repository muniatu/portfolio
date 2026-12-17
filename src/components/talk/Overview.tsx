"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useDeck } from "./DeckContext";

/**
 * A slide's thumbnail: `<thumbsBase>/<slug>.jpg`, 16:9. If the image is
 * missing, the card falls back to its number and title alone.
 */
function Thumb({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      src={src}
      alt={`Miniatura de «${title}»`}
      fill
      sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Every slide, grouped by section, for jumping around during Q&A. With
 * `thumbsBase`, each card shows the slide's thumbnail above its title.
 */
export default function Overview({ thumbsBase }: { thumbsBase?: string }) {
  const { slides, hrefFor } = useDeck();

  const sections: Array<{ name: string; items: Array<{ n: number; slug: string; title: string; draft?: boolean }> }> = [];
  slides.forEach((slide, i) => {
    const last = sections[sections.length - 1];
    const item = { n: i + 1, slug: slide.slug, title: slide.title, draft: slide.draft };
    if (last && last.name === slide.section) last.items.push(item);
    else sections.push({ name: slide.section, items: [item] });
  });

  return (
    <div className="absolute inset-0 overflow-y-auto px-8 py-16 md:px-16">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">
          Get Inspired Fest · {slides.length} diapositivas
        </p>
        <h1 className="mt-4 font-display text-[clamp(3rem,8vw,6rem)] leading-[0.85] tracking-tighter">
          Prototipar con IA
        </h1>

        <div className="mt-16 space-y-12">
          {sections.map((section) => (
            <section key={section.items[0].slug}>
              <h2 className="border-b border-white/[0.08] pb-3 text-[11px] uppercase tracking-[0.2em] text-white/40">
                {section.name}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                {section.items.map((item) => (
                  <li key={item.slug}>
                    <Link href={hrefFor(item.slug)} className="group block">
                      <span className="relative block aspect-video overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] transition-colors duration-300 group-hover:border-white/30">
                        {thumbsBase && (
                          <Thumb src={`${thumbsBase}/${item.slug}.jpg`} title={item.title} />
                        )}
                        {item.draft && (
                          <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-white/70">
                            Borrador
                          </span>
                        )}
                      </span>
                      <span className="mt-3 flex items-baseline gap-3">
                        <span className="text-[10px] uppercase tabular-nums tracking-[0.2em] text-white/30">
                          {String(item.n).padStart(2, "0")}
                        </span>
                        <span className="font-display text-base leading-tight tracking-tight text-white/80 transition-colors duration-300 group-hover:text-[var(--color-accent)]">
                          {item.title}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
