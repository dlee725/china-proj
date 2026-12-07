"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { TrailPhoto } from "@/lib/trail-photos";

interface TrailPhotoGalleryProps {
  photos: TrailPhoto[];
  overlayContent?: React.ReactNode;
  topRightActions?: React.ReactNode;
  onSelectStage?: (stageNumber: number) => void;
}

export function TrailPhotoGallery({
  photos,
  overlayContent,
  topRightActions,
  onSelectStage,
}: TrailPhotoGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const safePhotos = photos;
  const current = safePhotos[activeIdx] ?? safePhotos[0];

  const openAt = (idx: number) => {
    setActiveIdx(idx);
    setLightboxOpen(true);
    const stageNum = safePhotos[idx]?.stage_number;
    if (stageNum !== undefined && onSelectStage) {
      onSelectStage(stageNum);
    }
  };

  const goTo = useCallback(
    (nextIdx: number) => {
      if (safePhotos.length === 0) return;
      const wrapped = (nextIdx + safePhotos.length) % safePhotos.length;
      setActiveIdx(wrapped);
      const stageNum = safePhotos[wrapped]?.stage_number;
      if (stageNum !== undefined && onSelectStage) {
        onSelectStage(stageNum);
      }
    },
    [onSelectStage, safePhotos],
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goTo(activeIdx - 1);
      if (e.key === "ArrowRight") goTo(activeIdx + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, goTo, lightboxOpen]);

  if (!current) return null;

  const hasMosaic = safePhotos.length >= 3;

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-[#E2E4DD] bg-[#1C201C] shadow-xs">
        {hasMosaic ? (
          <div className="grid h-[300px] gap-1.5 sm:h-[430px] md:grid-cols-3">
            {/* Primary Left Photo (2 cols) */}
            <button
              type="button"
              onClick={() => openAt(0)}
              aria-label={`Open photo lightbox: ${safePhotos[0].caption_en}`}
              className="group relative h-full w-full overflow-hidden text-left md:col-span-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safePhotos[0].src}
                alt={safePhotos[0].alt_en}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
              />
            </button>

            {/* Right Stacked Thumbnails */}
            <div className="hidden h-full grid-rows-2 gap-1.5 md:grid">
              {safePhotos.slice(1, 3).map((photo, offset) => {
                const idx = offset + 1;
                return (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => openAt(idx)}
                    aria-label={`Open photo lightbox: ${photo.caption_en}`}
                    className="group relative h-full w-full overflow-hidden text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.alt_en}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAt(0)}
            aria-label={`Open photo lightbox: ${safePhotos[0].caption_en}`}
            className="group relative block h-[290px] w-full overflow-hidden text-left sm:h-[420px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safePhotos[0].src}
              alt={safePhotos[0].alt_en}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          </button>
        )}

        {/* Cinematic Gradient Scrim for Legible Hero Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />

        {/* Top-Right Floating Actions (Save, Share) */}
        {topRightActions && (
          <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-4 sm:top-4">
            {topRightActions}
          </div>
        )}

        {/* Bottom-Left Hero Title / Difficulty Overlay */}
        {overlayContent && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 pb-14 sm:p-7 sm:pb-7 md:pr-48">
            <div className="pointer-events-auto">{overlayContent}</div>
          </div>
        )}

        {/* Bottom-Right All Photos Trigger */}
        <button
          type="button"
          onClick={() => openAt(0)}
          className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#1C201C] shadow-md backdrop-blur-sm transition hover:bg-white sm:bottom-4 sm:right-4 sm:px-3.5 sm:py-2"
        >
          <Images className="h-3.5 w-3.5 text-[#2C5601]" />
          <span>All photos ({safePhotos.length})</span>
        </button>
      </div>

      {/* Fullscreen Bilingual Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trail photo gallery"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 text-white sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
              <Camera className="h-4 w-4 text-[#86D145]" />
              <span>{current.location_label}</span>
              <span className="font-mono text-white/60">
                {activeIdx + 1} / {safePhotos.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo lightbox"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.alt_en}
              className="max-h-[68vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />

            {safePhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(activeIdx - 1)}
                  aria-label="Previous trail photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-sm transition hover:bg-white/30"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIdx + 1)}
                  aria-label="Next trail photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-sm transition hover:bg-white/30"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <div className="mx-auto w-full max-w-4xl space-y-3 text-center">
            <div>
              <p className="text-sm font-bold text-white">{current.caption_en}</p>
              <p className="font-cjk mt-0.5 text-xs text-white/80">
                {current.caption_zh}
              </p>
            </div>

            {safePhotos.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
                {safePhotos.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Select photo ${idx + 1}: ${photo.caption_en}`}
                    className={`h-14 w-24 shrink-0 overflow-hidden rounded-lg transition ${
                      idx === activeIdx
                        ? "ring-2 ring-[#86D145] ring-offset-2 ring-offset-black"
                        : "opacity-55 hover:opacity-100"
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
        </div>
      )}
    </>
  );
}
