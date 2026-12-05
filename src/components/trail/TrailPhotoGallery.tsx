"use client";

import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import type { TrailPhoto } from "@/lib/trail-photos";

interface TrailPhotoGalleryProps {
  photos: TrailPhoto[];
  onSelectStage?: (stageNumber: number) => void;
}

export function TrailPhotoGallery({
  photos,
  onSelectStage,
}: TrailPhotoGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = photos[activeIdx] ?? photos[0];
  if (!current) return null;

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + photos.length) % photos.length;
    setActiveIdx(wrapped);
    const stageNum = photos[wrapped]?.stage_number;
    if (stageNum !== undefined && onSelectStage) {
      onSelectStage(stageNum);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white shadow-2xs">
      {/* Main Photo */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1C1917]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.src}
          alt={current.alt_en}
          className="h-full w-full object-cover transition duration-300"
        />

        {/* Subtle bottom caption gradient */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3.5 pt-10 text-white">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/80">
            <span className="inline-flex items-center gap-1">
              <Camera className="h-3 w-3 text-[#f4a289]" />
              {current.location_label}
            </span>
            <span className="font-mono">
              {activeIdx + 1} / {photos.length}
            </span>
          </div>
          <p className="mt-1 text-xs font-bold leading-snug text-white">
            {current.caption_en}
          </p>
          <p className="font-cjk text-[11px] text-white/85">
            {current.caption_zh}
          </p>
        </div>

        {/* Prev / Next arrows when multiple photos */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIdx - 1)}
              aria-label="Previous trail photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/75"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIdx + 1)}
              aria-label="Next trail photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/75"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {photos.length > 1 && (
        <div className="grid grid-cols-3 gap-2 border-t border-[#E5E2DC] bg-[#FAF9F6] p-2.5">
          {photos.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => goTo(idx)}
              className={`group relative aspect-[16/10] overflow-hidden rounded-lg transition ${
                idx === activeIdx
                  ? "ring-2 ring-[#D95D39] ring-offset-1"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt_en}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
