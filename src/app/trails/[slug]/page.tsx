import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PILOT_DATASET } from "@/data/pilot-data";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { TrailExplorerClient } from "@/components/trail/TrailExplorerClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);
  if (!detail) {
    return {
      title: "Trail Not Found | Cloudstep",
    };
  }
  return {
    title: `${detail.trail.name_en} (${detail.trail.name_zh}) | Cloudstep`,
    description: detail.trail.summary_en,
  };
}

export default async function TrailDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);

  if (!detail) {
    notFound();
  }

  const bilingualCards = PILOT_DATASET.bilingual_cards.filter(
    (card) => card.trail_id === detail.trail.id,
  );

  return (
    <TrailExplorerClient detail={detail} bilingualCards={bilingualCards} />
  );
}
