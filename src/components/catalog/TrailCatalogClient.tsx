"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  MapPin,
  Mountain,
  Route,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import type { Trail } from "@/lib/schemas";

export interface CatalogTrailItem {
  trail: Trail;
  seasonWindow: string;
  heroImage: string;
  heroAlt: string;
  alertCount: number;
}

interface TrailCatalogClientProps {
  items: CatalogTrailItem[];
  showHero?: boolean;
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
  showHero = false,
}: TrailCatalogClientProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [altitudeBand, setAltitudeBand] = useState<string>("all");
  const [daysBand, setDaysBand] = useState<string>("all");
  const [region, setRegion] = useState<string>("all");

  const regions = useMemo(
    () => Array.from(new Set(items.map((i) => i.trail.province_en))),
    [items],
  );

  const filtered = useMemo(() => {
    const matching = items.filter(({ trail }) => {
      if (difficulty !== "all" && trail.difficulty !== difficulty) return false;
      if (region !== "all" && trail.province_en !== region) return false;
      if (altitudeBand === "under2500" && trail.max_elevation_m >= 2500) return false;
      if (
        altitudeBand === "2500to3500" &&
        (trail.max_elevation_m < 2500 || trail.max_elevation_m > 3500)
      ) {
        return false;
      }
      if (altitudeBand === "over3500" && trail.max_elevation_m <= 3500) return false;
      if (daysBand === "1to2" && trail.min_days > 2) return false;
      if (daysBand === "3plus" && trail.max_days < 3) return false;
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
  }, [altitudeBand, daysBand, difficulty, items, region, sortBy]);

  const resetFilters = () => {
    setDifficulty("all");
    setAltitudeBand("all");
    setDaysBand("all");
    setRegion("all");
  };

  const activeFilterCount = [
    difficulty !== "all",
    altitudeBand !== "all",
    daysBand !== "all",
    region !== "all",
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="min-h-[calc(100vh-56px)]">
      {showHero && (
        <section className="bg-topo-pattern border-b border-[#E5E2DC]">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:py-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1B4332]/20 bg-white/90 px-3 py-1 text-xs font-semibold text-[#1B4332] shadow-2xs">
                <Compass className="h-3.5 w-3.5 text-[#D95D39]" />
                <span>Verified Open Trails · Foreigner-Ready Lodging</span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-5xl">
                Self-Guided China Hiking,{" "}
                <span className="text-[#1B4332]">Made Simple for International Travelers.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
                Curated, legally open multi-day hikes across China with stage-by-stage
                guides, real safety updates, and personal concierge booking for
                passport-friendly mountain guesthouses.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
        {!showHero && (
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1B4332]">
              Audited Trail Catalog
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1C1917]">
              Explore Verified Open China Routes
            </h1>
          </div>
        )}

        {/* Expandable Filter & Sort Toolbar */}
        <div className="rounded-2xl border border-[#E5E2DC] bg-white p-3.5 shadow-2xs sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  filtersOpen || hasActiveFilters
                    ? "border-[#1B4332] bg-[#1B4332] text-white"
                    : "border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1917] hover:border-[#1B4332]/50"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="rounded-full bg-[#D95D39] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
                {filtersOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#D95D39] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="trail-sort-select"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#57534E]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>Sort:</span>
              </label>
              <select
                id="trail-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1917] transition hover:border-[#1B4332]/50 focus:border-[#1B4332] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="distance_asc">Distance: Shortest First</option>
                <option value="distance_desc">Distance: Longest First</option>
                <option value="gain_asc">Elevation Gain: Low to High</option>
                <option value="gain_desc">Elevation Gain: High to Low</option>
                <option value="altitude_desc">Max Altitude: High to Low</option>
                <option value="days_asc">Duration: Shortest First</option>
              </select>
            </div>
          </div>

          {filtersOpen && (
            <div className="mt-4 grid gap-3 border-t border-[#E5E2DC] pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Difficulty */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                Difficulty
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "moderate", label: "Moderate" },
                  { id: "challenging", label: "Challenging" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      difficulty === opt.id
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#FAF9F6] text-[#57534E] ring-1 ring-[#E5E2DC] hover:text-[#1C1917]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Altitude */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                Max Altitude
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "Any" },
                  { id: "under2500", label: "< 2,500m" },
                  { id: "2500to3500", label: "2.5–3.5k" },
                  { id: "over3500", label: "> 3,500m" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAltitudeBand(opt.id)}
                    className={`rounded-full px-3 py-1 font-mono text-xs font-medium tabular-nums transition ${
                      altitudeBand === opt.id
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#FAF9F6] text-[#57534E] ring-1 ring-[#E5E2DC] hover:text-[#1C1917]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Days */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                Duration
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "Any" },
                  { id: "1to2", label: "1–2 Days" },
                  { id: "3plus", label: "3+ Days" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDaysBand(opt.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      daysBand === opt.id
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#FAF9F6] text-[#57534E] ring-1 ring-[#E5E2DC] hover:text-[#1C1917]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Region */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
                Region
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setRegion("all")}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    region === "all"
                      ? "bg-[#1B4332] text-white"
                      : "bg-[#FAF9F6] text-[#57534E] ring-1 ring-[#E5E2DC] hover:text-[#1C1917]"
                  }`}
                >
                  All China
                </button>
                {regions.map((prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => setRegion(prov)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      region === prov
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#FAF9F6] text-[#57534E] ring-1 ring-[#E5E2DC] hover:text-[#1C1917]"
                    }`}
                  >
                    {prov}
                  </button>
                ))}
              </div>
            </div>
            </div>
          )}
        </div>

        {/* Trail Cards Grid */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#57534E]">
          <span>
            Showing <strong className="font-mono text-[#1C1917]">{filtered.length}</strong>{" "}
            legally audited pilot routes
          </span>
          <span className="font-mono">0 wild / closed routes indexed</span>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E5E2DC] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#1C1917]">
              No audited trails match those filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
            >
              Show All Pilot Trails
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(({ trail, seasonWindow, heroImage, heroAlt }) => (
              <Link
                key={trail.id}
                href={`/trails/${trail.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#1B4332]/40 hover:shadow-md"
              >
                <div>
                  {/* Trail Hero Photo */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1C1917]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroImage}
                      alt={heroAlt}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332] shadow-xs backdrop-blur-sm">
                        <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                        Passport-Ready · Verified Open
                      </span>
                    </div>
                    <span className="absolute right-3 top-3 rounded-full bg-[#1C1917]/75 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-white backdrop-blur-sm">
                      {trail.difficulty}
                    </span>
                    <span className="absolute bottom-2.5 right-3 rounded-md bg-[#1C1917]/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-sm tabular-nums">
                      Peak {trail.max_elevation_m.toLocaleString()}m
                    </span>
                  </div>

                  <div className="p-5 pb-0">
                    {/* Bilingual Title */}
                    <h2 className="text-lg font-bold tracking-tight text-[#1C1917] group-hover:text-[#1B4332]">
                      {trail.name_en}
                    </h2>
                    <p className="font-cjk mt-0.5 flex items-center gap-1.5 text-sm font-medium text-[#57534E]">
                      <span>{trail.name_zh}</span>
                      <span className="text-[#E5E2DC]">·</span>
                      <span className="inline-flex items-center gap-0.5 text-xs">
                        <MapPin className="h-3 w-3 text-[#D95D39]" />
                        {trail.province_en} ({trail.province_zh})
                      </span>
                    </p>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#57534E]">
                      {trail.summary_en}
                    </p>
                  </div>
                </div>

                {/* Metrics Footer */}
                <div className="mt-4 space-y-3 border-t border-[#E5E2DC] p-5 pt-4">
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
                    <div className="rounded-lg bg-[#FAF9F6] px-2.5 py-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-sans text-[#57534E]">
                        <Route className="h-3 w-3 text-[#1B4332]" />
                        Dist
                      </div>
                      <div className="mt-0.5 font-semibold text-[#1C1917]">
                        {trail.distance_km} km
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#FAF9F6] px-2.5 py-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-sans text-[#57534E]">
                        <TrendingUp className="h-3 w-3 text-[#D95D39]" />
                        Gain
                      </div>
                      <div className="mt-0.5 font-semibold text-[#1C1917]">
                        +{trail.elevation_gain_m}m
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#FAF9F6] px-2.5 py-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-sans text-[#57534E]">
                        <Mountain className="h-3 w-3 text-[#1B4332]" />
                        Days
                      </div>
                      <div className="mt-0.5 font-semibold text-[#1C1917]">
                        {trail.min_days === trail.max_days
                          ? `${trail.min_days}d`
                          : `${trail.min_days}–${trail.max_days}d`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-[#57534E]">
                      <Calendar className="h-3.5 w-3.5 text-[#1B4332]" />
                      {seasonWindow}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#D95D39] group-hover:translate-x-0.5 transition">
                      View Guide
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
