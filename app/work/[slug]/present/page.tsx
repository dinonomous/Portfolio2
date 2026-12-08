import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Deck } from "@/components/work/Deck";
import { getWork, work } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => work.map((w) => ({ slug: w.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = getWork((await params).slug);
  if (!w) return {};
  return {
    title: `${w.name} · Interview mode`,
    description: w.tagline,
    alternates: { canonical: `/work/${w.slug}/present` },
    robots: { index: false, follow: false },
  };
}

export default async function Present({ params }: Props) {
  const w = getWork((await params).slug);
  if (!w) notFound();
  return <Deck w={w} />;
}
