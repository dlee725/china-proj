import { notFound } from "next/navigation";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { TrailExplorerClient } from "@/components/trail/TrailExplorerClient";

export const dynamic = "force-dynamic";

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

  return <TrailExplorerClient detail={detail} />;
}
