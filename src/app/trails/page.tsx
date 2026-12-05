import { getCatalogItems } from "@/lib/catalog";
import { TrailCatalogClient } from "@/components/catalog/TrailCatalogClient";

export default function TrailsCatalogPage() {
  return <TrailCatalogClient items={getCatalogItems()} showHero={false} />;
}
