import { getCatalogItems } from "@/lib/catalog";
import type { PublicLodging, Trail } from "@/lib/schemas";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailPhotos } from "@/lib/trail-photos";
import {
  getTrailTransportOptions,
  type TrailTransportOptions,
} from "@/lib/trail-transport";
import { absoluteUrl, isSeoIndexableTrail } from "./site";

export type LogisticsHubGroup =
  | "Lijiang & Gorge"
  | "Shangri-La"
  | "Deqin & Yubeng"
  | "Weixi & Degong";

export interface TrailLogisticsGuide {
  trail: Trail;
  lodging: PublicLodging[];
  transport: TrailTransportOptions;
  hubGroup: LogisticsHubGroup;
  heroImage: string;
  heroAlt: string;
  seasonWindow: string;
  isOpen: boolean;
}

const TRAIL_HUB_GROUP_MAP: Record<string, LogisticsHubGroup> = {
  "tiger-leaping-gorge-high-trail": "Lijiang & Gorge",
  "haba-black-lake": "Lijiang & Gorge",
  "ganheba-glacier-valley": "Lijiang & Gorge",
  "wudi-lake-alpine-loop": "Shangri-La",
  "abuji-tso-traverse": "Shangri-La",
  "qianhu-mountain-lakes": "Shangri-La",
  "pudacuo-niru-trail": "Shangri-La",
  "yubeng-xidang-access": "Deqin & Yubeng",
  "yubeng-sacred-waterfall": "Deqin & Yubeng",
  "yubeng-ninong-canyon": "Deqin & Yubeng",
  "yubeng-ice-lake": "Deqin & Yubeng",
  "yubeng-nise-route": "Deqin & Yubeng",
  "yubeng-sacred-lake": "Deqin & Yubeng",
  "meili-north-slope": "Deqin & Yubeng",
  "nanjiluo-alpine-lakes": "Weixi & Degong",
  "kongque-mountain-pass": "Weixi & Degong",
};

function resolveHubGroup(trail: Trail): LogisticsHubGroup {
  const mapped = TRAIL_HUB_GROUP_MAP[trail.slug];
  if (mapped) return mapped;
  const region = `${trail.region_en} ${trail.province_en}`.toLowerCase();
  if (region.includes("lijiang")) return "Lijiang & Gorge";
  if (region.includes("deqin") || region.includes("yubeng")) {
    return "Deqin & Yubeng";
  }
  if (region.includes("weixi") || region.includes("degong")) {
    return "Weixi & Degong";
  }
  return "Shangri-La";
}

export function getAllTrailLogisticsGuides(): TrailLogisticsGuide[] {
  const catalogItems = getCatalogItems();
  const tlg = catalogItems.find(
    (i) => i.trail.slug === "tiger-leaping-gorge-high-trail",
  );
  const openRest = catalogItems.filter(
    (i) =>
      i.trail.slug !== tlg?.trail.slug && isSeoIndexableTrail(i.trail),
  );
  const otherRest = catalogItems.filter(
    (i) =>
      i.trail.slug !== tlg?.trail.slug && !isSeoIndexableTrail(i.trail),
  );

  const ordered = [...(tlg ? [tlg] : []), ...openRest, ...otherRest];
  const guides: TrailLogisticsGuide[] = [];

  for (const item of ordered) {
    const detail = getPublicTrailBySlug(item.trail.slug);
    if (!detail) continue;

    guides.push({
      trail: detail.trail,
      lodging: detail.lodging,
      transport: getTrailTransportOptions(detail.trail.slug),
      hubGroup: resolveHubGroup(detail.trail),
      heroImage: item.heroImage,
      heroAlt: item.heroAlt,
      seasonWindow: item.seasonWindow,
      isOpen: isSeoIndexableTrail(detail.trail),
    });
  }

  return guides;
}

export function getOpenTrailLogisticsGuides(): TrailLogisticsGuide[] {
  return getAllTrailLogisticsGuides().filter((g) => g.isOpen);
}

export function buildLodgingHubJsonLd(guides: TrailLogisticsGuide[]) {
  const seenKeys = new Set<string>();
  const itemListElement: Array<Record<string, unknown>> = [];
  let position = 1;

  for (const guide of guides) {
    const { trail, lodging } = guide;
    const photos = getTrailPhotos(trail.slug);
    const imageUrl = absoluteUrl(photos[0]?.src ?? guide.heroImage);

    for (const stay of lodging) {
      const uniqueKey = `${trail.slug}::${stay.id}`;
      if (seenKeys.has(uniqueKey)) continue;
      seenKeys.add(uniqueKey);

      const priceRange =
        stay.price_tier === "budget"
          ? "$"
          : stay.price_tier === "midrange"
            ? "$$"
            : "$$$";

      itemListElement.push({
        "@type": "ListItem",
        position: position++,
        item: {
          "@type": "LodgingBusiness",
          name: `${stay.name_en} (${stay.name_zh})`,
          description: stay.notes_en,
          url: absoluteUrl(`/lodging#${trail.slug}`),
          image: imageUrl,
          priceRange,
          address: {
            "@type": "PostalAddress",
            streetAddress: stay.address_en,
            addressRegion: trail.province_en,
            addressLocality: trail.region_en,
            addressCountry: "CN",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: stay.location.coordinates[1],
            longitude: stay.location.coordinates[0],
          },
        },
      });
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Yunnan Hiking Lodging & Transportation Guide",
    description:
      "Passport-verified mountain guesthouses, trailhead shuttles, 4WD transfer options, and local booking support across northwestern Yunnan trekking corridors.",
    url: absoluteUrl("/lodging"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: itemListElement.length,
      itemListElement,
    },
  };
}
