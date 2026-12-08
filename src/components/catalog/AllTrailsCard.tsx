"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { getDifficultyMeta, getRouteStatusMeta } from "@/lib/geo/trail-utils";

interface AllTrailsCardProps {
  item: CatalogTrailItem;
  saved: boolean;
  onToggleSave: (slug: string) => void;
  highlighted?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function AllTrailsCard({
  item,
  saved,
  onToggleSave,
  highlighted = false,
  onMouseEnter,
  onMouseLeave,
}: AllTrailsCardProps) {
  const { trail, photos, seasonWindow, routeType, hasBlockingAlert, series } = item;
  const [photoIdx, setPhotoIdx] = useState(0);

  const safePhotos = photos.length > 0 ? photos : [{ src: item.heroImage, alt_en: item.heroAlt }];
  const currentPhoto = safePhotos[photoIdx % safePhotos.length] ?? safePhotos[0];
  const difficulty = getDifficultyMeta(trail.difficulty);
  const statusMeta = getRouteStatusMeta(trail.route_status);

  const daysLabel =
    trail.min_days === trail.max_days
      ? `${trail.min_days}d`
      : `${trail.min_days}–${trail.max_days}d`;

  const cyclePhoto = (e: React.MouseEvent, delta: number) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((prev) => (prev + delta + safePhotos.length) % safePhotos.length);
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleSave(trail.slug);
  };

  return (
    <article
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`group relative flex flex-col rounded-2xl transition ${
        highlighted
          ? "ring-2 ring-[#2C5601] ring-offset-4 ring-offset-white"
          : ""
      }`}
    >
      {/* Photo Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EFEFE9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentPhoto.src}
          alt={currentPhoto.alt_en}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {/* Subtle Top/Bottom Contrast Scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15" />

        {/* Top-Left Legal Access & Closure Pill */}
        <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-sm ${
              statusMeta.isRestricted
                ? "bg-[#FEF3C7]/95 text-[#92400E]"
                : "bg-white/95 text-[#1C201C]"
            }`}
          >
            {statusMeta.isRestricted ? (
              <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2C5601]" />
            )}
            {statusMeta.label}
          </span>
          {hasBlockingAlert && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B82929]/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs backdrop-blur-sm">
              <AlertTriangle className="h-3 w-3" />
              Closure Alert
            </span>
          )}
        </div>

        {/* Top-Right Save Heart Button */}
        <button
          type="button"
          onClick={handleSaveClick}
          aria-label={saved ? `Remove ${trail.name_en} from saved` : `Save ${trail.name_en}`}
          aria-pressed={saved}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#1C201C] shadow-sm backdrop-blur-sm transition hover:scale-105 hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 transition ${
              saved ? "fill-[#B82929] text-[#B82929]" : "text-[#1C201C]"
            }`}
          />
        </button>

        {/* Bottom-Left Series Badge */}
        {series && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C201C]/85 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#A9E36F] shadow-xs backdrop-blur-sm">
              {series.name_en} · {series.partLabel}
            </span>
          </div>
        )}

        {/* Carousel Prev / Next Arrows */}
        {safePhotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => cyclePhoto(e, -1)}
              aria-label="Previous trail photo"
              className="absolute left-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1C201C] opacity-0 shadow-sm backdrop-blur-sm transition hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => cyclePhoto(e, 1)}
              aria-label="Next trail photo"
              className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1C201C] opacity-0 shadow-sm backdrop-blur-sm transition hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Pagination Dots */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5">
              {safePhotos.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === photoIdx % safePhotos.length
                      ? "w-4 bg-white"
                      : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Below-Photo AllTrails Clean Metadata */}
      <div className="mt-3 space-y-1 px-0.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#555D56]">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${difficulty.badgeClasses}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${difficulty.dotClass}`} />
            {difficulty.label}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium">{routeType}</span>
          <span aria-hidden="true">·</span>
          <span className="font-cjk truncate">
            {trail.province_en} ({trail.province_zh})
          </span>
        </div>

        <h3 className="pt-0.5 text-[17px] font-bold leading-snug text-[#1C201C]">
          <Link
            href={`/trails/${trail.slug}`}
            className="after:absolute after:inset-0 focus:outline-none group-hover:underline"
          >
            {trail.name_en}
          </Link>
          <span className="font-cjk ml-1.5 text-sm font-medium text-[#555D56]">
            {trail.name_zh}
          </span>
        </h3>

        <p className="font-mono text-xs font-medium text-[#555D56] tabular-nums">
          Length: {trail.distance_km} km · Gain: +{trail.elevation_gain_m.toLocaleString()} m · Est.{" "}
          {daysLabel} · Peak: {trail.max_elevation_m.toLocaleString()} m
        </p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-xs text-[#737B74]">
          <span>Best: {seasonWindow}</span>
          {hasBlockingAlert && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#B82929]">
                Active Closure Notice
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
