/**
 * The talk's reading list. Each source gets a short link on the public
 * site, `/b/<slug>`, which next.config.ts redirects to `url`: short links
 * make small QR codes that a phone can still read off a stream.
 *
 * No value imports on purpose, so next.config.ts and the Node test runner
 * can load it directly.
 */
export type Source = {
  /** Short-link slug: adriacompte.com/b/<slug>. */
  slug: string;
  author: string;
  title: string;
  year: string;
  /** Where the short link goes. */
  url: string;
  /** Books are set in italics. */
  book?: boolean;
};

export const SHORT_LINK_PREFIX = "/b/";

/** Ordered by year. Original titles. */
export const SOURCES: Source[] = [
  {
    slug: "houde-hill",
    author: "Houde & Hill",
    title: "What do Prototypes Prototype?",
    year: "1997",
    url: "https://creativetech.mat.ucsb.edu/readings/Prototypes_prototype.pdf",
  },
  {
    slug: "lean-startup",
    author: "Eric Ries",
    title: "The Lean Startup",
    year: "2011",
    url: "https://theleanstartup.com",
    book: true,
  },
  {
    slug: "tom-chi",
    author: "Tom Chi (TEDYouth)",
    title: "Rapid prototyping Google Glass",
    year: "2012",
    url: "https://www.youtube.com/watch?v=d5_h1VuwD6g",
  },
  {
    slug: "dont-scale",
    author: "Paul Graham",
    title: "Do Things That Don't Scale",
    year: "2013",
    url: "https://paulgraham.com/ds.html",
  },
  {
    slug: "sprint",
    author: "Knapp, Zeratsky & Kowitz",
    title: "Sprint",
    year: "2016",
    url: "https://www.thesprintbook.com",
    book: true,
  },
  {
    slug: "right-it",
    author: "Alberto Savoia",
    title: "The Right It",
    year: "2019",
    url: "https://www.goodreads.com/book/show/42849994",
    book: true,
  },
  {
    slug: "click",
    author: "Knapp & Zeratsky",
    title: "Click",
    year: "2025",
    url: "https://www.simonandschuster.com/books/Click/Jake-Knapp/9781668072110",
    book: true,
  },
];

/** The short-link path for a source, e.g. "/b/sprint". */
export function shortPath(source: Pick<Source, "slug">): string {
  return SHORT_LINK_PREFIX + source.slug;
}

/** Redirects for next.config.ts: one per source, temporary so a URL can change. */
export function bibliographyRedirects() {
  return SOURCES.map((source) => ({
    source: shortPath(source),
    destination: source.url,
    permanent: false,
  }));
}
