import { PILOT_DATASET } from "@/data/pilot-data";
import { getTrailPhotos } from "@/lib/trail-photos";
import type { CatalogTrailItem } from "@/components/catalog/TrailCatalogClient";

const TRAIL_SEASON_META: Record<string, string> = {
  "tiger-leaping-gorge-high-trail": "Mar–May, Oct–Nov",
  "yubeng-village-meili-basecamp": "May–Jun, Oct–Nov",
  "huangshan-west-sea-loop": "Apr–Nov (Core All Year)",
};

export function getCatalogItems(): CatalogTrailItem[] {
  return PILOT_DATASET.trails.map((trail) => {
    const heroPhoto = getTrailPhotos(trail.slug)[0];
    return {
      trail,
      seasonWindow: TRAIL_SEASON_META[trail.slug] ?? "Spring & Autumn",
      heroImage: heroPhoto.src,
      heroAlt: heroPhoto.alt_en,
      alertCount: PILOT_DATASET.permits_and_alerts.filter(
        (a) => a.trail_id === trail.id,
      ).length,
    };
  });
}
