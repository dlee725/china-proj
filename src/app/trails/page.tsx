import type { Metadata } from "next";
import { getCatalogItems } from "@/lib/catalog";
import { V2AtlasClient } from "@/components/v2/V2AtlasClient";

export const metadata: Metadata = {
  title: "Topographic Atlas",
  description:
    "Explore legally open mountain hiking routes across western China with interactive maps and stage-by-stage guides.",
};

export const dynamic = "force-dynamic";

export default async function TrailsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    saved?: string;
  }>;
}) {
  const params = await searchParams;
  const items = getCatalogItems();

  return (
    <V2AtlasClient
      items={items}
      initialQuery={params.q ?? ""}
      initialSavedOnly={params.saved === "1"}
    />
  );
}
