import type { Metadata } from "next";
import Link from "next/link";
import {
  buildLodgingHubJsonLd,
  getAllTrailLogisticsGuides,
  getOpenTrailLogisticsGuides,
} from "@/lib/seo/lodging-catalog";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  SITE_NAME,
} from "@/lib/seo/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { LodgingTransportHubClient } from "@/components/seo/LodgingTransportHubClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yunnan Hiking Lodging & Transportation Guide — Stays, Shuttles & 4WD",
  description:
    "Passport-verified mountain guesthouses, 2026 scenic minibus shuttles, 4WD trailhead transfers, and local booking support across all 16 Yunnan trekking corridors.",
  alternates: { canonical: absoluteUrl("/lodging") },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title:
      "Yunnan Hiking Lodging & Transportation Guide — Stays, Shuttles & 4WD",
    description:
      "Plan corridor stays, rail gateway pickups, and verified trailhead transfers across Tiger Leaping Gorge, Shangri-La, and Yubeng Valley.",
    url: absoluteUrl("/lodging"),
    images: [
      {
        url: "/images/trails/tiger-leaping-gorge-hero.jpg",
        alt: "Mountain guesthouses and trail corridors in Yunnan, China",
      },
    ],
  },
};

export default function LodgingAndTransportGuidePage() {
  const allGuides = getAllTrailLogisticsGuides();
  const openGuides = getOpenTrailLogisticsGuides();

  const faqs = [
    {
      question:
        "How do international hikers book Mandarin-only mountain guesthouses in Yunnan?",
      answer:
        "Many high-trail guesthouses manage room availability through WeChat rather than English instant-booking calendars. Through GoYonder Local Booking Support, our team confirms foreign-passport acceptance in Mandarin and arranges a pay-at-property room hold or licensed partner booking.",
    },
    {
      question:
        "Which Yunnan corridors have official shuttles or shared carpools versus private charters?",
      answer:
        "Yubeng Valley (Xidang eco-bus), Nanjiluo (seasonal visitor-center shuttle), and Abuji Tso (scenic-area round-trip day shuttle) operate official transit options. Tiger Leaping Gorge, Wudi Lake (with Dukezong hotel pickup), Haba Black Lake (plus local village shuttles), and Kongque Mountain (2-day group carpools) offer shared carpools or private cars, while Qianhu Mountain and Pudacuo–Niru rely on private SUV/car charters.",
    },
    {
      question:
        "Can I forward main luggage while hiking Tiger Leaping Gorge or Yubeng?",
      answer:
        "Yes. Along Tiger Leaping Gorge, local vans regularly transfer bags between Qiaotou / Naxi Family, Halfway, and Tina's Guesthouse. For Yubeng, extra luggage can be transported via the Xidang park minibus system or held at your Feilai Temple or Shangri-La base hotel.",
    },
  ];

  return (
    <article className="pb-24">
      <JsonLdScript data={buildLodgingHubJsonLd(openGuides)} />
      <JsonLdScript data={buildFaqJsonLd(faqs)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Lodging & Transportation Guide", path: "/lodging" },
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
            <Link
              href="/destinations/yunnan"
              className="hover:text-[#181A18] hover:underline"
            >
              Yunnan
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">
              Lodging &amp; Transportation
            </span>
          </nav>

          <div className="mt-5 max-w-3xl space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Corridor Logistics · Stays &amp; Transfers ({allGuides.length}{" "}
              Routes)
            </p>
            <h1 className="font-editorial text-4xl leading-[1.06] tracking-tight text-[#181A18] sm:text-5xl">
              Yunnan Lodging &amp; Transportation Guide
            </h1>
            <p className="font-cjk text-base text-[#5A5E58]">
              云南徒步住宿与交通接驳指南 · 客栈 / 景区接驳车 / 高山包车
            </p>
            <p className="text-[15px] leading-relaxed text-[#5A5E58]">
              Passport-verified trailhead guesthouses, high-speed rail staging,
              2026 scenic minibus shuttles, and pre-booked 4WD transfer options
              across every GoYonder trekking corridor.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] space-y-12 px-4 pt-10 sm:px-8">
        <LodgingTransportHubClient guides={allGuides} />

        {/* Frequently Asked Questions */}
        <section className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5E58]">
            FAQ
          </p>
          <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
            Lodging &amp; transport questions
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
