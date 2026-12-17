import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { parseSession } from "@/lib/proto/session";
import SurveyVote from "./SurveyVote";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "¿Qué te ha parecido la charla?",
  description: "Encuesta de la charla Prototipar con IA.",
  robots: { index: false, follow: false },
};

/**
 * The phone side of the talk's closing survey, opened from the QR code on
 * the last slide. `?s=ensayo` (via /voto-ensayo) is the rehearsal; anything
 * else counts as the live session. Rendered without the site chrome (see
 * ChromeOrNaked).
 */
export default async function VotoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { s } = await searchParams;
  const session = parseSession(s) === "ensayo" ? "ensayo" : "gif";

  return (
    <main className={`${inter.className} min-h-[100svh] bg-[#e9e9e9] text-[#0d0d0d]`}>
      <SurveyVote session={session} />
    </main>
  );
}
