import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailSeriesContext } from "@/lib/catalog";
import { getTrailPhotos } from "@/lib/trail-photos";
import { getTrailTransportOptions } from "@/lib/trail-transport";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  isSeoIndexableTrail,
  SITE_NAME,
} from "@/lib/seo/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";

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
      title: "Passport & Access Guide Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { trail } = detail;
  const heroPhoto = getTrailPhotos(slug)[0];
  const title = `${trail.name_en}: Foreign Passport & Trail Access Guide`;
  const description = `Entry requirements, passport check-in rules, verified trailhead transit, and open route boundaries for international hikers on ${trail.name_en}.`;
  const canonical = absoluteUrl(`/trails/${slug}/access-foreign-passport`);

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

export default async function TrailForeignAccessPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);

  if (!detail || !isSeoIndexableTrail(detail.trail)) {
    notFound();
  }

  const { trail, lodging: stays } = detail;
  const seriesContext = getTrailSeriesContext(slug);
  const transport = getTrailTransportOptions(slug);
  const pagePath = `/trails/${slug}/access-foreign-passport`;

  const faqs = [
    {
      question: `Can foreign passport holders hike ${trail.name_en} without a tour group?`,
      answer: `Yes. ${trail.name_en} is accessible for independent international hikers carrying their original physical passport. ${trail.compliance_notes_en}`,
    },
    {
      question: `What passport check-in rules apply when staying near ${trail.name_en}?`,
      answer: `Under China's Exit and Entry Administration Law (Article 38), travelers must carry their physical passport and ensure accommodation is registered within 24 hours of arrival. Licensed hotels and verified village guesthouses handle check-in registration at the front desk; travelers can call the 12367 multilingual immigration hotline for support.`,
    },
    {
      question: `How should hikers stage transit to ${trail.name_en}?`,
      answer: `Most hikers stage from ${transport.gatewayHubs.join(" or ")} toward ${transport.inboundLabel} (${transport.vehicleOptions.join(" / ")}).`,
    },
  ];

  return (
    <article className="pb-24">
      <JsonLdScript data={buildFaqJsonLd(faqs)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Yunnan", path: "/destinations/yunnan" },
          { name: trail.name_en, path: `/trails/${slug}` },
          { name: "Passport & Access Guide", path: pagePath },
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
            <span className="text-[#181A18]">Passport &amp; Access</span>
          </nav>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                Entry &amp; Logistics Brief · {trail.region_en}
              </p>
              <h1 className="font-editorial text-3xl leading-[1.08] text-[#181A18] sm:text-4xl">
                {trail.name_en}: Foreign Passport &amp; Access Guide
              </h1>
              <p className="font-cjk text-sm text-[#5A5E58]">
                {trail.name_zh} · {trail.province_en}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/trails/${slug}/book`}
                className="inline-flex items-center gap-2 rounded-sm bg-[#1E3A2F] px-5 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
              >
                <span>Local Booking Support</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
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
        {/* Route Scope & Passport Rules */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1E3A2F]">
              Verified Open Corridor
            </p>
            <h2 className="font-editorial text-2xl text-[#181A18]">
              Trail boundaries &amp; ticket notes
            </h2>
            <p className="text-sm leading-relaxed text-[#5A5E58]">
              {trail.compliance_notes_en}
            </p>
            <p className="font-cjk text-xs leading-relaxed text-[#5A5E58]">
              {trail.compliance_notes_zh}
            </p>

            {seriesContext && (
              <div className="border-t border-[#DDD8CD] pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                  Related {seriesContext.name_en} Routes
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {seriesContext.trails.slice(0, 3).map((sibling) => (
                    <Link
                      key={sibling.slug}
                      href={`/trails/${sibling.slug}`}
                      className="rounded-xs border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-1 text-xs text-[#181A18] hover:border-[#181A18]"
                    >
                      {sibling.name_en}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
              Passport Rules
            </p>
            <h2 className="font-editorial text-2xl text-[#181A18]">
              Physical passport &amp; 24h registration
            </h2>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[#5A5E58]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">Article 38 carry:</strong>{" "}
                  Bring your original physical passport for scenic ticket
                  purchase, rail boarding, and hotel check-in.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A2F]" />
                <span>
                  <strong className="text-[#181A18]">
                    24-hour accommodation registration:
                  </strong>{" "}
                  Verified corridor inns submit guest check-in records on
                  arrival; for immigration questions dial the{" "}
                  <strong className="text-[#181A18]">12367</strong>{" "}
                  multilingual service line.
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Verified Transit Staging */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
            2026 Transit Staging
          </p>
          <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
            Getting to and from {trail.name_en}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xs border border-[#DDD8CD] bg-[#F5F2EB]/70 p-4">
              <p className="font-mono text-[10px] uppercase text-[#848880]">
                Gateway Hubs
              </p>
              <p className="mt-1 font-semibold text-[#181A18]">
                {transport.gatewayHubs.join(" / ")}
              </p>
            </div>
            <div className="rounded-xs border border-[#DDD8CD] bg-[#F5F2EB]/70 p-4">
              <p className="font-mono text-[10px] uppercase text-[#848880]">
                Trailhead Access
              </p>
              <p className="mt-1 text-[#181A18]">{transport.inboundLabel}</p>
            </div>
            <div className="rounded-xs border border-[#DDD8CD] bg-[#F5F2EB]/70 p-4">
              <p className="font-mono text-[10px] uppercase text-[#848880]">
                Transport Options
              </p>
              <p className="mt-1 text-[#181A18]">
                {transport.vehicleOptions.join(" · ")}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-[#5A5E58]">{transport.luggageNote}</p>
        </section>

        {/* Linked Flagship Stays */}
        {stays.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-editorial text-2xl text-[#181A18]">
                Foreign-passport corridor stays
              </h2>
              <Link
                href="/lodging"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1E3A2F] hover:underline"
              >
                <span>Full Lodging &amp; Transportation Guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {stays.map((lodge) => (
                <Link
                  key={`${trail.slug}::${lodge.id}`}
                  href={`/lodging#${trail.slug}`}
                  className="flex items-center justify-between gap-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-4 transition hover:border-[#181A18]"
                >
                  <div className="min-w-0">
                    <p className="font-editorial text-lg text-[#181A18]">
                      {lodge.name_en}
                    </p>
                    <p className="font-cjk text-xs text-[#5A5E58]">
                      {lodge.name_zh} · {lodge.address_en}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#1E3A2F]" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <h2 className="font-editorial text-2xl text-[#181A18]">
            Access &amp; passport FAQ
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
