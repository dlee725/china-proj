import { getCatalogItems } from "@/lib/catalog";
import { TrailCatalogClient } from "@/components/catalog/TrailCatalogClient";

export default function HomePage() {
  return <TrailCatalogClient items={getCatalogItems()} showHero />;
}
