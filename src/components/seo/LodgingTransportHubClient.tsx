"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  Bus,
  CheckCircle2,
  Loader2,
  Luggage,
  MapPin,
  Search,
  ShieldCheck,
  TrainFront,
  X,
} from "lucide-react";
import type { PublicLodging } from "@/lib/schemas";
import type {
  LogisticsHubGroup,
  TrailLogisticsGuide,
} from "@/lib/seo/lodging-catalog";
import { LocalBookingPaywallModal } from "@/components/v2/LocalBookingPaywallModal";

interface LodgingTransportHubClientProps {
  guides: TrailLogisticsGuide[];
}

type HubFilter = "all" | LogisticsHubGroup;

const HUB_FILTERS: readonly HubFilter[] = [
  "all",
  "Lijiang & Gorge",
  "Shangri-La",
  "Deqin & Yubeng",
  "Weixi & Degong",
];

const PRICE_TIER_LABELS: Record<PublicLodging["price_tier"], string> = {
  budget: "$ Budget",
  midrange: "$$ Midrange",
  comfort: "$$$ Comfort",
};

export function LodgingTransportHubClient({
  guides,
}: LodgingTransportHubClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hubFilter, setHubFilter] = useState<HubFilter>("all");
  const [openOnly, setOpenOnly] = useState(false);

  const [checkingKey, setCheckingKey] = useState<string | null>(null);
  const [modalTarget, setModalTarget] = useState<{
    trailSlug: string;
    trailNameEn: string;
    selectedLodging: PublicLodging | null;
  } | null>(null);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((guide) => {
      if (openOnly && !guide.isOpen) return false;
      if (hubFilter !== "all" && guide.hubGroup !== hubFilter) return false;
      if (!q) return true;

      const inTrail =
        guide.trail.name_en.toLowerCase().includes(q) ||
        guide.trail.name_zh.toLowerCase().includes(q) ||
        guide.trail.region_en.toLowerCase().includes(q) ||
        guide.hubGroup.toLowerCase().includes(q);
      const inTransport =
        guide.transport.gatewayHubs.some((h) => h.toLowerCase().includes(q)) ||
        guide.transport.vehicleOptions.some((v) =>
          v.toLowerCase().includes(q),
        ) ||
        guide.transport.inboundLabel.toLowerCase().includes(q) ||
        guide.transport.exitLabel.toLowerCase().includes(q);
      const inLodging = guide.lodging.some(
        (l) =>
          l.name_en.toLowerCase().includes(q) ||
          l.name_zh.toLowerCase().includes(q) ||
          l.address_en.toLowerCase().includes(q),
      );

      return inTrail || inTransport || inLodging;
    });
  }, [guides, hubFilter, openOnly, query]);

  const handleBookingTrigger = async (
    actionKey: string,
    trailSlug: string,
    trailNameEn: string,
    selectedLodging: PublicLodging | null,
  ) => {
    if (checkingKey) return;
    setCheckingKey(actionKey);
    try {
      const res = await fetch(
        `/api/billing/status?trailSlug=${encodeURIComponent(trailSlug)}`,
      );
      const data = (await res.json()) as { unlocked?: boolean };
      if (data.unlocked) {
        const target = selectedLodging
          ? `/trails/${trailSlug}/book?lodgingId=${encodeURIComponent(selectedLodging.id)}`
          : `/trails/${trailSlug}/book`;
        router.push(target);
        return;
      }
    } catch {
      // Fall back to opening the local booking modal if status check fails
    } finally {
      setCheckingKey(null);
    }

    setModalTarget({
      trailSlug,
      trailNameEn,
      selectedLodging,
    });
  };

  return (
    <div className="space-y-10">
      {/* Logistics Essentials 3-Card Strip */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
          <div className="flex items-center gap-2 text-[#1E3A2F]">
            <TrainFront className="h-4 w-4" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
              Rail &amp; Airport Gateways
            </p>
          </div>
          <h2 className="font-editorial text-lg text-[#181A18]">
            Lijiang &amp; Shangri-La staging
          </h2>
          <p className="text-xs leading-relaxed text-[#5A5E58]">
            Stage most Yunnan hikes from Lijiang or Shangri-La high-speed rail
            stations and airports, then transfer directly to canyon or alpine
            trailheads.
          </p>
        </div>

        <div className="space-y-2 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
          <div className="flex items-center gap-2 text-[#1E3A2F]">
            <ShieldCheck className="h-4 w-4" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
              Foreign-Passport Mountain Stays
            </p>
          </div>
          <h2 className="font-editorial text-lg text-[#181A18]">
            Pay-at-property room holds
          </h2>
          <p className="text-xs leading-relaxed text-[#5A5E58]">
            Original physical passports are required at check-in. Many village
            inns confirm rooms only in Mandarin on WeChat—use Local Booking
            Support for confirmed holds.
          </p>
        </div>

        <div className="space-y-2 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
          <div className="flex items-center gap-2 text-[#B84A27]">
            <Luggage className="h-4 w-4" />
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
              2026 Shuttles &amp; Luggage
            </p>
          </div>
          <h2 className="font-editorial text-lg text-[#181A18]">
            Park minibuses vs. private 4WD
          </h2>
          <p className="text-xs leading-relaxed text-[#5A5E58]">
            Yubeng (via Xidang) and Nanjiluo use official scenic transit buses,
            while remote trailheads rely on pre-booked SUVs or 4WDs with luggage
            storage at base hotels.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="space-y-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A5E58]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search trails, guesthouses, gateway towns, or shuttles..."
              aria-label="Search trails, guesthouses, gateway towns, or shuttles"
              className="w-full rounded-sm border border-[#DDD8CD] bg-[#F5F2EB]/60 py-2 pl-9 pr-9 text-sm text-[#181A18] placeholder:text-[#848880] focus:border-[#1E3A2F] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xs p-1 text-[#5A5E58] hover:text-[#181A18]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setOpenOnly((prev) => !prev)}
              aria-pressed={openOnly}
              className={`rounded-sm border px-3 py-1.5 transition ${
                openOnly
                  ? "border-[#1E3A2F] bg-[#1E3A2F] text-[#F5F2EB]"
                  : "border-[#DDD8CD] bg-[#F5F2EB]/60 text-[#181A18] hover:border-[#181A18]"
              }`}
            >
              Open Corridors Only
            </button>

            <span className="px-1 text-[#848880] tabular-nums">
              {filteredGuides.length} / {guides.length} routes
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {HUB_FILTERS.map((hub) => (
            <button
              key={hub}
              type="button"
              onClick={() => setHubFilter(hub)}
              className={`rounded-sm border px-3 py-1.5 transition ${
                hubFilter === hub
                  ? "border-[#181A18] bg-[#181A18] text-[#F5F2EB]"
                  : "border-[#DDD8CD] bg-[#FDFCF9] text-[#5A5E58] hover:border-[#181A18] hover:text-[#181A18]"
              }`}
            >
              {hub === "all" ? "All Regions" : hub}
            </button>
          ))}
        </div>
      </section>

      {/* Trail-by-Trail Lodging & Transport Cards */}
      {filteredGuides.length === 0 ? (
        <div className="rounded-sm border border-dashed border-[#DDD8CD] bg-[#FDFCF9] p-10 text-center">
          <p className="font-editorial text-xl text-[#181A18]">
            No matching stays or transport routes found.
          </p>
          <p className="mt-1 text-sm text-[#5A5E58]">
            Reset filters to view all {guides.length} Yunnan corridors.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setHubFilter("all");
              setOpenOnly(false);
            }}
            className="mt-4 rounded-sm bg-[#181A18] px-4 py-2 font-mono text-xs text-[#F5F2EB]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredGuides.map((guide) => {
            const { trail, lodging, transport } = guide;
            const daysText =
              trail.min_days === trail.max_days
                ? `${trail.min_days} day${trail.min_days === 1 ? "" : "s"}`
                : `${trail.min_days}–${trail.max_days} days`;
            const transportKey = `transport::${trail.slug}`;

            return (
              <section
                key={trail.slug}
                id={trail.slug}
                className="scroll-mt-24 overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]"
              >
                {/* Header Row */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#DDD8CD] bg-[#F5F2EB]/60 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/trails/${trail.slug}`}
                      className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xs border border-[#DDD8CD] bg-[#E5E0D5] sm:block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={guide.heroImage}
                        alt={guide.heroAlt}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                        <span className="rounded-xs bg-[#E4EFE8] px-2 py-0.5 font-medium text-[#1E3A2F]">
                          {guide.hubGroup}
                        </span>
                        <span>{daysText}</span>
                        <span>·</span>
                        <span>{guide.seasonWindow}</span>
                      </div>

                      <h2 className="font-editorial text-2xl leading-snug text-[#181A18]">
                        <Link
                          href={`/trails/${trail.slug}`}
                          className="hover:underline"
                        >
                          {trail.name_en}
                        </Link>
                      </h2>
                      <p className="font-cjk text-xs text-[#5A5E58]">
                        {trail.name_zh} · {trail.region_en}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/trails/${trail.slug}`}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3.5 py-2 font-mono text-xs text-[#181A18] transition hover:border-[#181A18] sm:self-center"
                  >
                    <span>View Trail Guide</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* 2-Column Content Grid */}
                <div className="grid gap-6 p-5 lg:grid-cols-12">
                  {/* Left: Transportation & Transfers */}
                  <div className="flex flex-col justify-between space-y-4 rounded-xs border border-[#DDD8CD] bg-[#F5F2EB]/45 p-4 lg:col-span-5">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[#1E3A2F]">
                        <Bus className="h-4 w-4" />
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
                          Transportation &amp; Transfers
                        </p>
                      </div>

                      <dl className="space-y-2.5 text-xs">
                        <div>
                          <dt className="font-mono text-[10px] uppercase text-[#848880]">
                            Gateway Hubs
                          </dt>
                          <dd className="mt-0.5 font-semibold text-[#181A18]">
                            {transport.gatewayHubs.join(" / ")}
                          </dd>
                        </div>

                        <div>
                          <dt className="font-mono text-[10px] uppercase text-[#848880]">
                            Trailhead Drop-Off
                          </dt>
                          <dd className="mt-0.5 text-[#181A18]">
                            {transport.inboundLabel}
                          </dd>
                        </div>

                        <div>
                          <dt className="font-mono text-[10px] uppercase text-[#848880]">
                            Exit Pickup
                          </dt>
                          <dd className="mt-0.5 text-[#181A18]">
                            {transport.exitLabel}
                          </dd>
                        </div>

                        <div>
                          <dt className="font-mono text-[10px] uppercase text-[#848880]">
                            Verified 2026 Vehicle Options
                          </dt>
                          <dd className="mt-1">
                            <ul className="space-y-1 text-[#181A18]">
                              {transport.vehicleOptions.map((opt) => (
                                <li
                                  key={opt}
                                  className="flex items-start gap-1.5"
                                >
                                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#B84A27]" />
                                  <span>{opt}</span>
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                      </dl>

                      <p className="border-t border-[#DDD8CD] pt-2.5 text-xs leading-relaxed text-[#5A5E58]">
                        {transport.luggageNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={checkingKey !== null}
                      onClick={() =>
                        handleBookingTrigger(
                          transportKey,
                          trail.slug,
                          trail.name_en,
                          null,
                        )
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820] disabled:opacity-60"
                    >
                      {checkingKey === transportKey ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          <span>Schedule Transfers</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Right: Corridor Lodging Options */}
                  <div className="space-y-3 lg:col-span-7">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#181A18]">
                        <BedDouble className="h-4 w-4 text-[#B84A27]" />
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                          Corridor Lodging Options ({lodging.length})
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-[#848880]">
                        Pay-at-property holds
                      </span>
                    </div>

                    {lodging.length === 0 ? (
                      <p className="rounded-xs border border-dashed border-[#DDD8CD] p-4 text-xs text-[#5A5E58]">
                        Stage overnight stays in your gateway town before
                        starting this route.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {lodging.map((lodge) => {
                          const uniqueKey = `${trail.slug}::${lodge.id}`;
                          return (
                            <div
                              key={uniqueKey}
                              className="flex flex-col justify-between gap-3 rounded-xs border border-[#DDD8CD] bg-[#FDFCF9] p-4 sm:flex-row sm:items-start"
                            >
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-editorial text-lg text-[#181A18]">
                                    {lodge.name_en}
                                  </h3>
                                  <span className="rounded-xs border border-[#DDD8CD] bg-[#F5F2EB] px-2 py-0.5 font-mono text-[10px] text-[#181A18]">
                                    {PRICE_TIER_LABELS[lodge.price_tier]}
                                  </span>
                                  {lodge.accepts_foreigners && (
                                    <span className="inline-flex items-center gap-1 rounded-xs bg-[#E4EFE8] px-2 py-0.5 font-mono text-[10px] font-medium text-[#1E3A2F]">
                                      <CheckCircle2 className="h-3 w-3" />
                                      Foreign Passports
                                    </span>
                                  )}
                                </div>

                                <p className="font-cjk text-xs text-[#5A5E58]">
                                  {lodge.name_zh} · {lodge.address_zh}
                                </p>

                                <p className="flex items-start gap-1 text-xs text-[#5A5E58]">
                                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#B84A27]" />
                                  <span>{lodge.address_en}</span>
                                </p>

                                <p className="text-xs leading-relaxed text-[#5A5E58]">
                                  {lodge.notes_en}
                                </p>
                              </div>

                              <button
                                type="button"
                                disabled={checkingKey !== null}
                                onClick={() =>
                                  handleBookingTrigger(
                                    uniqueKey,
                                    trail.slug,
                                    trail.name_en,
                                    lodge,
                                  )
                                }
                                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-[#181A18] bg-[#181A18] px-3.5 py-2 font-mono text-[11px] font-medium text-[#F5F2EB] transition hover:border-[#1E3A2F] hover:bg-[#1E3A2F] disabled:opacity-60"
                              >
                                {checkingKey === uniqueKey ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <span>Request Local Booking</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {modalTarget && (
        <LocalBookingPaywallModal
          open={true}
          onClose={() => setModalTarget(null)}
          trailSlug={modalTarget.trailSlug}
          trailNameEn={modalTarget.trailNameEn}
          selectedLodging={modalTarget.selectedLodging}
        />
      )}
    </div>
  );
}
