import TabernaTv from "@/components/tio/TabernaTv";
import { lanHost } from "@/lib/tio/lan";

/** The second game's shared screen. The address must not give the word away. */
export default function TabernaPage() {
  return <TabernaTv lanHost={lanHost()} />;
}
