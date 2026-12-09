import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailSeriesContext } from "@/lib/catalog";
import { getTrailPhotos } from "@/lib/trail-photos";
import { getTrailTransportOptions } from "@/lib/trail-transport";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildTrailFaqs,
  buildTrailJsonLd,
  isSeoIndexableTrail,
  SITE_NAME,
} from "@/lib/seo/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { V2TrailDetailClient } from "@/components/v2/V2TrailDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);
  if (!detail) {
    return {
      title: "Trail Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { trail } = detail;
  const heroPhoto = getTrailPhotos(slug)[0];
  const indexable = isSeoIndexableTrail(trail);
  const title = `${trail.name_en} (${trail.name_zh}) — Self-Guided Trekking Guide`;
  const canonical = absoluteUrl(`/trails/${slug}`);

  return {
    title,
    description: trail.summary_en,
    alternates: { canonical },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description: trail.summary_en,
      url: canonical,
      images: heroPhoto
        ? [{ url: heroPhoto.src, alt: heroPhoto.alt_en }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: trail.summary_en,
      images: heroPhoto ? [heroPhoto.src] : undefined,
    },
  };
}

export default async function TrailDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getPublicTrailBySlug(slug);

  if (!detail) {
    notFound();
  }

  const seriesContext = getTrailSeriesContext(slug);
  const heroImage =
    getTrailPhotos(slug)[0]?.src ?? "/images/trails/tiger-leaping-gorge-hero.jpg";
  const transport = getTrailTransportOptions(slug);
  const trailJsonLd = buildTrailJsonLd(detail, heroImage);
  const faqJsonLd = buildFaqJsonLd(buildTrailFaqs(detail, transport));
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Yunnan Trails", path: "/destinations/yunnan" },
    { name: detail.trail.name_en, path: `/trails/${slug}` },
  ]);

  return (
    <>
      <JsonLdScript data={trailJsonLd} />
      <JsonLdScript data={faqJsonLd} />
      <JsonLdScript data={breadcrumbJsonLd} />
      <V2TrailDetailClient detail={detail} seriesContext={seriesContext} />
    </>
  );
}
