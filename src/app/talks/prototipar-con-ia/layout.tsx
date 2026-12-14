import type { Metadata } from "next";
import { Inter } from "next/font/google";
import DeckFrame from "@/components/talk/DeckFrame";
import { TALK_BASE, TALK_TITLE, slides } from "@/talks/prototipar-con-ia/deck";

// The GIF event's typeface. Exposed as --font-talk for slides in the GIF look.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-talk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: TALK_TITLE,
    template: `%s · ${TALK_TITLE} | Adrià Compte`,
  },
  description:
    "Charla de Adrià Compte en Get Inspired Fest sobre prototipado con IA.",
  // Not public yet: reachable by URL, kept out of search results.
  robots: { index: false, follow: false },
  alternates: { canonical: `https://adriacompte.com${TALK_BASE}` },
};

/**
 * The deck frame lives here so it stays mounted while slides change.
 * Site chrome (Nav, Footer, HeroCanvas, Lenis) is removed for /talks/
 * by ChromeOrNaked in the root layout.
 */
export default function TalkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={inter.variable}>
      <DeckFrame basePath={TALK_BASE} title={TALK_TITLE} slides={slides}>
        {children}
      </DeckFrame>
    </div>
  );
}
