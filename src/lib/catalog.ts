import { PILOT_DATASET } from "@/data/pilot-data";
import type { Trail } from "@/lib/schemas";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailPhotos, type TrailPhoto } from "@/lib/trail-photos";

export type RouteTypeLabel =
  | "Point-to-Point"
  | "Basecamp Network"
  | "Mountain Loop";

export interface CatalogTrailItem {
  trail: Trail;
  seasonWindow: string;
  heroImage: string;
  heroAlt: string;
  photos: TrailPhoto[];
  routeType: RouteTypeLabel;
  tags: string[];
  alertCount: number;
  hasBlockingAlert: boolean;
  lodgingCount: number;
  stageCount: number;
  centerCoord: [number, number];
}

const TRAIL_SEASON_META: Record<string, string> = {
  "tiger-leaping-gorge-high-trail": "Mar–May, Oct–Nov",
  "yubeng-village-meili-basecamp": "May–Jun, Oct–Nov",
  "huangshan-west-sea-loop": "Apr–Nov (Core All Year)",
};

const TRAIL_ROUTE_TYPE: Record<string, RouteTypeLabel> = {
  "tiger-leaping-gorge-high-trail": "Point-to-Point",
  "yubeng-village-meili-basecamp": "Basecamp Network",
  "huangshan-west-sea-loop": "Mountain Loop",
};

const TRAIL_TAGS: Record<string, string[]> = {
  "tiger-leaping-gorge-high-trail": [
    "Canyon & Gorge",
    "Village-to-Village",
    "Snow Peaks",
    "Luggage Transfer",
  ],
  "yubeng-village-meili-basecamp": [
    "High Altitude",
    "Glacial Lakes",
    "Tibetan Villages",
    "Alpine Forest",
  ],
  "huangshan-west-sea-loop": [
    "Granite Peaks",
    "Sea of Clouds",
    "UNESCO Heritage",
    "Stone Steps",
  ],
};

function computeCenterCoord(trail: Trail): [number, number] {
  const coords = trail.overview_geom.coordinates;
  if (coords.length === 0) return [104.0, 30.0];
  let sumLng = 0;
  let sumLat = 0;
  for (const [lng, lat] of coords) {
    sumLng += lng;
    sumLat += lat;
  }
  return [
    Number((sumLng / coords.length).toFixed(5)),
    Number((sumLat / coords.length).toFixed(5)),
  ];
}

export function getCatalogItems(): CatalogTrailItem[] {
  return PILOT_DATASET.trails
    .filter(
      (t) =>
        t.is_published &&
        (t.route_status === "open" || t.route_status === "seasonal_open"),
    )
    .map((pilotTrail) => {
      const publicDetail = getPublicTrailBySlug(pilotTrail.slug);
      const trail = publicDetail?.trail ?? pilotTrail;
      const stages =
        publicDetail?.stages ??
        PILOT_DATASET.stages.filter((s) => s.trail_id === trail.id);
      const lodging =
        publicDetail?.lodging ??
        PILOT_DATASET.lodging.filter((l) => l.trail_id === trail.id);
      const alerts =
        publicDetail?.permits_and_alerts ??
        PILOT_DATASET.permits_and_alerts.filter((a) => a.trail_id === trail.id);

      const photos = getTrailPhotos(trail.slug);
      const heroPhoto = photos[0];

      return {
        trail,
        seasonWindow: TRAIL_SEASON_META[trail.slug] ?? "Spring & Autumn",
        heroImage: heroPhoto.src,
        heroAlt: heroPhoto.alt_en,
        photos,
        routeType: TRAIL_ROUTE_TYPE[trail.slug] ?? "Point-to-Point",
        tags: TRAIL_TAGS[trail.slug] ?? ["Verified Open"],
        alertCount: alerts.length,
        hasBlockingAlert: alerts.some((a) => a.is_blocking),
        lodgingCount: lodging.length,
        stageCount: stages.length,
        centerCoord: computeCenterCoord(trail),
      };
    });
}
