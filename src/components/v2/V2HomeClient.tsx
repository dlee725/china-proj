"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  MapPin,
  Mountain,
  Navigation,
  Search,
  X,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { getDifficultyMeta, getRouteStatusMeta } from "@/lib/geo/trail-utils";
import { useSavedTrails } from "@/hooks/useSavedTrails";

interface V2HomeClientProps {
  items: CatalogTrailItem[];
}

export function V2HomeClient({ items }: V2HomeClientProps) {
  const router = useRouter();
  const { isSaved, toggleSaved } = useSavedTrails();
  const deckRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState("");

  // Order deck with Tiger Leaping Gorge first, then remaining open routes, then the rest
  const orderedItems = useMemo(() => {
    const tlg = items.find(
      (i) => i.trail.slug === "tiger-leaping-gorge-high-trail",
    );
    const openRest = items.filter(
      (i) =>
        i.trail.slug !== tlg?.trail.slug &&
        !getRouteStatusMeta(i.trail.route_status).isRestricted,
    );
    const otherRest = items.filter(
      (i) =>
        i.trail.slug !== tlg?.trail.slug &&
        getRouteStatusMeta(i.trail.route_status).isRestricted,
    );
    return [...(tlg ? [tlg] : []), ...openRest, ...otherRest];
  }, [items]);

  const deckItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orderedItems;
    return orderedItems.filter(
      (item) =>
        item.trail.name_en.toLowerCase().includes(q) ||
        item.trail.name_zh.toLowerCase().includes(q) ||
        item.trail.region_en.toLowerCase().includes(q) ||
        item.trail.region_zh.toLowerCase().includes(q) ||
        item.trail.province_en.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [orderedItems, query]);

  const visibleDeckItems = useMemo(() => deckItems.slice(0, 3), [deckItems]);
  const atlasHref = query.trim()
    ? `/trails?q=${encodeURIComponent(query.trim())}`
    : "/trails";
  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/trails?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/trails");
    }
  };

  const scrollDeck = (direction: -1 | 1) => {
    deckRef.current?.scrollBy({
      left: direction * 380,
      behavior: "smooth",
    });
  };

  return (
    <div className="flex flex-col justify-between pb-10">
      {/* Compact Editorial Top Strip */}
      <section className="border-b border-[#DDD8CD]">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-6 px-4 py-7 sm:px-8 lg:flex-row lg:items-end lg:py-8">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="font-editorial text-3xl leading-[1.08] tracking-tight text-[#181A18] sm:text-4xl lg:text-[42px]">
              Walk the high passes of western China, unguided.
            </h1>

            <p className="text-sm leading-relaxed text-[#5A5E58]">
              Stage-by-stage topographic guides, audited GPX tracks, and local
              booking support for mountain stays and shuttles.
            </p>
          </div>

          <div className="w-full max-w-md space-y-3 lg:shrink-0">
            <form onSubmit={handleHeroSearchSubmit} role="search">
              <div className="flex items-center gap-2 border-b border-[#181A18] pb-2 focus-within:border-[#1E3A2F]">
                <Search className="h-4 w-4 shrink-0 text-[#5A5E58]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search peaks, gorges, or valleys..."
                  aria-label="Search peaks, gorges, or valleys"
                  className="w-full bg-transparent text-sm text-[#181A18] placeholder:text-[#848880] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="rounded-sm p-1 text-[#5A5E58] hover:text-[#181A18]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <Link
                  href={
                    query.trim()
                      ? `/trails?q=${encodeURIComponent(query.trim())}`
                      : "/trails"
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-[#1E3A2F] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#F5F2EB] transition hover:bg-[#142820]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Atlas</span>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Horizontally Swipeable Trail Deck */}
      <section className="mx-auto w-full max-w-[1360px] pt-7 sm:pt-8">
        <div className="mb-4 flex items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5A5E58]">
              Featured Routes ({visibleDeckItems.length} of {items.length})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={atlasHref}
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#1E3A2F] hover:underline"
            >
              <span>Browse more</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="hidden items-center gap-1 pl-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollDeck(-1)}
                aria-label="Scroll trails left"
                className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] text-[#181A18] transition hover:border-[#181A18]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollDeck(1)}
                aria-label="Scroll trails right"
                className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] text-[#181A18] transition hover:border-[#181A18]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {deckItems.length === 0 ? (
          <div className="mx-4 rounded-sm border border-dashed border-[#DDD8CD] bg-[#FDFCF9] p-10 text-center sm:mx-8">
            <p className="font-editorial text-xl text-[#181A18]">
              No matching trails found.
            </p>
            <p className="mt-1 text-sm text-[#5A5E58]">
              Clear your search to browse all {items.length} routes.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 rounded-sm bg-[#181A18] px-4 py-2 font-mono text-xs text-[#F5F2EB]"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div
            ref={deckRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:px-8"
          >
            {visibleDeckItems.map((item, idx) => (
              <SwipeTrailCard
                key={item.trail.id}
                item={item}
                index={idx + 1}
                total={visibleDeckItems.length}
                saved={isSaved(item.trail.slug)}
                onToggleSave={() => toggleSaved(item.trail.slug)}
              />
            ))}

            {/* Browse More Card -> Atlas Map */}
            <Link
              href={atlasHref}
              className="group flex w-[76vw] max-w-[300px] shrink-0 snap-start flex-col justify-between rounded-sm border border-dashed border-[#C9C3B4] bg-[#FDFCF9] p-6 transition hover:border-[#1E3A2F] hover:bg-[#E4EFE8]/35 sm:w-[280px]"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#E4EFE8] text-[#1E3A2F]">
                  <Compass className="h-5 w-5" />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                  Atlas Map
                </p>
                <h2 className="font-editorial text-2xl leading-snug text-[#181A18]">
                  Browse all {items.length} routes
                </h2>
                <p className="text-xs leading-relaxed text-[#5A5E58]">
                  Explore every trail on the interactive topographic map,
                  filter by difficulty, and open full route guides.
                </p>
              </div>

              <div className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition group-hover:bg-[#142820]">
                <span>Browse more</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* Essential Planning Guides */}
      <section className="mx-auto w-full max-w-[1360px] px-4 pt-6 sm:px-8 sm:pt-8">
        <div className="mb-4 flex items-end justify-between gap-4 border-t border-[#DDD8CD] pt-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Plan Your Trek
            </p>
            <h2 className="font-editorial mt-1 text-2xl text-[#181A18] sm:text-3xl">
              Essential Guides for Independent Hikers
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            href="/destinations/yunnan"
            className="group flex flex-col justify-between rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6 transition hover:border-[#1E3A2F]"
          >
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#E4EFE8] text-[#1E3A2F]">
                <Mountain className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                Regional Guide · Open Trails
              </p>
              <h3 className="font-editorial text-2xl leading-snug text-[#181A18] group-hover:underline">
                Yunnan Hiking Hub
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E58]">
                Compare open trekking corridors across Tiger Leaping Gorge,
                Shangri-La, and Yubeng with season windows, elevation profiles,
                and physical passport rules.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1E3A2F] group-hover:underline">
              <span>Explore Yunnan Hub</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/guides/china-gps-offset-gcj02-garmin-gaia"
            className="group flex flex-col justify-between rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6 transition hover:border-[#1E3A2F]"
          >
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#E4EFE8] text-[#1E3A2F]">
                <Navigation className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                Offline Navigation · Garmin &amp; Gaia
              </p>
              <h3 className="font-editorial text-2xl leading-snug text-[#181A18] group-hover:underline">
                China GPS Offset Guide
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E58]">
                Understand why standard maps drift 100–700 m across mainland
                China and how to keep Garmin, Gaia GPS, and Apple Watch tracks
                aligned.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1E3A2F] group-hover:underline">
              <span>Read GPS Offset Guide</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/lodging"
            className="group flex flex-col justify-between rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-6 transition hover:border-[#1E3A2F]"
          >
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#E4EFE8] text-[#1E3A2F]">
                <BedDouble className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84A27]">
                Stays &amp; Transfers · All {items.length} Routes
              </p>
              <h3 className="font-editorial text-2xl leading-snug text-[#181A18] group-hover:underline">
                Lodging &amp; Transportation Guide
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5E58]">
                Browse passport-verified mountain guesthouses, 2026 scenic
                shuttle &amp; 4WD transfer options, and request local booking
                support.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1E3A2F] group-hover:underline">
              <span>Browse Stays &amp; Transit</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}

