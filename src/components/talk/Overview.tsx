"use client";

import Link from "next/link";
import { useDeck } from "./DeckContext";

/** Every slide, grouped by section, for jumping around during Q&A. */
export default function Overview() {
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
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {section.items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={hrefFor(item.slug)}
                      className="group flex aspect-video flex-col justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors duration-300 hover:border-white/30 hover:bg-white/[0.04]"
                    >
                      <span className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/30">
                        <span className="tabular-nums">
                          {String(item.n).padStart(2, "0")}
                        </span>
                        {item.draft && <span>Borrador</span>}
                      </span>
                      <span className="font-display text-xl leading-tight tracking-tight text-white/80 transition-colors duration-300 group-hover:text-[var(--color-accent)]">
                        {item.title}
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
