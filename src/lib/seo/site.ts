import type { PublicTrailDetail, Trail } from "@/lib/schemas";
import { getCatalogItems, type CatalogTrailItem } from "@/lib/catalog";
import type { TrailTransportOptions } from "@/lib/trail-transport";

export const SITE_NAME = "GoYonder";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://goyonderchina.com"
).replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function isSeoIndexableTrail(
  trail: Pick<Trail, "is_published" | "route_status">,
): boolean {
  return (
    trail.is_published &&
    (trail.route_status === "open" || trail.route_status === "seasonal_open")
  );
}

export function getIndexableCatalogItems(): CatalogTrailItem[] {
  return getCatalogItems().filter((item) => isSeoIndexableTrail(item.trail));
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export function buildFaqJsonLd(faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildTrailJsonLd(
  detail: PublicTrailDetail,
  heroImagePath: string,
) {
  const { trail, pois } = detail;
  const coords = trail.overview_geom.coordinates;
  const midCoord =
    coords[Math.floor(coords.length / 2)] ??
    pois[0]?.location.coordinates ??
    [100.1, 27.2];

  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: `${trail.name_en} (${trail.name_zh})`,
    description: trail.summary_en,
    url: absoluteUrl(`/trails/${trail.slug}`),
    image: absoluteUrl(heroImagePath),
    touristType: "Self-Guided International Hikers",
    address: {
      "@type": "PostalAddress",
      addressRegion: trail.province_en,
      addressLocality: trail.region_en,
      addressCountry: "CN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: midCoord[1],
      longitude: midCoord[0],
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Distance",
        value: `${trail.distance_km} km`,
      },
      {
        "@type": "PropertyValue",
        name: "Elevation Gain",
        value: `+${trail.elevation_gain_m} m`,
      },
      {
        "@type": "PropertyValue",
        name: "Max Elevation",
        value: `${trail.max_elevation_m} m`,
      },
      {
        "@type": "PropertyValue",
        name: "Difficulty",
        value: trail.difficulty,
      },
    ],
  };
}

export function buildTrailFaqs(
  detail: PublicTrailDetail,
  transport: TrailTransportOptions,
): FaqEntry[] {
  const { trail, lodging } = detail;
  const stayNames =
    lodging.length > 0
      ? lodging.map((l) => l.name_en).join(", ")
      : "gateway basecamp inns in the nearby town";
  const daysText =
    trail.min_days === trail.max_days
      ? `${trail.min_days} day${trail.min_days === 1 ? "" : "s"}`
      : `${trail.min_days}–${trail.max_days} days`;

  return [
    {
      question: `How long does ${trail.name_en} take and how difficult is it?`,
      answer: `${trail.name_en} covers ${trail.distance_km} km with +${trail.elevation_gain_m} m of climbing up to ${trail.max_elevation_m} m, typically completed in ${daysText} (${trail.difficulty} grade).`,
    },
    {
      question: `How do international hikers reach ${trail.name_en}?`,
      answer: `Hikers usually stage from ${transport.gatewayHubs.join(" or ")} toward ${transport.inboundLabel}, using ${transport.vehicleOptions.join(" or ")}.`,
    },
    {
      question: `Can foreign passport holders stay along ${trail.name_en}?`,
      answer: `Yes. Verified foreign-guest corridor options include ${stayNames}. Carry your physical passport for check-in, or use GoYonder Local Booking Support for Mandarin confirmation.`,
    },
  ];
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  dateModified: string;
  imagePath: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url: absoluteUrl(params.path),
    image: absoluteUrl(params.imagePath),
    dateModified: params.dateModified,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
