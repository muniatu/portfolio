import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { slides } from "@/talks/prototipar-con-ia/deck";
import { slideComponents } from "@/talks/prototipar-con-ia/slides";

type Params = Promise<{ slide: string }>;

// One static page per slide; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return slides.map((s) => ({ slide: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slide } = await params;
  const meta = slides.find((s) => s.slug === slide);
  return meta ? { title: meta.title } : {};
}

export default async function SlidePage({ params }: { params: Params }) {
  const { slide } = await params;
  const Slide = slideComponents[slide];
  if (!Slide || !slides.some((s) => s.slug === slide)) notFound();
  return <Slide />;
}
