import type { Metadata } from "next";
import { getCatalogItems } from "@/lib/catalog";
import { TrailCatalogClient } from "@/components/catalog/TrailCatalogClient";

export const metadata: Metadata = {
  title: "Explore Trails | Cloudstep",
  description:
    "Explore legally open, WGS-84 audited mountain hiking routes across China with interactive maps and passport-ready lodging.",
};

export const dynamic = "force-dynamic";

export default async function TrailsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    region?: string;
    difficulty?: string;
    saved?: string;
    days?: string;
    altitude?: string;
  }>;
}) {
  const params = await searchParams;
  const items = getCatalogItems();

  return (
    <TrailCatalogClient
      items={items}
      initialQuery={params.q ?? ""}
      initialRegion={params.region ?? "all"}
      initialDifficulty={params.difficulty ?? "all"}
      initialSavedOnly={params.saved === "1"}
      initialDaysBand={params.days ?? "all"}
      initialAltitudeBand={params.altitude ?? "all"}
    />
  );
}
