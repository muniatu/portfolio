import Link from "next/link";
import PretendPlayers from "@/components/tio/PretendPlayers";
import { PLAYERS, ROOM } from "@/lib/tio/game";

const GAMES = [
  { id: "inici", label: "Inici", tv: "" },
  { id: "canco", label: "Caga Tió", tv: "/canco" },
  { id: "regals", label: "Regals i carbó", tv: "/regals" },
  { id: "enigma", label: "Bons i dolents", tv: "/enigma" },
  { id: "apat", label: "L'àpat del Tió", tv: "/apat" },
  { id: "cami", label: "El Tió s'ha perdut", tv: "/cami" },
  { id: "enigma2", label: "Taberna nordoest", tv: "/enigma2" },
  { id: "final", label: "Resultats finals", tv: "/final" },
];

/**
 * For trying one game alone on a laptop: the TV and one phone side by side.
 * `?joc=apat&jugador=2` picks which. It plays the real shared game.
 */
export default async function TestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { joc, jugador } = await searchParams;
  const game = GAMES.find((g) => g.id === joc) ?? GAMES[0];
  const player = PLAYERS.findIndex((_, i) => String(i + 1) === jugador) + 1 || 1;
  const base = `/tio/${ROOM}`;
  const tab = (on: boolean) =>
    `rounded-md px-3 py-1.5 ${on ? "bg-[#ffc53d] text-[#231108]" : "border border-current"}`;

  return (
    <div className="flex h-[100svh] flex-col gap-3 p-3">
      <nav className="flex flex-wrap items-center gap-2 text-lg">
        {GAMES.map((g) => (
          <Link key={g.id} href={`?joc=${g.id}&jugador=${player}`} className={tab(g === game)}>
            {g.label}
          </Link>
        ))}
        <span className="ml-auto" />
        {game.id === "regals" && <PretendPlayers key={player} me={player} />}
        {PLAYERS.map(({ name }, i) => (
          <Link key={name} href={`?joc=${game.id}&jugador=${i + 1}`} className={tab(i + 1 === player)}>
            {name}
          </Link>
        ))}
      </nav>
      <div className="flex min-h-0 flex-1 items-center gap-4">
        <iframe
          key={game.id}
          src={base + game.tv}
          title="Tele"
          allow="autoplay"
          className="aspect-video max-h-full min-w-0 flex-1 rounded-lg border-2 border-black/40"
        />
        <iframe
          key={player}
          src={`${base}/${player}`}
          title="Mòbil"
          className="h-full max-h-[780px] w-[370px] shrink-0 rounded-3xl border-4 border-black/60"
        />
      </div>
    </div>
  );
}
