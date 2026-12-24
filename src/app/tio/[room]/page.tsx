import TvScreen from "@/components/tio/TvScreen";
import { lanHost } from "@/lib/tio/lan";

/** The shared screen: open this one on the laptop and cast it. */
export default function TioTvPage() {
  return <TvScreen lanHost={lanHost()} />;
}
