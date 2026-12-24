import { notFound } from "next/navigation";
import PhoneGame from "@/components/tio/PhoneGame";
import { PLAYERS } from "@/lib/tio/game";

/** One person's phone, opened from their QR code. */
export default async function TioPhonePage({
  params,
}: {
  params: Promise<{ player: string }>;
}) {
  const player = Number((await params).player);
  if (!Number.isInteger(player) || player < 1 || player > PLAYERS.length) notFound();
  return <PhoneGame player={player} />;
}
