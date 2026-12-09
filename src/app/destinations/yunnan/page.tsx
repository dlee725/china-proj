import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getTrailTransportOptions } from "@/lib/trail-transport";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  getIndexableCatalogItems,
  SITE_NAME,
} from "@/lib/seo/site";
import { getOpenTrailLogisticsGuides } from "@/lib/seo/lodging-catalog";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { YunnanHubClient } from "@/components/seo/YunnanHubClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yunnan Self-Guided Hiking Hub — Open Trails, Altitude & Passports",
  description:
    "Plan self-guided mountain hikes in Yunnan, China for international travelers: legally open routes across Tiger Leaping Gorge, Shangri-La, and Yubeng Valley, plus passport and GPX guides.",
  alternates: { canonical: absoluteUrl("/destinations/yunnan") },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Yunnan Self-Guided Hiking Hub — GoYonder",
    description:
      "Legally open trekking corridors in northwestern Yunnan with verified GPX tracks, seasonal advice, and local booking support.",
    url: absoluteUrl("/destinations/yunnan"),
    images: [
      {
        url: "/images/trails/tiger-leaping-gorge-hero.jpg",
        alt: "Tiger Leaping Gorge High Trail in Yunnan, China",
      },
    ],
  },
};

export default function YunnanDestinationPage() {
  const openItems = getIndexableCatalogItems();
  const rows = openItems.map((item) => ({
    item,
    transport: getTrailTransportOptions(item.trail.slug),
  }));
  const flagshipStays = getOpenTrailLogisticsGuides().flatMap((guide) =>
    guide.lodging.map((lodging) => ({
      key: `${guide.trail.slug}::${lodging.id}`,
      trail: guide.trail,
      lodging,
    })),
  );

  const faqs = [
    {
      question: "When is the best season to hike in northwestern Yunnan?",
      answer:
        "April to June and September to November offer the clearest skies and driest trails across Tiger Leaping Gorge, Shangri-La, and Yubeng Valley. July and August bring monsoon rain and occasional canyon rockfall advisories.",
    },
    {
      question: "Can foreign passport holders hike Tiger Leaping Gorge and Yubeng independently?",
      answer:
        "Yes. The Tiger Leaping Gorge High Trail, Wudi Lake Alpine Loop, and core Yubeng Valley corridors (Xidang access, Sacred Waterfall, and Ninong Canyon) are open to international hikers carrying their physical passport.",
    },
    {
      question: "How do I book mountain guesthouses that only communicate in Mandarin?",
      answer:
        "Many trailhead inns manage rooms through WeChat rather than international instant booking sites. You can use GoYonder Local Booking Support to confirm foreign-passport acceptance and hold your room.",
    },
  ];

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Yunnan Self-Guided Hiking Hub",
    description: metadata.description,
    url: absoluteUrl("/destinations/yunnan"),
    hasPart: openItems.map((item) => ({
      "@type": "TouristAttraction",
      name: `${item.trail.name_en} (${item.trail.name_zh})`,
      url: absoluteUrl(`/trails/${item.trail.slug}`),
    })),
  };

  return (
    <article className="pb-24">
      <JsonLdScript data={collectionJsonLd} />
      <JsonLdScript data={buildFaqJsonLd(faqs)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Yunnan Hiking Hub", path: "/destinations/yunnan" },
        ])}
      />

      {/* Editorial Header */}
      <header className="border-b border-[#DDD8CD] bg-[#F5F2EB]">
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8 sm:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A5E58]"
          >
            <Link href="/" className="hover:text-[#181A18] hover:underline">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">Yunnan</span>
          </nav>

          <div className="mt-5 max-w-3xl space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Regional Pillar Guide · Northwestern Yunnan
            </p>
            <h1 className="font-editorial text-4xl leading-[1.06] tracking-tight text-[#181A18] sm:text-5xl">
              Self-Guided Mountain Trekking in Yunnan
            </h1>
            <p className="font-cjk text-base text-[#5A5E58]">
              云南高海拔徒步目的地指南 · 丽江 / 香格里拉 / 梅里雪山雨崩
            </p>
            <p className="text-[15px] leading-relaxed text-[#5A5E58]">
              Northwestern Yunnan links high-speed rail hubs in Lijiang and
              Shangri-La to world-class canyon and alpine corridors ranging from
              2,678 m to 4,202 m—with verified village inns and clean offline
              tracks.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] space-y-12 px-4 pt-10 sm:px-8">
        <YunnanHubClient rows={rows} />

        {/* Foreign Passport & High-Altitude Essentials */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6 lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              International Hiker Essentials
            </p>
            <h2 className="font-editorial text-2xl text-[#181A18]">
              Foreign passport &amp; entry checklist
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-[#5A5E58]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">
                    Carry your physical passport:
                  </strong>{" "}
                  Scenic ticket gates, high-speed rail stations, and mountain
                  guesthouses require your original physical passport rather than
                  phone photos.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">
                    Acclimatize before Yubeng or Wudi Lake:
                  </strong>{" "}
                  Spend 1–2 nights in Lijiang (2,400 m) or Shangri-La (3,280 m)
                  before ascending toward 3,700 m+ passes.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">
                    Check offline navigation in advance:
                  </strong>{" "}
                  Read our{" "}
                  <Link
                    href="/guides/china-gps-offset-gcj02-garmin-gaia"
                    className="font-medium text-[#1E3A2F] underline"
                  >
                    China GPS Offset Guide for Garmin &amp; Gaia
                  </Link>{" "}
                  before syncing tracks to your watch or phone.
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6 lg:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5E58]">
              Corridor Stays &amp; Transfers ({flagshipStays.length})
            </p>
            <h2 className="font-editorial text-2xl text-[#181A18]">
              Passport-verified trailhead stays
            </h2>
            <div className="divide-y divide-[#DDD8CD] text-xs">
              {flagshipStays.map((entry) => (
                <Link
                  key={entry.key}
                  href={`/lodging#${entry.trail.slug}`}
                  className="flex items-center justify-between gap-3 py-2.5 hover:text-[#1E3A2F]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#181A18]">
                      {entry.lodging.name_en}
                    </p>
                    <p className="font-cjk truncate text-[11px] text-[#5A5E58]">
                      {entry.lodging.name_zh} · {entry.trail.name_en}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#5A5E58]" />
                </Link>
              ))}
            </div>
            <Link
              href="/lodging"
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#181A18] bg-[#181A18] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:border-[#1E3A2F] hover:bg-[#1E3A2F]"
            >
              <span>Open Full Lodging &amp; Transportation Guide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5E58]">
            FAQ
          </p>
          <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
            Yunnan hiking questions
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
