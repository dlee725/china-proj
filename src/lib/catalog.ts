import { PILOT_DATASET } from "@/data/pilot-data";
import type { Trail } from "@/lib/schemas";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailPhotos, type TrailPhoto } from "@/lib/trail-photos";

export type RouteTypeLabel =
  | "Point-to-Point"
  | "Basecamp Network"
  | "Mountain Loop"
  | "Out & Back";

export interface TrailSeriesInfo {
  slug: string;
  name_en: string;
  name_zh: string;
  subtitle_en: string;
  order: number;
  partLabel: string;
  totalParts: number;
}

export interface TrailSeriesSibling {
  slug: string;
  name_en: string;
  name_zh: string;
  distance_km: number;
  elevation_gain_m: number;
  max_elevation_m: number;
  routeType: RouteTypeLabel;
  order: number;
  partLabel: string;
  heroImage: string;
}

export interface TrailSeriesContext {
  slug: string;
  name_en: string;
  name_zh: string;
  subtitle_en: string;
  currentOrder: number;
  trails: TrailSeriesSibling[];
}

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
  series?: TrailSeriesInfo;
}

const TRAIL_SEASON_META: Record<string, string> = {
  "tiger-leaping-gorge-high-trail": "Mar–May, Oct–Nov",
  "wudi-lake-alpine-loop": "May–Oct",
  "yubeng-sacred-waterfall": "Apr–Nov (Open Year-Round)",
  "yubeng-ninong-canyon": "May–Jun, Oct–Nov",
  "yubeng-xidang-access": "May–Jun, Oct–Nov",
  "yubeng-ice-lake": "May–Jun, Oct–Nov (Restricted)",
  "yubeng-nise-route": "Restricted / Undeveloped",
  "yubeng-sacred-lake": "Restricted / Undeveloped",
  "nanjiluo-alpine-lakes": "Closed for Restoration",
  "abuji-tso-traverse": "Restricted / Undeveloped",
  "haba-black-lake": "Restricted / Undeveloped",
  "ganheba-glacier-valley": "Restricted (>3,500 m Ban)",
  "meili-north-slope": "Restricted / Expedition",
  "qianhu-mountain-lakes": "Restricted / Undeveloped",
  "pudacuo-niru-trail": "Restricted / Backcountry",
  "kongque-mountain-pass": "Restricted / Undeveloped",
};

const TRAIL_ROUTE_TYPE: Record<string, RouteTypeLabel> = {
  "tiger-leaping-gorge-high-trail": "Point-to-Point",
  "wudi-lake-alpine-loop": "Mountain Loop",
  "yubeng-sacred-waterfall": "Out & Back",
  "yubeng-ninong-canyon": "Point-to-Point",
  "yubeng-xidang-access": "Point-to-Point",
  "yubeng-ice-lake": "Out & Back",
  "yubeng-nise-route": "Out & Back",
  "yubeng-sacred-lake": "Out & Back",
  "nanjiluo-alpine-lakes": "Mountain Loop",
  "abuji-tso-traverse": "Point-to-Point",
  "haba-black-lake": "Point-to-Point",
  "ganheba-glacier-valley": "Point-to-Point",
  "meili-north-slope": "Mountain Loop",
  "qianhu-mountain-lakes": "Mountain Loop",
  "pudacuo-niru-trail": "Mountain Loop",
  "kongque-mountain-pass": "Mountain Loop",
};

