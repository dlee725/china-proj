"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bookmark,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { AllTrailsCard } from "@/components/catalog/AllTrailsCard";
import { ChinaExploreMap } from "@/components/map/ChinaExploreMap";
import { Toast } from "@/components/ui/Toast";
import { useSavedTrails } from "@/hooks/useSavedTrails";

export type { CatalogTrailItem } from "@/lib/catalog";

interface TrailCatalogClientProps {
  items: CatalogTrailItem[];
  initialQuery?: string;
  initialRegion?: string;
  initialDifficulty?: string;
  initialSavedOnly?: boolean;
  initialDaysBand?: string;
  initialAltitudeBand?: string;
}

type SortOption =
  | "featured"
  | "distance_asc"
  | "distance_desc"
  | "gain_asc"
  | "gain_desc"
  | "altitude_desc"
  | "days_asc";

export function TrailCatalogClient({
  items,
  initialQuery = "",
  initialRegion = "all",
  initialDifficulty = "all",
  initialSavedOnly = false,
  initialDaysBand = "all",
  initialAltitudeBand = "all",
}: TrailCatalogClientProps) {
  const { isSaved, toggleSaved, count } = useSavedTrails();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [altitudeBand, setAltitudeBand] = useState(initialAltitudeBand);
  const [daysBand, setDaysBand] = useState(initialDaysBand);
  const [region, setRegion] = useState(initialRegion);
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);

  const [showMapDesktop, setShowMapDesktop] = useState(true);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state when URL-driven props change on navigation
  useEffect(() => {
    setSearchQuery(initialQuery);
    setRegion(initialRegion);
    setDifficulty(initialDifficulty);
    setSavedOnly(initialSavedOnly);
    setDaysBand(initialDaysBand);
    setAltitudeBand(initialAltitudeBand);
  }, [
    initialAltitudeBand,
    initialDaysBand,
    initialDifficulty,
    initialQuery,
    initialRegion,
    initialSavedOnly,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2200);
  };

  const handleToggleSave = (slug: string, nameEn: string) => {
    const nowSaved = toggleSaved(slug);
    showToast(
      nowSaved ? `Saved ${nameEn}` : `Removed ${nameEn} from saved`,
    );
  };

  const regions = useMemo(
    () => Array.from(new Set(items.map((i) => i.trail.province_en))),
    [items],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matching = items.filter((item) => {
      const { trail, tags } = item;
      if (savedOnly && !isSaved(trail.slug)) return false;
      if (difficulty !== "all" && trail.difficulty !== difficulty) return false;
      if (region !== "all" && trail.province_en !== region) return false;
      if (altitudeBand === "under2500" && trail.max_elevation_m >= 2500) {
        return false;
      }
      if (
        altitudeBand === "2500to3500" &&
        (trail.max_elevation_m < 2500 || trail.max_elevation_m > 3500)
      ) {
        return false;
      }
      if (altitudeBand === "over3500" && trail.max_elevation_m <= 3500) {
        return false;
      }
      if (daysBand === "1to2" && trail.min_days > 2) return false;
      if (daysBand === "3plus" && trail.max_days < 3) return false;

      if (q) {
        const hay = [
          trail.name_en,
          trail.name_zh,
          trail.region_en,
          trail.region_zh,
          trail.province_en,
          trail.province_zh,
          trail.summary_en,
          ...tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "featured") return matching;

    return [...matching].sort((a, b) => {
      switch (sortBy) {
        case "distance_asc":
          return a.trail.distance_km - b.trail.distance_km;
        case "distance_desc":
          return b.trail.distance_km - a.trail.distance_km;
        case "gain_asc":
          return a.trail.elevation_gain_m - b.trail.elevation_gain_m;
        case "gain_desc":
          return b.trail.elevation_gain_m - a.trail.elevation_gain_m;
        case "altitude_desc":
          return b.trail.max_elevation_m - a.trail.max_elevation_m;
        case "days_asc":
          return a.trail.min_days - b.trail.min_days;
        default:
          return 0;
      }
    });
  }, [
    altitudeBand,
    daysBand,
    difficulty,
    isSaved,
    items,
    region,
    savedOnly,
    searchQuery,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery("");
    setDifficulty("all");
    setAltitudeBand("all");
    setDaysBand("all");
    setRegion("all");
    setSavedOnly(false);
    setSortBy("featured");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    difficulty !== "all" ||
    altitudeBand !== "all" ||
    daysBand !== "all" ||
    region !== "all" ||
    savedOnly;

  return (
    <main className="min-h-[calc(100vh-64px)] bg-white pb-20">
      {/* Sticky AllTrails Filter Pill Bar */}
      <div className="sticky top-16 z-30 border-b border-[#E2E4DD] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Inline Search + Filter Pills */}
            <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto py-0.5">
              {/* Inline Search */}
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#737B74]" />
                <input
                  id="explore-trail-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter trails or 中文..."
                  aria-label="Filter trails by keyword"
                  className="h-9 w-full rounded-full border border-[#D1D5CB] bg-[#F6F6F3] pl-8 pr-8 text-xs font-medium text-[#1C201C] placeholder:text-[#737B74] focus:border-[#2C5601] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear filter search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#737B74] hover:bg-[#EFEFE9]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Difficulty Select Pill */}
              <select
                aria-label="Filter by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className={`h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition focus:outline-none ${
                  difficulty !== "all"
                    ? "border-[#2C5601] bg-[#2C5601] text-white"
                    : "border-[#D1D5CB] bg-white text-[#1C201C] hover:bg-[#F6F6F3]"
                }`}
              >
                <option value="all">Difficulty: All</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
              </select>

              {/* Duration Select Pill */}
              <select
                aria-label="Filter by duration"
                value={daysBand}
                onChange={(e) => setDaysBand(e.target.value)}
                className={`h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition focus:outline-none ${
                  daysBand !== "all"
                    ? "border-[#2C5601] bg-[#2C5601] text-white"
                    : "border-[#D1D5CB] bg-white text-[#1C201C] hover:bg-[#F6F6F3]"
                }`}
              >
                <option value="all">Duration: Any</option>
                <option value="1to2">1–2 Days</option>
                <option value="3plus">3+ Days</option>
              </select>

              {/* Max Altitude Select Pill */}
              <select
                aria-label="Filter by max altitude"
                value={altitudeBand}
                onChange={(e) => setAltitudeBand(e.target.value)}
                className={`h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition focus:outline-none ${
                  altitudeBand !== "all"
                    ? "border-[#2C5601] bg-[#2C5601] text-white"
                    : "border-[#D1D5CB] bg-white text-[#1C201C] hover:bg-[#F6F6F3]"
                }`}
              >
                <option value="all">Altitude: Any</option>
                <option value="under2500">&lt; 2,500m</option>
                <option value="2500to3500">2,500–3,500m</option>
                <option value="over3500">&gt; 3,500m</option>
              </select>

              {/* Province Select Pill */}
              <select
                aria-label="Filter by province"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className={`h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition focus:outline-none ${
                  region !== "all"
                    ? "border-[#2C5601] bg-[#2C5601] text-white"
                    : "border-[#D1D5CB] bg-white text-[#1C201C] hover:bg-[#F6F6F3]"
                }`}
              >
                <option value="all">Province: All China</option>
                {regions.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>

              {/* Saved Toggle Pill */}
              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                  savedOnly
                    ? "border-[#2C5601] bg-[#2C5601] text-white"
                    : "border-[#D1D5CB] bg-white text-[#1C201C] hover:bg-[#F6F6F3]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 font-mono text-[10px] font-bold ${
                      savedOnly
                        ? "bg-white text-[#2C5601]"
                        : "bg-[#E9F2DF] text-[#2C5601]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-bold text-[#2C5601] hover:bg-[#E9F2DF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Sort + Desktop Map Toggle */}
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#555D56]" />
                <select
                  id="trail-sort-select"
                  aria-label="Sort trails"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 cursor-pointer rounded-full border border-[#D1D5CB] bg-white px-3 text-xs font-semibold text-[#1C201C] focus:border-[#2C5601] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="distance_asc">Distance: Shortest</option>
                  <option value="distance_desc">Distance: Longest</option>
                  <option value="gain_asc">Elevation: Low to High</option>
                  <option value="gain_desc">Elevation: High to Low</option>
                  <option value="altitude_desc">Max Altitude</option>
                  <option value="days_asc">Duration: Shortest</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowMapDesktop((prev) => !prev)}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-3.5 text-xs font-semibold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3] lg:inline-flex"
              >
                <MapIcon className="h-3.5 w-3.5 text-[#2C5601]" />
                <span>{showMapDesktop ? "Hide Map" : "Show Map"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split-Screen Explorer Container */}
      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6">
        {/* Compact Header & Result Count */}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1C201C] sm:text-3xl">
              {savedOnly ? "Saved Trails" : "Explore Verified Open China Trails"}
            </h1>
            <p className="mt-1 text-xs text-[#555D56]">
              Showing{" "}
              <strong className="font-mono text-[#1C201C]">
                {filtered.length}
              </strong>{" "}
              legally audited routes ·{" "}
              <span className="font-mono">0 wild / closed routes indexed</span>
            </p>
          </div>
        </div>

        {/* Desktop Split-Screen or Full Grid + Mobile Toggle */}
        <div
          className={
            showMapDesktop
              ? "lg:grid lg:grid-cols-[minmax(430px,540px)_1fr] lg:items-start lg:gap-7"
              : ""
          }
        >
          {/* Left Trail List Column */}
          <div
            className={mobileView === "map" ? "hidden lg:block" : "block"}
          >
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-10 text-center">
                <p className="text-sm font-bold text-[#1C201C]">
                  {savedOnly
                    ? "No saved trails match these filters."
                    : "No audited trails match those filters."}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-full bg-[#2C5601] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#214201]"
                >
                  Show All Audited Trails
                </button>
              </div>
            ) : (
              <div
                className={
                  showMapDesktop
                    ? "grid gap-7 sm:grid-cols-2 lg:grid-cols-1"
                    : "grid gap-7 md:grid-cols-2 lg:grid-cols-3"
                }
              >
                {filtered.map((item) => (
                  <AllTrailsCard
                    key={item.trail.id}
                    item={item}
                    saved={isSaved(item.trail.slug)}
                    onToggleSave={(slug) =>
                      handleToggleSave(slug, item.trail.name_en)
                    }
                    highlighted={
                      hoveredSlug === item.trail.slug ||
                      selectedSlug === item.trail.slug
                    }
                    onMouseEnter={() => setHoveredSlug(item.trail.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Sticky Interactive WGS-84 Map */}
          {showMapDesktop && (
            <div
              className={`${
                mobileView === "map" ? "block" : "hidden lg:block"
              } lg:sticky lg:top-[132px] lg:h-[calc(100vh-225px)] lg:min-h-[420px] lg:max-h-[680px]`}
            >
              <ChinaExploreMap
                items={filtered}
                hoveredSlug={hoveredSlug}
                selectedSlug={selectedSlug}
                onHoverSlug={setHoveredSlug}
                onSelectSlug={setSelectedSlug}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Floating AllTrails Map / List Switcher */}
      <div className="fixed inset-x-0 bottom-5 z-30 flex justify-center lg:hidden">
        <button
          type="button"
          onClick={() =>
            setMobileView((prev) => (prev === "list" ? "map" : "list"))
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#2C5601] px-5 py-2.5 text-xs font-bold text-white shadow-xl ring-1 ring-black/15 transition hover:bg-[#214201]"
        >
          {mobileView === "list" ? (
            <>
              <MapIcon className="h-4 w-4" />
              <span>Map View</span>
            </>
          ) : (
            <>
              <List className="h-4 w-4" />
              <span>List View</span>
            </>
          )}
        </button>
      </div>

      <Toast message={toastMessage} />
    </main>
  );
}
