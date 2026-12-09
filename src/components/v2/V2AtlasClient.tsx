"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  List,
  Search,
  X,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { getDifficultyMeta, getRouteStatusMeta } from "@/lib/geo/trail-utils";
import { useSavedTrails } from "@/hooks/useSavedTrails";
import { ChinaExploreMap } from "@/components/map/ChinaExploreMap";

interface V2AtlasClientProps {
  items: CatalogTrailItem[];
  initialQuery?: string;
  initialSavedOnly?: boolean;
}

type AtlasStatusTab = "all" | "open" | "saved";

export function V2AtlasClient({
  items,
  initialQuery = "",
  initialSavedOnly = false,
}: V2AtlasClientProps) {
  const { isSaved, toggleSaved } = useSavedTrails();

  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<AtlasStatusTab>(
    initialSavedOnly ? "saved" : "all",
  );
  const [railOpen, setRailOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const touchStartYRef = useRef<number | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const handleSheetTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleSheetTouchEnd = (e: React.TouchEvent) => {
    const startY = touchStartYRef.current;
    touchStartYRef.current = null;
    if (startY === null) return;
    const endY = e.changedTouches[0]?.clientY ?? startY;
    const deltaY = endY - startY;
    if (deltaY < -36) setMobileSheetOpen(true);
    if (deltaY > 36) setMobileSheetOpen(false);
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const status = getRouteStatusMeta(item.trail.route_status);
      if (activeTab === "open" && status.isRestricted) return false;
      if (activeTab === "saved" && !isSaved(item.trail.slug)) return false;

      if (!q) return true;
      return (
        item.trail.name_en.toLowerCase().includes(q) ||
        item.trail.name_zh.toLowerCase().includes(q) ||
        item.trail.region_en.toLowerCase().includes(q) ||
        item.trail.region_zh.toLowerCase().includes(q) ||
        item.trail.province_en.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeTab, isSaved, items, query]);

  const railContent = (
    <div className="flex h-full flex-col overflow-hidden bg-[#FDFCF9]/95 backdrop-blur-md">
      {/* Rail Header & Search */}
      <div className="space-y-3 border-b border-[#DDD8CD] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Topographic Atlas
            </p>
            <h1 className="font-editorial text-xl text-[#181A18]">
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "route" : "routes"} plotted
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setRailOpen(false)}
            aria-label="Collapse route index rail"
            className="hidden items-center gap-1 rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#5A5E58] transition hover:border-[#181A18] hover:text-[#181A18] lg:inline-flex"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Hide</span>
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-1.5 focus-within:border-[#181A18]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#5A5E58]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search valley, pass, or route..."
            aria-label="Search atlas routes"
            className="w-full bg-transparent text-xs text-[#181A18] placeholder:text-[#848880] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-[#5A5E58] hover:text-[#181A18]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
          {(
            [
              ["all", "All"],
              ["open", "Open"],
              ["saved", "Saved"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 transition ${
                activeTab === key
                  ? "border-[#181A18] bg-[#181A18] text-[#F5F2EB]"
                  : "border-[#DDD8CD] bg-[#FDFCF9] text-[#5A5E58] hover:border-[#181A18] hover:text-[#181A18]"
              }`}
            >
              {key === "saved" && <Bookmark className="h-3 w-3" />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Route List */}
      <div className="flex-1 divide-y divide-[#DDD8CD] overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-editorial text-lg text-[#181A18]">
              No matching routes
            </p>
            <p className="mt-1 text-xs text-[#5A5E58]">
              Adjust your filter or search query to inspect plotted corridors.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveTab("all");
              }}
              className="mt-4 rounded-sm bg-[#181A18] px-3 py-1.5 font-mono text-[11px] text-[#F5F2EB]"
            >
              Show All Routes
            </button>
          </div>
        ) : (
          filteredItems.map((item) => {
            const diff = getDifficultyMeta(item.trail.difficulty);
            const isActive =
              selectedSlug === item.trail.slug ||
              hoveredSlug === item.trail.slug;
            const saved = isSaved(item.trail.slug);

            return (
              <div
                key={item.trail.id}
                onMouseEnter={() => setHoveredSlug(item.trail.slug)}
                onMouseLeave={() =>
                  setHoveredSlug((cur) =>
                    cur === item.trail.slug ? null : cur,
                  )
                }
                className={`group p-3.5 transition ${
                  isActive ? "bg-[#EFECE3]" : "hover:bg-[#F5F2EB]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(item.trail.slug);
                      setMobileSheetOpen(false);
                    }}
                    className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xs border border-[#DDD8CD] bg-[#E5E0D5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.heroImage}
                      alt={item.heroAlt}
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSlug(item.trail.slug);
                          setMobileSheetOpen(false);
                        }}
                        className="min-w-0 text-left"
                      >
                        <h2 className="font-editorial truncate text-base leading-snug text-[#181A18] group-hover:underline">
                          {item.trail.name_en}
                        </h2>
                        <p className="font-cjk truncate text-[11px] text-[#5A5E58]">
                          {item.trail.name_zh} · {item.trail.region_en}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSaved(item.trail.slug)}
                        aria-label={
                          saved
                            ? `Remove ${item.trail.name_en} from saved`
                            : `Save ${item.trail.name_en}`
                        }
                        className="shrink-0 p-1 text-[#5A5E58] hover:text-[#181A18]"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            saved
                              ? "fill-[#B84A27] text-[#B84A27]"
                              : "text-[#5A5E58]"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-[#5A5E58] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${diff.dotClass}`}
                        />
                        {item.trail.distance_km} km · +
                        {item.trail.elevation_gain_m} m
                      </span>

                      <Link
                        href={`/trails/${item.trail.slug}`}
                        className="inline-flex items-center gap-0.5 font-semibold text-[#1E3A2F] hover:underline"
                      >
                        Guide
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const mobileSheetTransform = mobileSheetOpen
    ? "translate-y-0"
    : selectedSlug !== null
      ? "translate-y-full pointer-events-none"
      : "translate-y-[calc(100%-56px)]";

  return (
    <div className="relative h-[calc(100dvh-64px)] overflow-hidden">
      {/* Map Canvas (Full Viewport on Desktop & Mobile) */}
      <div className="relative h-full w-full">
        <ChinaExploreMap
          items={filteredItems}
          hoveredSlug={hoveredSlug}
          selectedSlug={selectedSlug}
          onHoverSlug={setHoveredSlug}
          onSelectSlug={setSelectedSlug}
          trailHrefPrefix="/trails"
          topControlsClassName={
            railOpen ? "left-3 top-3 lg:left-[408px] lg:top-4" : "left-3 top-3 lg:left-4 lg:top-4"
          }
          topLeftSlot={
            !railOpen ? (
              <button
                type="button"
                onClick={() => setRailOpen(true)}
                className="hidden items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]/95 px-3 py-1.5 font-mono text-[11px] font-medium text-[#181A18] shadow-sm backdrop-blur-md transition hover:border-[#181A18] lg:inline-flex"
              >
                <List className="h-3.5 w-3.5 text-[#1E3A2F]" />
                <span>Show Index ({filteredItems.length})</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#5A5E58]" />
              </button>
            ) : undefined
          }
        />

        {/* Desktop Floating Collapsible Parchment Route Index Rail */}
        {railOpen && (
          <aside
            aria-label="Route Index"
            className="absolute bottom-4 left-4 top-4 z-20 hidden w-[380px] overflow-hidden rounded-sm border border-[#DDD8CD] shadow-xl lg:block"
          >
            {railContent}
          </aside>
        )}

        {/* Mobile Dismiss Backdrop when Slide-Up Sheet is Open */}
        {mobileSheetOpen && (
          <div
            onClick={() => setMobileSheetOpen(false)}
            aria-hidden="true"
            className="absolute inset-0 z-20 bg-[#181A18]/30 backdrop-blur-[1px] lg:hidden"
          />
        )}

        {/* Mobile Slide-Up Route Index Sheet */}
        <section
          aria-label="Mobile Route Index"
          className={`absolute inset-x-0 bottom-0 z-30 flex h-[78dvh] flex-col overflow-hidden rounded-t-2xl border-t border-[#DDD8CD] bg-[#FDFCF9] shadow-2xl transition-transform duration-300 ease-out lg:hidden ${mobileSheetTransform}`}
        >
          <button
            type="button"
            onClick={() => setMobileSheetOpen((open) => !open)}
            onTouchStart={handleSheetTouchStart}
            onTouchEnd={handleSheetTouchEnd}
            aria-expanded={mobileSheetOpen}
            className="flex h-14 w-full shrink-0 flex-col items-center justify-center gap-1.5 border-b border-[#DDD8CD] bg-[#F5F2EB] px-4"
          >
            <span className="h-1 w-10 rounded-full bg-[#C9C3B4]" />
            <div className="flex w-full items-center justify-between font-mono text-xs font-medium text-[#181A18]">
              <span className="inline-flex items-center gap-1.5">
                <List className="h-3.5 w-3.5 text-[#1E3A2F]" />
                <span>Route Index ({filteredItems.length})</span>
              </span>
              {mobileSheetOpen ? (
                <ChevronDown className="h-4 w-4 text-[#5A5E58]" />
              ) : (
                <ChevronUp className="h-4 w-4 text-[#5A5E58]" />
              )}
            </div>
          </button>

          <div className="min-h-0 flex-1 overflow-hidden">{railContent}</div>
        </section>
      </div>
    </div>
  );
}
