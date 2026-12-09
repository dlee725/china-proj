import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailPhotos } from "@/lib/trail-photos";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  isSeoIndexableTrail,
  SITE_NAME,
} from "@/lib/seo/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { GpxDownloadButton } from "@/components/seo/GpxDownloadButton";
import { ElevationProfileChart } from "@/components/trail/ElevationProfileChart";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);
  if (!detail || !isSeoIndexableTrail(detail.trail)) {
    return {
      title: "GPS & Offline Map Guide Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { trail } = detail;
  const heroPhoto = getTrailPhotos(slug)[0];
  const title = `${trail.name_en} GPS Track & Offline Map Guide`;
  const description = `Download the verified offline GPX track, elevation profile, and waypoint table for ${trail.name_en} (${trail.distance_km} km) for Garmin, Gaia GPS, and Apple Watch.`;
  const canonical = absoluteUrl(`/trails/${slug}/gpx-garmin-wgs84`);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description,
      url: canonical,
      images: heroPhoto
        ? [{ url: heroPhoto.src, alt: heroPhoto.alt_en }]
        : undefined,
    },
  };
}

export default async function TrailGpsGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);

  if (!detail || !isSeoIndexableTrail(detail.trail)) {
    notFound();
  }

  const { trail, stages, pois } = detail;
  const sortedStages = [...stages].sort(
    (a, b) => a.stage_number - b.stage_number,
  );
  const pagePath = `/trails/${slug}/gpx-garmin-wgs84`;

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to load ${trail.name_en} onto Garmin, Gaia GPS, or Apple Watch`,
    description: `Download and verify the offline GPX route file for ${trail.name_en}.`,
    step: [
      {
        "@type": "HowToStep",
        name: "Download the verified GPX file",
        text: `Save ${trail.slug}.gpx to your phone or computer before leaving town.`,
      },
      {
        "@type": "HowToStep",
        name: "Import into your hiking app or watch",
        text: "Open the file in Garmin Explore, Gaia GPS, Organic Maps, or WorkOutDoors so it syncs offline.",
      },
      {
        "@type": "HowToStep",
        name: "Download offline terrain maps",
        text: "Cache regional topographic map tiles over Wi-Fi so trail contours display without mobile signal.",
      },
    ],
  };

  const faqs = [
    {
      question: `Does this GPX file match OpenStreetMap and Garmin base maps on ${trail.name_en}?`,
      answer: `Yes. The ${trail.distance_km} km track and all ${pois.length} waypoints are aligned to standard global GPS coordinates so they match OpenTopoMap, Garmin Explore, Gaia GPS, and Organic Maps without map shift.`,
    },
    {
      question: `How many stages and waypoints are included in the ${trail.name_en} download?`,
      answer: `The GPX file includes ${sortedStages.length} trail segment${sortedStages.length === 1 ? "" : "s"} with elevation data up to ${trail.max_elevation_m} m and ${pois.length} marked trailhead, viewpoint, and exit waypoints.`,
    },
  ];

  return (
    <article className="pb-24">
      <JsonLdScript data={howToJsonLd} />
      <JsonLdScript data={buildFaqJsonLd(faqs)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Yunnan", path: "/destinations/yunnan" },
          { name: trail.name_en, path: `/trails/${slug}` },
          { name: "GPS & Offline Map Guide", path: pagePath },
        ])}
      />

      <header className="border-b border-[#DDD8CD] bg-[#F5F2EB]">
        <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-8 sm:py-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A5E58]"
          >
            <Link href="/" className="hover:text-[#181A18] hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/trails/${slug}`}
              className="hover:text-[#181A18] hover:underline"
            >
              {trail.name_en}
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">GPS &amp; Offline Map</span>
          </nav>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                Offline Navigation · {trail.region_en}
              </p>
              <h1 className="font-editorial text-3xl leading-[1.08] text-[#181A18] sm:text-4xl">
                {trail.name_en}: GPS Track &amp; Offline Map Setup
              </h1>
              <p className="font-cjk text-sm text-[#5A5E58]">
                {trail.name_zh} · {trail.distance_km} km · +
                {trail.elevation_gain_m} m
              </p>
              <p className="text-sm leading-relaxed text-[#5A5E58]">
                Download a clean, contour-checked route file ready for Garmin
                watches, Gaia GPS, Organic Maps, and Apple Watch without mobile
                service.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GpxDownloadButton
                trail={trail}
                stages={sortedStages}
                pois={pois}
              />
              <Link
                href={`/trails/${slug}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-4 py-2.5 font-mono text-xs text-[#181A18] hover:border-[#181A18]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Trail Guide</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1160px] space-y-8 px-4 pt-8 sm:px-8">
        {/* Elevation Profile Preview */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
          <ElevationProfileChart stages={sortedStages} />
        </section>

        {/* Device Import Steps & Map Accuracy */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1E3A2F]">
              Device Setup
            </p>
            <h2 className="font-editorial text-2xl text-[#181A18]">
              Garmin, Gaia GPS &amp; Apple Watch import
            </h2>
            <ul className="space-y-2.5 text-sm text-[#5A5E58]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">Garmin Watches:</strong>{" "}
                  Open the downloaded <code className="font-mono">.gpx</code>{" "}
                  in Garmin Connect or Garmin Explore, save as a Course, and
                  send to your watch.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">
                    Gaia GPS / Organic Maps:
                  </strong>{" "}
                  Import the GPX file directly and pre-download Yunnan topo map
                  tiles before departing town.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">Apple Watch:</strong>{" "}
                  Import into WorkOutDoors or Footpath with offline vector map
                  regions cached over Wi-Fi.
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
            <div className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                Track Verification
              </p>
              <h2 className="font-editorial text-2xl text-[#181A18]">
                Why verified tracks matter in China
              </h2>
              <p className="text-sm leading-relaxed text-[#5A5E58]">
                Tracks pulled straight from Chinese domestic apps often shift
                hundreds of meters on international watches and trail apps.
                Every route on GoYonder is audited against topographic terrain
                so junctions, river crossings, and passes line up accurately.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#DDD8CD] pt-4">
              <Link
                href={`/trails/${slug}/book`}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#1E3A2F] px-4 py-2 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
              >
                <span>Local Booking Support</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/trails/${slug}/access-foreign-passport`}
                className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-3.5 py-2 font-mono text-xs text-[#181A18] hover:border-[#181A18]"
              >
                Passport &amp; Access Guide
              </Link>
            </div>
          </div>
        </section>

        {/* Waypoint Table */}
        {pois.length > 0 && (
          <section className="space-y-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                Included in GPX
              </p>
              <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                Trailhead &amp; route waypoints ({pois.length})
              </h2>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDD8CD] bg-[#EFECE3] font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                    <th className="px-4 py-3 font-medium">Waypoint</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Elevation</th>
                    <th className="px-4 py-3 font-medium">Field Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD8CD]">
                  {pois.map((poi) => (
                    <tr key={poi.id}>
                      <td className="px-4 py-3 font-medium text-[#181A18]">
                        {poi.name_en}{" "}
                        <span className="font-cjk font-normal text-[#5A5E58]">
                          ({poi.name_zh})
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] uppercase text-[#5A5E58]">
                        {poi.category.replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-[#181A18]">
                        {poi.elevation_m !== null ? `${poi.elevation_m} m` : "—"}
                      </td>
                      <td className="px-4 py-3 text-[#5A5E58]">
                        {poi.notes_en}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
