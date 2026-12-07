import { getCatalogItems } from "@/lib/catalog";
import { HomeDiscoveryClient } from "@/components/home/HomeDiscoveryClient";

export default function HomePage() {
  return <HomeDiscoveryClient items={getCatalogItems()} />;
}
