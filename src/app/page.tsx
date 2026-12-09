import { getCatalogItems } from "@/lib/catalog";
import { V2HomeClient } from "@/components/v2/V2HomeClient";

export default function HomePage() {
  return <V2HomeClient items={getCatalogItems()} />;
}
