import type { Metadata } from "next";
import { Lilita_One } from "next/font/google";
import { notFound } from "next/navigation";
import TvShell from "@/components/tio/TvShell";
import { lanHost } from "@/lib/tio/lan";
import { ROOM } from "@/lib/tio/game";

const lilita = Lilita_One({ weight: "400", subsets: ["latin"], display: "swap" });

/** Nothing links here, and search engines are told to stay out. */
export const metadata: Metadata = {
  title: { absolute: "Caga Tió" },
  description: "Un joc de Nadal en família.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default async function TioLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ room: string }>;
}) {
  if ((await params).room !== ROOM) notFound();
  return (
    <main lang="ca" className={`${lilita.className} bg-[#12352b] text-[#fff3dc]`}>
      <TvShell lanHost={lanHost()}>{children}</TvShell>
    </main>
  );
}
