import type { MetadataRoute } from "next";
import { absoluteUrl, getIndexableCatalogItems } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const openItems = getIndexableCatalogItems();

  const latestTrailDate =
    openItems
      .map((i) => i.trail.compliance_verified_at)
      .filter((d): d is string => Boolean(d))
      .sort()
      .at(-1) ?? "2026-12-08T00:00:00Z";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(latestTrailDate),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/trails"),
      lastModified: new Date(latestTrailDate),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/destinations/yunnan"),
      lastModified: new Date(latestTrailDate),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: absoluteUrl("/lodging"),
      lastModified: new Date(latestTrailDate),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/guides/china-gps-offset-gcj02-garmin-gaia"),
      lastModified: new Date("2026-12-09T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
  ];

  const trailRoutes: MetadataRoute.Sitemap = openItems.flatMap((item) => {
    const lastMod = item.trail.compliance_verified_at
      ? new Date(item.trail.compliance_verified_at)
      : new Date(latestTrailDate);
    return [
      {
        url: absoluteUrl(`/trails/${item.trail.slug}`),
        lastModified: lastMod,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
      {
        url: absoluteUrl(`/trails/${item.trail.slug}/gpx-garmin-wgs84`),
        lastModified: lastMod,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
      {
        url: absoluteUrl(
          `/trails/${item.trail.slug}/access-foreign-passport`,
        ),
        lastModified: lastMod,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      },
    ];
  });

  return [...staticRoutes, ...trailRoutes];
}
