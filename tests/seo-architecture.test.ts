import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { generateMetadata as generateTrailMetadata } from "@/app/trails/[slug]/page";
import { getPublicTrailBySlug } from "@/lib/store/concierge-store";
import { getTrailTransportOptions } from "@/lib/trail-transport";
import {
  buildFaqJsonLd,
  buildTrailFaqs,
  buildTrailJsonLd,
  serializeJsonLd,
  SITE_URL,
} from "@/lib/seo/site";
import {
  buildLodgingHubJsonLd,
  getAllTrailLogisticsGuides,
  getOpenTrailLogisticsGuides,
} from "@/lib/seo/lodging-catalog";

describe("Programmatic Hub-and-Spoke SEO & Privacy Guardrails", () => {
  it("defaults canonical SITE_URL to https://goyonderchina.com", () => {
    if (!process.env.NEXT_PUBLIC_SITE_URL) {
      expect(SITE_URL).toBe("https://goyonderchina.com");
    }
  });

  it("includes open trails, spokes, pillar guides, and unified lodging hub in sitemap while excluding restricted trails and private routes", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    // Core hubs & guides
    expect(urls.some((u) => u.endsWith("/destinations/yunnan"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/lodging"))).toBe(true);
    expect(
      urls.some((u) => u.endsWith("/guides/china-gps-offset-gcj02-garmin-gaia")),
    ).toBe(true);

    // Per-guesthouse URLs removed in favor of unified /lodging guide
    expect(
      urls.some((u) => u.includes("/lodging/halfway-guesthouse-tiger-leaping-gorge")),
    ).toBe(false);

    // 5 open trails + 10 spokes
    const openSlugs = [
      "tiger-leaping-gorge-high-trail",
      "wudi-lake-alpine-loop",
      "yubeng-xidang-access",
      "yubeng-sacred-waterfall",
      "yubeng-ninong-canyon",
    ];
    for (const slug of openSlugs) {
      expect(urls.some((u) => u.endsWith(`/trails/${slug}`))).toBe(true);
      expect(
        urls.some((u) => u.endsWith(`/trails/${slug}/gpx-garmin-wgs84`)),
      ).toBe(true);
      expect(
        urls.some((u) =>
          u.endsWith(`/trails/${slug}/access-foreign-passport`),
        ),
      ).toBe(true);
    }

    // All 14 currently published trails covered in the unified Lodging & Transportation catalog (Meili North Slope hidden, Ganheba removed)
    const allGuides = getAllTrailLogisticsGuides();
    expect(allGuides).toHaveLength(14);
    expect(allGuides.some((g) => g.trail.slug === "meili-north-slope")).toBe(
      false,
    );
    expect(allGuides.some((g) => g.trail.slug === "ganheba-glacier-valley")).toBe(
      false,
    );
    for (const guide of allGuides) {
      expect(guide.transport.gatewayHubs.length).toBeGreaterThan(0);
      expect(guide.transport.vehicleOptions.length).toBeGreaterThan(0);
    }

    // Exclude restricted/closed trails, admin, api, and booking planner
    const excluded = [
      "nanjiluo-alpine-lakes",
      "yubeng-ice-lake",
      "abuji-tso-traverse",
      "meili-north-slope",
      "/admin",
      "/api",
      "/book",
    ];
    for (const bad of excluded) {
      expect(urls.some((u) => u.includes(bad))).toBe(false);
    }
  });

  it("disallows /admin/, /api/, and /trails/*/book in robots.txt", () => {
    const rules = robots();
    const firstRule = Array.isArray(rules.rules) ? rules.rules[0] : rules.rules;
    expect(firstRule.disallow).toContain("/admin/");
    expect(firstRule.disallow).toContain("/api/");
    expect(firstRule.disallow).toContain("/trails/*/book");
    expect(rules.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it("marks open trails indexable and closed/restricted trails noindex in generateMetadata", async () => {
    const openMeta = await generateTrailMetadata({
      params: Promise.resolve({ slug: "tiger-leaping-gorge-high-trail" }),
    });
    expect(openMeta.robots).toEqual({ index: true, follow: true });
    expect(openMeta.alternates?.canonical).toMatch(
      /\/trails\/tiger-leaping-gorge-high-trail$/,
    );

    const closedMeta = await generateTrailMetadata({
      params: Promise.resolve({ slug: "nanjiluo-alpine-lakes" }),
    });
    expect(closedMeta.robots).toEqual({ index: false, follow: true });
  });

  it("never leaks private vendor contacts, net rates, or passport PII into JSON-LD payloads", () => {
    const detail = getPublicTrailBySlug("tiger-leaping-gorge-high-trail");
    expect(detail).not.toBeNull();
    if (!detail) return;

    const trailJson = serializeJsonLd(
      buildTrailJsonLd(detail, "/images/trails/tiger-leaping-gorge-hero.jpg"),
    );
    const faqJson = serializeJsonLd(
      buildFaqJsonLd(
        buildTrailFaqs(
          detail,
          getTrailTransportOptions("tiger-leaping-gorge-high-trail"),
        ),
      ),
    );
    const lodgingHubJson = serializeJsonLd(
      buildLodgingHubJsonLd(getOpenTrailLogisticsGuides()),
    );

    const combined = `${trailJson}\n${faqJson}\n${lodgingHubJson}`;
    expect(combined).toContain("TouristAttraction");
    expect(combined).toContain("FAQPage");
    expect(combined).toContain("CollectionPage");
    expect(combined).toContain("LodgingBusiness");

    expect(combined).not.toContain("wechat_id");
    expect(combined).not.toContain("mock_halfway_wx_8899");
    expect(combined).not.toContain("phone_number");
    expect(combined).not.toContain("+86-139-0000-8899");
    expect(combined).not.toContain("net_rate_cny");
    expect(combined).not.toContain("P99887766");
  });
});