const TRAIL_TAGS: Record<string, string[]> = {
  "tiger-leaping-gorge-high-trail": [
    "Canyon & Gorge",
    "Village-to-Village",
    "Snow Peaks",
    "Luggage Transfer",
  ],
  "wudi-lake-alpine-loop": [
    "High Altitude",
    "Alpine Lake",
    "Moss Forest",
    "Day Hike",
  ],
  "yubeng-sacred-waterfall": [
    "High Altitude",
    "Sacred Waterfall",
    "Prayer Flags",
    "Alpine Forest",
  ],
  "yubeng-ninong-canyon": [
    "Canyon & Gorge",
    "Downhill Exit",
    "River Valley",
    "Tibetan Villages",
  ],
  "yubeng-xidang-access": [
    "High Altitude",
    "Mountain Pass",
    "Shuttle Option",
    "Tibetan Villages",
  ],
  "yubeng-ice-lake": [
    "Glacial Lake",
    "High Altitude",
    "Closure Alert",
  ],
  "yubeng-nise-route": [
    "Alpine Forest",
    "High Altitude",
    "Restricted Zone",
  ],
  "yubeng-sacred-lake": [
    "High Altitude",
    "Alpine Lake",
    "Restricted Zone",
  ],
  "nanjiluo-alpine-lakes": [
    "Glacial Lakes",
    "High Altitude",
    "Closure Alert",
  ],
  "abuji-tso-traverse": [
    "Mountain Pass",
    "Alpine Lake",
    "Restricted Zone",
  ],
  "haba-black-lake": [
    "High Altitude",
    "Alpine Lake",
    "Restricted Zone",
  ],
  "ganheba-glacier-valley": [
    "Canyon & Gorge",
    "Glacier Valley",
    "Restricted Zone",
  ],
  "meili-north-slope": [
    "Expedition Loop",
    "High Altitude",
    "Restricted Zone",
  ],
  "qianhu-mountain-lakes": [
    "Alpine Lakes",
    "Spruce Forest",
    "Restricted Zone",
  ],
  "pudacuo-niru-trail": [
    "Alpine Pastures",
    "Mountain Loop",
    "Restricted Zone",
  ],
  "kongque-mountain-pass": [
    "Mountain Pass",
    "High Altitude",
    "Restricted Zone",
  ],
};

const YUBENG_SERIES_BASE = {
  slug: "yubeng-valley-series",
  name_en: "Yubeng Valley Series",
  name_zh: "雨崩徒步系列",
  subtitle_en:
    "6 Meili Snow Mountain routes — Parts 1–3 are open; Parts 4–6 (Ice Lake, Nise, Sacred Lake) carry active undeveloped-area closure warnings.",
  totalParts: 6,
} as const;

const TRAIL_SERIES_MAP: Record<string, TrailSeriesInfo> = {
  "yubeng-xidang-access": {
    ...YUBENG_SERIES_BASE,
    order: 1,
    partLabel: "Part 1 · Entry",
  },
  "yubeng-sacred-waterfall": {
    ...YUBENG_SERIES_BASE,
    order: 2,
    partLabel: "Part 2 · Day Hike",
  },
  "yubeng-ninong-canyon": {
    ...YUBENG_SERIES_BASE,
    order: 3,
    partLabel: "Part 3 · Exit",
  },
  "yubeng-ice-lake": {
    ...YUBENG_SERIES_BASE,
    order: 4,
    partLabel: "Part 4 · Ice Lake",
  },
  "yubeng-nise-route": {
    ...YUBENG_SERIES_BASE,
    order: 5,
    partLabel: "Part 5 · Nise Pass",
  },
  "yubeng-sacred-lake": {
    ...YUBENG_SERIES_BASE,
    order: 6,
    partLabel: "Part 6 · Sacred Lake",
  },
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
  const items = PILOT_DATASET.trails
    .filter(
      (t) => t.is_published && t.route_status !== "closed_permanent",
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
        series: TRAIL_SERIES_MAP[trail.slug],
      };
    });

  // Keep standalone routes first, then series routes in their Part 1 -> 2 -> 3 order
  return items.sort((a, b) => {
    const aOrder = a.series ? 100 + a.series.order : 0;
    const bOrder = b.series ? 100 + b.series.order : 0;
    return aOrder - bOrder;
  });
}

export function getTrailSeriesContext(slug: string): TrailSeriesContext | null {
  const currentSeries = TRAIL_SERIES_MAP[slug];
  if (!currentSeries) return null;

  const catalog = getCatalogItems();
  const siblings: TrailSeriesSibling[] = catalog
    .filter((item) => item.series?.slug === currentSeries.slug)
    .sort((a, b) => (a.series?.order ?? 0) - (b.series?.order ?? 0))
    .map((item) => ({
      slug: item.trail.slug,
      name_en: item.trail.name_en,
      name_zh: item.trail.name_zh,
      distance_km: item.trail.distance_km,
      elevation_gain_m: item.trail.elevation_gain_m,
      max_elevation_m: item.trail.max_elevation_m,
      routeType: item.routeType,
      order: item.series?.order ?? 0,
      partLabel: item.series?.partLabel ?? "",
      heroImage: item.heroImage,
    }));

  return {
    slug: currentSeries.slug,
    name_en: currentSeries.name_en,
    name_zh: currentSeries.name_zh,
    subtitle_en: currentSeries.subtitle_en,
    currentOrder: currentSeries.order,
    trails: siblings,
  };
}
