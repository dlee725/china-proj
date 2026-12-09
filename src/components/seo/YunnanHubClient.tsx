"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import type { TrailTransportOptions } from "@/lib/trail-transport";
import { getDifficultyMeta } from "@/lib/geo/trail-utils";

export interface YunnanHubRow {
  item: CatalogTrailItem;
  transport: TrailTransportOptions;
}

interface YunnanHubClientProps {
  rows: YunnanHubRow[];
}

type DurationFilter = "all" | "day" | "multi";
type DifficultyFilter = "all" | "moderate" | "challenging";

export function YunnanHubClient({ rows }: YunnanHubClientProps) {
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("all");

  const filtered = useMemo(
    () =>
      rows.filter(({ item }) => {
        if (durationFilter === "day" && item.trail.max_days > 1) return false;
        if (durationFilter === "multi" && item.trail.max_days <= 1) return false;
        if (
          difficultyFilter !== "all" &&
          item.trail.difficulty !== difficultyFilter
        ) {
          return false;
        }
        return true;
      }),
    [difficultyFilter, durationFilter, rows],
  );

  return (
    <div className="space-y-12">
      {/* Filterable Open Yunnan Trails */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDD8CD] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
              Verified Open Routes
            </p>
            <h2 className="font-editorial mt-1 text-2xl text-[#181A18] sm:text-3xl">
              Self-guided Yunnan trails ({filtered.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <div className="inline-flex rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-0.5">
              {(
                [
                  ["all", "All"],
                  ["day", "Day Hikes"],
                  ["multi", "Multi-Day"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDurationFilter(key)}
                  className={`rounded-xs px-2.5 py-1 transition ${
                    durationFilter === key
                      ? "bg-[#181A18] text-[#F5F2EB]"
                      : "text-[#5A5E58] hover:text-[#181A18]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-0.5">
              {(
                [
                  ["all", "All Grades"],
                  ["moderate", "Moderate"],
                  ["challenging", "Challenging"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDifficultyFilter(key)}
                  className={`rounded-xs px-2.5 py-1 transition ${
                    difficultyFilter === key
                      ? "bg-[#1E3A2F] text-[#F5F2EB]"
                      : "text-[#5A5E58] hover:text-[#181A18]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ item, transport }) => {
            const diff = getDifficultyMeta(item.trail.difficulty);
            return (
              <article
                key={item.trail.id}
                className="flex flex-col overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]"
              >
                <Link
                  href={`/trails/${item.trail.slug}`}
                  className="group relative aspect-[16/10] w-full overflow-hidden bg-[#E5E0D5]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.heroImage}
                    alt={item.heroAlt}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5A5E58]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-[#B84A27]" />
                        {item.trail.region_en}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${diff.dotClass}`}
                        />
                        {diff.label}
                      </span>
                    </div>

                    <Link href={`/trails/${item.trail.slug}`}>
                      <h3 className="font-editorial text-xl leading-snug text-[#181A18] hover:underline">
                        {item.trail.name_en}
                      </h3>
                    </Link>
                    <p className="font-cjk text-xs text-[#5A5E58]">
                      {item.trail.name_zh} · {item.seasonWindow}
                    </p>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#5A5E58]">
                      {item.trail.summary_en}
                    </p>
                    <p className="text-[11px] text-[#5A5E58]">
                      <span className="font-mono text-[10px] uppercase text-[#848880]">
                        Stage via:{" "}
                      </span>
                      {transport.gatewayHubs.join(" / ")}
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

                    <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                      <Link
                        href={`/trails/${item.trail.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-sm bg-[#181A18] px-3 py-2 font-medium text-[#F5F2EB] transition hover:bg-[#1E3A2F]"
                      >
                        <span>Trail Guide</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      <Link
                        href={`/trails/${item.trail.slug}/gpx-garmin-wgs84`}
                        className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-2 text-[#181A18] hover:border-[#181A18]"
                      >
                        GPX
                      </Link>
                      <Link
                        href={`/trails/${item.trail.slug}/access-foreign-passport`}
                        className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] px-2.5 py-2 text-[#181A18] hover:border-[#181A18]"
                      >
                        Passport
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Altitude, Season & Gateway Matrix */}
      <section className="space-y-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
            Planning Matrix
          </p>
          <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
            Altitude, season &amp; gateway hubs
          </h2>
        </div>

        <div className="overflow-x-auto rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#DDD8CD] bg-[#EFECE3] font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                <th className="px-4 py-3 font-medium">Trail</th>
                <th className="px-4 py-3 font-medium">Best Season</th>
                <th className="px-4 py-3 font-medium">Max Altitude</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Gateway Hub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD8CD] text-xs">
              {rows.map(({ item, transport }) => (
                <tr key={item.trail.id}>
                  <td className="px-4 py-3 font-semibold text-[#181A18]">
                    <Link
                      href={`/trails/${item.trail.slug}`}
                      className="hover:text-[#1E3A2F] hover:underline"
                    >
                      {item.trail.name_en}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#5A5E58]">
                    {item.seasonWindow}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#181A18]">
                    {item.trail.max_elevation_m.toLocaleString()} m
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#5A5E58]">
                    {item.trail.min_days === item.trail.max_days
                      ? `${item.trail.min_days} day${item.trail.min_days === 1 ? "" : "s"}`
                      : `${item.trail.min_days}–${item.trail.max_days} days`}
                  </td>
                  <td className="px-4 py-3 text-[#5A5E58]">
                    {transport.gatewayHubs.join(" / ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
          <div className="space-y-1">
            <h3 className="font-editorial text-xl text-[#181A18]">
              Explore all routes on the Topographic Atlas
            </h3>
            <p className="text-xs text-[#5A5E58]">
              Inspect trail tracks, elevation gain, and waypoints across
              northwestern Yunnan on one interactive map.
            </p>
          </div>
          <Link
            href="/trails"
            className="inline-flex items-center gap-2 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Open Atlas Map</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
