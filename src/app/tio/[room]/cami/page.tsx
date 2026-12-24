import NordoestTv from "@/components/tio/NordoestTv";
import { lanHost } from "@/lib/tio/lan";

/** The last game's shared screen. The address must not give the word away. */
export default function CamiPage() {
  return <NordoestTv lanHost={lanHost()} />;
}
