import RegalsTv from "@/components/tio/RegalsTv";
import { lanHost } from "@/lib/tio/lan";

/** The third game's shared screen. The address must not give the word away. */
export default function RegalsPage() {
  return <RegalsTv lanHost={lanHost()} />;
}
