import Welcome from "@/components/tio/Welcome";
import { lanHost } from "@/lib/tio/lan";

/** Where the evening starts: the four codes and the button. */
export default function TioPage() {
  return <Welcome lanHost={lanHost()} />;
}