function SwipeTrailCard({
  item,
  index,
  total,
  saved,
  onToggleSave,
}: {
  item: CatalogTrailItem;
  index: number;
  total: number;
  saved: boolean;
  onToggleSave: () => void;
}) {
  const diff = getDifficultyMeta(item.trail.difficulty);

  return (
    <article className="group flex w-[82vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] transition hover:border-[#181A18] sm:w-[340px] lg:w-[360px]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E5E0D5]">
        <Link href={`/trails/${item.trail.slug}`} className="block h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.heroImage}
            alt={item.heroAlt}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#181A18] tabular-nums">
          {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={
            saved
              ? `Remove ${item.trail.name_en} from saved`
              : `Save ${item.trail.name_en}`
          }
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]/95 text-[#181A18] transition hover:border-[#181A18]"
        >
          <Heart
            className={`h-4 w-4 ${
              saved ? "fill-[#B84A27] text-[#B84A27]" : "text-[#5A5E58]"
            }`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5A5E58]">
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-[#B84A27]" />
              <span className="truncate">{item.trail.region_en}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <span className={`h-1.5 w-1.5 rounded-full ${diff.dotClass}`} />
              {diff.label}
            </span>
          </div>

          <div>
            <Link href={`/trails/${item.trail.slug}`} className="block">
              <h2 className="font-editorial text-xl leading-snug text-[#181A18] group-hover:underline">
                {item.trail.name_en}
              </h2>
            </Link>
            <p className="font-cjk mt-0.5 text-xs text-[#5A5E58]">
              {item.trail.name_zh} · {item.seasonWindow}
            </p>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-[#5A5E58]">
            {item.trail.summary_en}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-[#DDD8CD] pt-3">
          <div className="grid grid-cols-3 font-mono text-[11px] tabular-nums">
            <div>
              <span className="block text-[9px] uppercase text-[#848880]">
                Dist
              </span>
              <span className="font-semibold text-[#181A18]">
                {item.trail.distance_km} km
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-[#848880]">
                Gain
              </span>
              <span className="font-semibold text-[#181A18]">
                +{item.trail.elevation_gain_m} m
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[9px] uppercase text-[#848880]">
                Max Elev
              </span>
              <span className="font-semibold text-[#181A18]">
                {item.trail.max_elevation_m} m
              </span>
            </div>
          </div>

          <Link
            href={`/trails/${item.trail.slug}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#181A18] bg-[#181A18] px-3 py-2 font-mono text-xs font-medium text-[#F5F2EB] transition hover:border-[#1E3A2F] hover:bg-[#1E3A2F]"
          >
            <span>View Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
