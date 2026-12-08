"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Compass,
  Map as MapIcon,
  Mountain,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { AllTrailsCard } from "@/components/catalog/AllTrailsCard";
import { Toast } from "@/components/ui/Toast";
import { useSavedTrails } from "@/hooks/useSavedTrails";

interface HomeDiscoveryClientProps {
  items: CatalogTrailItem[];
}

type CategoryPillId =
  | "all"
  | "moderate"
  | "challenging"
  | "canyon"
  | "altitude"
  | "short"
  | "multiday"
  | "saved";

const CATEGORY_PILLS: {
  id: CategoryPillId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All Trails", icon: Compass },
  { id: "moderate", label: "Moderate", icon: TrendingUp },
  { id: "challenging", label: "Challenging", icon: Mountain },
  { id: "canyon", label: "Canyon & Gorge", icon: Sparkles },
  { id: "altitude", label: "High Altitude", icon: Mountain },
  { id: "short", label: "1–2 Days", icon: Calendar },
  { id: "multiday", label: "3+ Days", icon: Calendar },
  { id: "saved", label: "Saved", icon: Bookmark },
];

export function HomeDiscoveryClient({ items }: HomeDiscoveryClientProps) {
  const router = useRouter();
  const { isSaved, toggleSaved, count } = useSavedTrails();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryPillId>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(({ trail }) => {
      const hay = [
        trail.name_en,
        trail.name_zh,
        trail.region_en,
        trail.region_zh,
        trail.province_en,
        trail.province_zh,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const { trail, tags } = item;
      switch (activeCategory) {
        case "moderate":
          return trail.difficulty === "moderate";
        case "challenging":
          return trail.difficulty === "challenging";
        case "canyon":
          return (
            tags.some((t) => t.toLowerCase().includes("canyon")) ||
            trail.slug.includes("tiger-leaping")
          );
        case "altitude":
          return trail.max_elevation_m >= 2600;
        case "short":
          return trail.min_days <= 2;
        case "multiday":
          return trail.max_days >= 3;
        case "saved":
          return isSaved(trail.slug);
        default:
          return true;
      }
    });
  }, [activeCategory, isSaved, items]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/trails?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/trails");
    }
  };

  const yunnanCount = items.filter((i) => i.trail.province_en === "Yunnan").length;
  const yubengSeriesItems = useMemo(
    () =>
      items
        .filter((i) => i.series?.slug === "yubeng-valley-series")
        .sort((a, b) => (a.series?.order ?? 0) - (b.series?.order ?? 0)),
    [items],
  );
  const yubengTotalKm = useMemo(
    () =>
      Number(
        yubengSeriesItems
          .reduce((acc, i) => acc + i.trail.distance_km, 0)
          .toFixed(1),
      ),
    [yubengSeriesItems],
  );

  return (
    <main className="bg-white">
      {/* Full-Bleed Scenic AllTrails Hero */}
      <section className="relative overflow-hidden bg-[#1C201C]">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/trails/tiger-leaping-gorge-hero.jpg"
            alt="Tiger Leaping Gorge mountain ridge trail in Yunnan, China"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/65" />
        </div>

        <div className="relative mx-auto flex min-h-[360px] max-w-[1440px] flex-col items-center justify-center px-4 py-10 text-center sm:min-h-[460px] sm:px-6 sm:py-16 lg:py-20">
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            Find your next trail in China
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium text-white/90 sm:text-base">
            Legally open mountain trails across China with stage-by-stage guides and concierge support.
          </p>

          {/* Centered AllTrails Pill Search Bar */}
          <div className="relative mt-6 w-full max-w-2xl sm:mt-7">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-full bg-white p-1.5 pl-3.5 shadow-xl ring-1 ring-black/10 sm:pl-4"
            >
              <Search className="h-4.5 w-4.5 shrink-0 text-[#555D56] sm:h-5 sm:w-5" />
              <input
                id="home-trail-search"
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tiger Leaping, Yubeng, or 云南..."
                aria-label="Search legally open China trails"
                className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-sm text-[#1C201C] placeholder:text-[#737B74] focus:outline-none sm:px-3 sm:text-base"
              />
              <button
                type="submit"
                aria-label="Search trails"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#2C5601] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#214201] sm:px-5 sm:text-sm"
              >
                <span className="hidden sm:inline">Search</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Instant Autocomplete Dropdown */}
            {searchFocused && suggestions.length > 0 && (
              <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#E2E4DD] bg-white text-left shadow-2xl sm:inset-x-2">
                <div className="border-b border-[#E2E4DD] bg-[#F6F6F3] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#555D56]">
                  Audited Pilot Trails ({suggestions.length})
                </div>
                <ul className="divide-y divide-[#E2E4DD]">
                  {suggestions.map(({ trail, heroImage }) => (
                    <li key={trail.id}>
                      <Link
                        href={`/trails/${trail.slug}`}
                        className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#F6F6F3]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={heroImage}
                          alt={trail.name_en}
                          className="h-10 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#1C201C]">
                            {trail.name_en}
                          </p>
                          <p className="font-cjk truncate text-xs text-[#555D56]">
                            {trail.name_zh} · {trail.province_en} ({trail.province_zh})
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-[#555D56]">
                          {trail.distance_km} km
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Quick Exploration Shortcuts */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white">
            <Link
              href="/trails"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 backdrop-blur-sm transition hover:bg-white/25 sm:py-1.5"
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Explore all audited routes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/trails?region=Yunnan"
              className="rounded-full bg-black/35 px-3.5 py-2 backdrop-blur-sm transition hover:bg-black/55 sm:py-1.5"
            >
              Yunnan
            </Link>
            <Link
              href="/trails?days=1to2"
              className="rounded-full bg-black/35 px-3.5 py-2 backdrop-blur-sm transition hover:bg-black/55 sm:py-1.5"
            >
              1–2 Days
            </Link>
            <Link
              href="/trails?altitude=over3500"
              className="rounded-full bg-black/35 px-3.5 py-2 backdrop-blur-sm transition hover:bg-black/55 sm:py-1.5"
            >
              High Altitude
            </Link>
          </div>
        </div>
      </section>

      {/* Horizontal Category Pill Ribbon */}
      <section className="border-b border-[#E2E4DD] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_PILLS.map((pill) => {
              const Icon = pill.icon;
              const isActive = activeCategory === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setActiveCategory(pill.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "border-[#2C5601] bg-[#2C5601] text-white shadow-2xs"
                      : "border-[#D1D5CB] bg-white text-[#1C201C] hover:border-[#2C5601]/60 hover:bg-[#F6F6F3]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{pill.label}</span>
                  {pill.id === "saved" && count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                        isActive
                          ? "bg-white text-[#2C5601]"
                          : "bg-[#E9F2DF] text-[#2C5601]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Trails Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1C201C]">
              Top audited trails in China
            </h2>
            <p className="mt-1 text-sm text-[#555D56]">
              Showing{" "}
              <strong className="font-mono text-[#1C201C]">
                {filteredItems.length}
              </strong>{" "}
              audited Yunnan trails · closure &amp; restriction alerts marked
            </p>
          </div>
          <Link
            href="/trails"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3] sm:text-sm"
          >
            <span>Open Map Explorer</span>
            <ArrowRight className="h-4 w-4 text-[#2C5601]" />
          </Link>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-10 text-center">
            <p className="text-sm font-bold text-[#1C201C]">
              {activeCategory === "saved"
                ? "You haven't saved any trails yet."
                : "No trails match this category filter."}
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="mt-3 rounded-full bg-[#2C5601] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#214201]"
            >
              Show All Audited Trails
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <AllTrailsCard
                key={item.trail.id}
                item={item}
                saved={isSaved(item.trail.slug)}
                onToggleSave={(slug) =>
                  handleToggleSave(slug, item.trail.name_en)
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Yubeng Valley Series Showcase */}
      {yubengSeriesItems.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:pb-12">
          <div className="rounded-3xl border border-[#E2E4DD] bg-[#F6F6F3] p-5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2C5601] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Trail Series · {yubengSeriesItems.length} Routes
                </span>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#1C201C]">
                  Yubeng Valley Series{" "}
                  <span className="font-cjk text-lg font-semibold text-[#555D56]">
                    雨崩徒步系列
                  </span>
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-[#555D56]">
                  Six Meili Snow Mountain routes ({yubengTotalKm} km total) —
                  Parts 1–3 are open; Parts 4–6 carry active undeveloped-area
                  closure warnings.
                </p>
              </div>
              <Link
                href="/trails?q=Yubeng"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#E9F2DF] sm:text-sm"
              >
                <span>View Series on Map</span>
                <ArrowRight className="h-4 w-4 text-[#2C5601]" />
              </Link>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {yubengSeriesItems.map((item) => (
                <Link
                  key={item.trail.id}
                  href={`/trails/${item.trail.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E4DD] bg-white transition hover:border-[#2C5601] hover:shadow-md"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-[#EFEFE9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.heroImage}
                      alt={item.heroAlt}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#1C201C]/85 px-2.5 py-1 text-[11px] font-bold text-[#A9E36F] backdrop-blur-sm">
                      {item.series?.partLabel}
                    </span>
                    <span className="absolute bottom-2.5 right-3 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1C201C]">
                      {item.trail.distance_km} km · {item.routeType}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-base font-bold text-[#1C201C] group-hover:text-[#2C5601]">
                        {item.trail.name_en}
                      </h3>
                      <p className="font-cjk text-xs font-medium text-[#555D56]">
                        {item.trail.name_zh}
                      </p>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#555D56]">
                        {item.trail.summary_en}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#EFEFE9] pt-2.5 font-mono text-[11px] font-semibold text-[#555D56]">
                      <span>
                        +{item.trail.elevation_gain_m.toLocaleString()} m · Peak{" "}
                        {item.trail.max_elevation_m.toLocaleString()} m
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#2C5601] transition group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Explore by Province Spotlight */}
      <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:pb-12">
        <div className="mb-5">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#1C201C]">
            Explore by province
          </h2>
          <p className="mt-1 text-sm text-[#555D56]">
            Curated regions with verified scenic ticketing and trailhead logistics.
          </p>
        </div>

        <div className="grid gap-5">
          <Link
            href="/trails?region=Yunnan"
            className="group relative flex min-h-[210px] items-end overflow-hidden rounded-3xl bg-[#1C201C] p-6 sm:min-h-[240px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/trails/yubeng-village-hero.jpg"
              alt="Yunnan snow mountains and alpine trail"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="relative flex w-full items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#A9E36F]">
                  {yunnanCount} Audited Routes · Southwest Corridor
                </p>
                <h3 className="mt-1 text-2xl font-extrabold">
                  Yunnan <span className="font-cjk font-semibold text-white/85">云南省</span>
                </h3>
                <p className="mt-1 text-xs text-white/85 sm:text-sm">
                  Tiger Leaping Gorge High Trail &amp; Yubeng Meili Snow Mountain Basecamp
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1C201C] transition group-hover:bg-[#2C5601] group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <Toast message={toastMessage} />
    </main>
  );
}
