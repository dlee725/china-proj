import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import {
  absoluteUrl,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  getIndexableCatalogItems,
  SITE_NAME,
} from "@/lib/seo/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";

export const dynamic = "force-dynamic";

const PAGE_PATH = "/guides/china-gps-offset-gcj02-garmin-gaia";

export const metadata: Metadata = {
  title: "China GPS Offset Guide (GCJ-02 vs WGS-84) for Garmin & Gaia GPS",
  description:
    "Why hiking tracks from Chinese apps shift 100–700 m on Garmin, Gaia GPS, Organic Maps, and Apple Watch—and how to use verified WGS-84 GPX routes in Yunnan.",
  alternates: { canonical: absoluteUrl(PAGE_PATH) },
  openGraph: {
    type: "article",
    siteName: SITE_NAME,
    title: "China GPS Offset Guide (GCJ-02 vs WGS-84) for Garmin & Gaia GPS",
    description:
      "Avoid the 100–700 m China map coordinate shift when importing GPX tracks into Garmin, Gaia GPS, and Apple Watch.",
    url: absoluteUrl(PAGE_PATH),
    images: [
      {
        url: "/images/trails/wudi-lake-hero.jpg",
        alt: "High alpine lake hiking terrain in Shangri-La, Yunnan",
      },
    ],
  },
};

export default function ChinaGpsOffsetGuidePage() {
  const openTrails = getIndexableCatalogItems();

  const faqs = [
    {
      question: "Why do Chinese GPX tracks look shifted by 500 meters on Garmin or Gaia GPS?",
      answer:
        "Domestic Chinese map platforms apply the GCJ-02 (or BD-09) obfuscation offset to coordinates inside China. When you load a raw GCJ-02 track onto international GPS watches or OpenStreetMap layers expecting WGS-84 (EPSG:4326), the line shifts 100–700 meters off the real ridge or valley.",
    },
    {
      question: "Are GoYonder GPX downloads already converted to WGS-84?",
      answer:
        "Yes. Every GPX file exported from GoYonder is audited and stored in standard WGS-84 (EPSG:4326), aligning directly with Garmin watches, Gaia GPS, Organic Maps, Apple Watch apps, and OpenTopoMap.",
    },
    {
      question: "Which offline map apps work best for international hikers in Yunnan?",
      answer:
        "Gaia GPS, Organic Maps, Garmin Explore, and WorkOutDoors (Apple Watch) all run globally without mainland logins and render WGS-84 GPX files accurately when topographic tiles are downloaded before leaving town.",
    },
  ];

  return (
    <article className="pb-24">
      <JsonLdScript
        data={buildArticleJsonLd({
          title:
            "China GPS Offset Guide (GCJ-02 vs WGS-84) for Garmin & Gaia GPS",
          description: String(metadata.description ?? ""),
          path: PAGE_PATH,
          dateModified: "2026-12-09T00:00:00Z",
          imagePath: "/images/trails/wudi-lake-hero.jpg",
        })}
      />
      <JsonLdScript data={buildFaqJsonLd(faqs)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Yunnan Hiking Hub", path: "/destinations/yunnan" },
          { name: "China GPS Offset Guide", path: PAGE_PATH },
        ])}
      />

      <header className="border-b border-[#DDD8CD] bg-[#F5F2EB]">
        <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-8 sm:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A5E58]"
          >
            <Link href="/" className="hover:text-[#181A18] hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/destinations/yunnan"
              className="hover:text-[#181A18] hover:underline"
            >
              Yunnan
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">GPS Offset Guide</span>
          </nav>

          <div className="mt-5 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Technical Field Briefing
            </p>
            <h1 className="font-editorial text-3xl leading-[1.08] text-[#181A18] sm:text-5xl">
              China GPS Offset Explained: GCJ-02 vs. WGS-84 for Garmin &amp;
              Gaia GPS
            </h1>
            <p className="text-[15px] leading-relaxed text-[#5A5E58]">
              If you import a hiking track downloaded from a domestic Chinese
              app onto a Garmin watch, Gaia GPS, or Apple Watch, your route line
              can appear 100–700 meters off the actual trail. Here is why that
              happens and how to verify clean navigation before heading into the
              mountains.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1040px] space-y-10 px-4 pt-10 sm:px-8">
        {/* Core Explanation */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
              The Problem
            </p>
            <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
              Why GCJ-02 &amp; BD-09 drift 100–700 m
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5E58]">
              Chinese consumer mapping apps (including Amap, Baidu Maps, and
              tracks exported un-converted from domestic outdoor portals) shift
              latitude and longitude using the non-linear{" "}
              <strong className="text-[#181A18]">GCJ-02</strong> or{" "}
              <strong className="text-[#181A18]">BD-09</strong> datum. On
              OpenStreetMap or OpenTopoMap basemaps, a GCJ-02 track cuts across
              rivers, cliff bands, and opposite canyon walls.
            </p>
          </div>

          <div className="rounded-sm border border-[#1E3A2F]/30 bg-[#FDFCF9] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1E3A2F]">
              The Fix
            </p>
            <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
              Strict WGS-84 (EPSG:4326) GPX tracks
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5E58]">
              International GPS hardware—Garmin Fenix/inReach, Suunto, Coros,
              Apple Watch, Gaia GPS, and Organic Maps—operates natively in{" "}
              <strong className="text-[#181A18]">WGS-84 (EPSG:4326)</strong>.
              Every GoYonder track is converted and visually audited against
              OpenTopoMap terrain contours before publication.
            </p>
          </div>
        </section>

        {/* Pre-Hike Verification Checklist */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
            Pre-Departure Workflow
          </p>
          <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
            3 steps before leaving Lijiang or Shangri-La
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#5A5E58]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
              <span>
                Download offline OpenTopoMap or OpenStreetMap map tiles in Gaia
                GPS, Organic Maps, or Garmin Explore over hotel Wi-Fi.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
              <span>
                Import the verified trail GPX from GoYonder and confirm
                trailhead pins snap cleanly onto roadheads and river crossings.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
              <span>
                Keep your phone in low-power airplane mode in cold alpine valleys
                and carry a 10,000 mAh power bank.
              </span>
            </li>
          </ul>
        </section>

        {/* Direct Links to Open Trail GPX Utilities */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                Ready to Download
              </p>
              <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                Verified Yunnan GPX route guides ({openTrails.length})
              </h2>
            </div>
            <Link
              href="/destinations/yunnan"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1E3A2F] hover:underline"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>View Yunnan Hiking Hub</span>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {openTrails.map((item) => (
              <Link
                key={item.trail.id}
                href={`/trails/${item.trail.slug}/gpx-garmin-wgs84`}
                className="flex items-center justify-between gap-3 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-4 transition hover:border-[#181A18]"
              >
                <div className="min-w-0">
                  <p className="font-editorial truncate text-lg text-[#181A18]">
                    {item.trail.name_en}
                  </p>
                  <p className="font-mono text-[11px] text-[#5A5E58] tabular-nums">
                    {item.trail.distance_km} km · +{item.trail.elevation_gain_m}{" "}
                    m · {item.trail.max_elevation_m} m max
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#1E3A2F]" />
              </Link>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <h2 className="font-editorial text-2xl text-[#181A18]">
            Common GPS questions in China
          </h2>
          <dl className="mt-4 divide-y divide-[#DDD8CD]">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-4">
                <dt className="text-sm font-bold text-[#181A18]">
                  {faq.question}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-[#5A5E58]">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  );
}
