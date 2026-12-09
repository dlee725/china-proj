import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailTransportOptions } from "@/lib/trail-transport";
import { TripBookingPlannerClient } from "@/components/v2/TripBookingPlannerClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);
  if (!detail) {
    return { title: "Trip Planner Not Found" };
  }
  return {
    title: `Schedule ${detail.trail.name_en}`,
    description: `Schedule optional trailhead transport and mountain lodging for ${detail.trail.name_en}.`,
    robots: { index: false, follow: false },
  };
}

export default async function TrailBookingPlannerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lodgingId?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const detail = getPublicTrailBySlug(slug);

  if (!detail) {
    notFound();
  }

  const transportOptions = getTrailTransportOptions(slug);

  return (
    <TripBookingPlannerClient
      detail={detail}
      transportOptions={transportOptions}
      initialLodgingId={query.lodgingId ?? null}
    />
  );
}
