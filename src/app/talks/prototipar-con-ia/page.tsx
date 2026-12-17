import Overview from "@/components/talk/Overview";

export const metadata = { title: "Índice" };

/** One 800x450 JPEG per slide, named by slug. */
const THUMBS_BASE = "/images/talks/prototipar-con-ia/thumbs";

export default function TalkOverviewPage() {
  return <Overview thumbsBase={THUMBS_BASE} />;
}
