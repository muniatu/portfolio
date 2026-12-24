import { notFound } from "next/navigation";
import Phone from "@/components/tio/Phone";
import { PLAYERS } from "@/lib/tio/game";

/** One person's phone, opened from their QR code. */
export default async function TioPhonePage({
  params,
}: {
  params: Promise<{ player: string }>;
}) {
  const player = Number((await params).player);
  if (!Number.isInteger(player) || player < 1 || player > PLAYERS.length) notFound();
  return <Phone player={player} />;
}
