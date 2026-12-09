"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Heart,
  Images,
  Share2,
  X,
} from "lucide-react";
import type { Poi, PublicTrailDetail } from "@/lib/schemas";
import type { TrailSeriesContext } from "@/lib/catalog";
import { getTrailPhotos } from "@/lib/trail-photos";
import {
  buildGpxXml,
  getDifficultyMeta,
  getRouteStatusMeta,
  type ElevationProfilePoint,
} from "@/lib/geo/trail-utils";
import { useSavedTrails } from "@/hooks/useSavedTrails";
import { TrailRouteMap } from "@/components/map/TrailRouteMap";
import { ElevationProfileChart } from "@/components/trail/ElevationProfileChart";
import { LocalBookingPaywallModal } from "@/components/v2/LocalBookingPaywallModal";
import { Toast } from "@/components/ui/Toast";

interface V2TrailDetailClientProps {
  detail: PublicTrailDetail;
  seriesContext?: TrailSeriesContext | null;
}

function formatPoiCategory(cat: Poi["category"]): string {
  return cat.replaceAll("_", " ");
}

export function V2TrailDetailClient({
  detail,
  seriesContext = null,
}: V2TrailDetailClientProps) {
  const { trail, stages, lodging, pois, permits_and_alerts } = detail;
  const photos = getTrailPhotos(trail.slug);
  const difficulty = getDifficultyMeta(trail.difficulty);
  const statusMeta = getRouteStatusMeta(trail.route_status);

  const router = useRouter();
  const { isSaved, toggleSaved } = useSavedTrails();
  const saved = isSaved(trail.slug);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hasBookingPass, setHasBookingPass] = useState(false);
  const [selectedLodgingId, setSelectedLodgingId] = useState<string | null>(
    lodging[0]?.id ?? null,
  );
  const [hoveredElevPoint, setHoveredElevPoint] =
    useState<ElevationProfilePoint | null>(null);
  const [selectedStageNumber, setSelectedStageNumber] = useState<number | null>(
    null,
  );
  const [selectedPoiId, setSelectedPoiId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.stage_number - b.stage_number),
    [stages],
  );

  const advisoryAlerts = useMemo(
    () => permits_and_alerts.filter((a) => !a.is_blocking),
    [permits_and_alerts],
  );

  const daysLabel =
    trail.min_days === trail.max_days
      ? `${trail.min_days} day${trail.min_days === 1 ? "" : "s"}`
      : `${trail.min_days}–${trail.max_days} days`;

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "cancelled") {
      showToast("Checkout cancelled");
      window.history.replaceState({}, "", window.location.pathname);
    }

    async function checkPassStatus() {
      try {
        const res = await fetch(
          `/api/billing/status?trailSlug=${encodeURIComponent(trail.slug)}`,
        );
        const data = (await res.json()) as { unlocked?: boolean };
        if (active && data.unlocked) {
          setHasBookingPass(true);
        }
      } catch {
        // Ignore status check errors on mount
      }
    }

    checkPassStatus();
    return () => {
      active = false;
    };
  }, [trail.slug]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const openBookingFor = (lodgingId: string | null) => {
    if (hasBookingPass) {
      const qs = lodgingId ? `?lodgingId=${encodeURIComponent(lodgingId)}` : "";
      router.push(`/trails/${trail.slug}/book${qs}`);
      return;
    }
    setSelectedLodgingId(lodgingId);
    setDrawerOpen(true);
  };

  const handleSave = () => {
    const nowSaved = toggleSaved(trail.slug);
    showToast(
      nowSaved
        ? `Saved ${trail.name_en}`
        : `Removed ${trail.name_en} from saved`,
    );
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showToast("Trail guide link copied");
    } catch {
      showToast("Ready to share this trail guide");
    }
  };

  const handleDownloadGpx = () => {
    try {
      const gpxXml = buildGpxXml(trail, sortedStages, pois);
      const blob = new Blob([gpxXml], { type: "application/gpx+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${trail.slug}.gpx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${trail.slug}.gpx`);
    } catch {
      showToast("GPX export unavailable for closed routes");
    }
  };

  const goToPhoto = useCallback(
    (nextIdx: number) => {
      if (photos.length === 0) return;
      const wrapped = (nextIdx + photos.length) % photos.length;
      setActivePhotoIdx(wrapped);
    },
    [photos.length],
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goToPhoto(activePhotoIdx - 1);
      if (e.key === "ArrowRight") goToPhoto(activePhotoIdx + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhotoIdx, goToPhoto, lightboxOpen]);

  const activePhoto = photos[activePhotoIdx] ?? photos[0];

  return (
    <article className="pb-24">
      {/* 1. Editorial Header */}
      <header className="border-b border-[#DDD8CD] bg-[#F5F2EB]">
        <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-8 sm:py-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A5E58]"
          >
            <Link href="/" className="hover:text-[#181A18] hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/trails?q=${encodeURIComponent(trail.region_en)}`}
              className="hover:text-[#181A18] hover:underline"
            >
              {trail.region_en}
            </Link>
            <span>/</span>
            <span className="text-[#181A18]">{trail.name_en}</span>
          </nav>

          {/* Title & Action Bar */}
          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {!statusMeta.isRestricted && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#E4EFE8] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E3A2F]">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    {statusMeta.label}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                  <span className={`h-2 w-2 rounded-full ${difficulty.dotClass}`} />
                  {difficulty.label}
                </span>

                <span className="font-mono text-[11px] text-[#5A5E58]">
                  {trail.province_en} ·{" "}
                  <span className="font-cjk">{trail.region_zh}</span>
                </span>
              </div>

              <div>
                <h1 className="font-editorial text-3xl leading-[1.08] tracking-tight text-[#181A18] sm:text-5xl">
                  {trail.name_en}
                </h1>
                <p className="font-cjk mt-1.5 text-lg text-[#5A5E58]">
                  {trail.name_zh}
                </p>
              </div>

              <p className="text-[15px] leading-relaxed text-[#5A5E58]">
                {trail.summary_en}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
              <button
                type="button"
                onClick={handleSave}
                className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 font-mono text-xs font-medium transition ${
                  saved
                    ? "border-[#B84A27] bg-[#FDF2EE] text-[#B84A27]"
                    : "border-[#DDD8CD] bg-[#FDFCF9] text-[#181A18] hover:border-[#181A18]"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    saved ? "fill-[#B84A27] text-[#B84A27]" : ""
                  }`}
                />
                <span>{saved ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3.5 py-2 font-mono text-xs font-medium text-[#181A18] transition hover:border-[#181A18]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadGpx}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] px-3.5 py-2 font-mono text-xs font-medium text-[#181A18] transition hover:border-[#181A18]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>GPX</span>
              </button>

              <button
                type="button"
                onClick={() => openBookingFor(lodging[0]?.id ?? null)}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#1E3A2F] px-4 py-2 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
              >
                <BedDouble className="h-3.5 w-3.5" />
                <span>Local Booking Support</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Framed Cover Photograph + 5-Cell Swiss Telemetry Strip */}
      <section className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-8">
        {activePhoto && (
          <div className="overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]">
            <button
              type="button"
              onClick={() => {
                setActivePhotoIdx(0);
                setLightboxOpen(true);
              }}
              aria-label={`Open trail photo lightbox: ${photos[0]?.caption_en ?? trail.name_en}`}
              className="group relative block aspect-[16/7] min-h-[240px] w-full overflow-hidden bg-[#E5E0D5] text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photos[0].src}
                alt={photos[0].alt_en}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
              />
              {photos.length > 1 && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-sm border border-[#DDD8CD] bg-[#FDFCF9]/95 px-3 py-1.5 font-mono text-[11px] font-medium text-[#181A18] shadow-sm backdrop-blur-sm">
                  <Images className="h-3.5 w-3.5 text-[#1E3A2F]" />
                  <span>Inspect {photos.length} field photos</span>
                </span>
              )}
            </button>

            {photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto border-t border-[#DDD8CD] bg-[#EFECE3]/60 px-4 py-2.5">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => {
                      setActivePhotoIdx(idx);
                      setLightboxOpen(true);
                    }}
                    className="group relative h-12 w-20 shrink-0 overflow-hidden rounded-xs border border-[#DDD8CD]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.alt_en}
                      className="h-full w-full object-cover opacity-85 transition group-hover:opacity-100"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* 5-Cell Swiss Telemetry Strip */}
            <div className="grid grid-cols-2 divide-y divide-[#DDD8CD] border-t border-[#DDD8CD] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                  Distance
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#181A18] tabular-nums">
                  {trail.distance_km} km
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                  Elevation Gain
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#181A18] tabular-nums">
                  +{trail.elevation_gain_m} m
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                  Max Altitude
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#181A18] tabular-nums">
                  {trail.max_elevation_m.toLocaleString()} m
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                  Duration
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#181A18] tabular-nums">
                  {daysLabel}
                </p>
              </div>
              <div className="col-span-2 p-4 sm:col-span-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5A5E58]">
                  Difficulty
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#181A18]">
                  {difficulty.label}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Yubeng Valley Series Rail (when applicable) */}
      {seriesContext && (
        <section className="mx-auto max-w-[1360px] px-4 pt-6 sm:px-8">
          <div className="rounded-sm border border-[#2E312D] bg-[#181A18] p-4 text-[#F5F2EB]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8825C]">
                  Expedition Series
                </span>
                <span className="font-editorial text-base text-[#F5F2EB]">
                  {seriesContext.name_en}
                </span>
                <span className="font-cjk text-xs text-[#A9A69C]">
                  {seriesContext.name_zh}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#A9A69C]">
                Part {seriesContext.currentOrder} of{" "}
                {seriesContext.trails.length}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
              {seriesContext.trails.map((sibling) => {
                const isCurrent = sibling.slug === trail.slug;
                return (
                  <Link
                    key={sibling.slug}
                    href={`/trails/${sibling.slug}`}
                    className={`rounded-xs border px-3 py-2 transition ${
                      isCurrent
                        ? "border-[#D8825C] bg-[#252924]"
                        : "border-[#2E312D] bg-[#20231F] hover:border-[#6D7369]"
                    }`}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#D8825C]">
                      {sibling.partLabel}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#F5F2EB]">
                      {sibling.name_en}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#A9A69C] tabular-nums">
                      {sibling.distance_km} km · +{sibling.elevation_gain_m} m
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Editorial 8 / 4 Body */}
      <section className="mx-auto grid max-w-[1360px] gap-8 px-4 pt-8 sm:px-8 lg:grid-cols-12">
        {/* Left 8 Columns: Map, Elevation, Stages, Alerts, Waypoints */}
        <div className="space-y-8 lg:col-span-8">
          {/* Topographic Route Map */}
          <div className="overflow-hidden rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                  Interactive Map
                </p>
                <h2 className="font-editorial text-2xl text-[#181A18]">
                  Route corridor &amp; waypoints
                </h2>
              </div>
              {selectedStageNumber !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedStageNumber(null)}
                  className="rounded-sm border border-[#DDD8CD] px-2.5 py-1 font-mono text-[11px] text-[#5A5E58] hover:border-[#181A18] hover:text-[#181A18]"
                >
                  Show all {sortedStages.length} stages
                </button>
              )}
            </div>

            <TrailRouteMap
              trail={trail}
              stages={sortedStages}
              pois={pois}
              hoveredPoint={hoveredElevPoint}
              selectedStageNumber={selectedStageNumber}
              selectedPoiId={selectedPoiId}
              onSelectPoi={setSelectedPoiId}
            />
          </div>

          {/* Elevation Profile */}
          <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-4 sm:p-5">
            <ElevationProfileChart
              stages={sortedStages}
              onHoverPoint={setHoveredElevPoint}
            />
          </div>

          {/* Stage-by-Stage Field Itinerary (Multi-Stage Routes Only) */}
          {sortedStages.length > 1 && (
            <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2 border-b border-[#DDD8CD] pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                  Field Itinerary
                </p>
                <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                  Stage-by-stage breakdown ({sortedStages.length})
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#5A5E58]">
                Click a stage to isolate its line on the map
              </span>
            </div>

            <div className="relative space-y-6 border-l border-[#DDD8CD] pl-6">
              {sortedStages.map((stage) => {
                const isSelected = selectedStageNumber === stage.stage_number;
                return (
                  <div key={stage.id} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border font-mono text-[9px] font-bold ${
                        isSelected
                          ? "border-[#B84A27] bg-[#B84A27] text-white"
                          : "border-[#181A18] bg-[#FDFCF9] text-[#181A18]"
                      }`}
                    >
                      {stage.stage_number}
                    </span>

                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedStageNumber((cur) =>
                              cur === stage.stage_number
                                ? null
                                : stage.stage_number,
                            )
                          }
                          className="text-left"
                        >
                          <h3 className="font-editorial text-xl text-[#181A18] hover:underline">
                            Stage {stage.stage_number}: {stage.name_en}
                          </h3>
                        </button>
                        <p className="font-cjk text-xs text-[#5A5E58]">
                          {stage.name_zh} · {stage.start_point_en} →{" "}
                          {stage.end_point_en}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#181A18] tabular-nums">
                        <span className="rounded-xs bg-[#EFECE3] px-2 py-0.5">
                          {stage.distance_km} km
                        </span>
                        <span className="rounded-xs bg-[#EFECE3] px-2 py-0.5">
                          +{stage.elevation_gain_m} / -{stage.elevation_loss_m} m
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-xs bg-[#EFECE3] px-2 py-0.5">
                          <Clock className="h-3 w-3 text-[#5A5E58]" />
                          {stage.estimated_hours} hrs
                        </span>
                      </div>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#5A5E58]">
                      {stage.description_en}
                    </p>
                  </div>
                );
              })}
            </div>
            </div>
          )}

          {/* Access & Safety Notices */}
          {advisoryAlerts.length > 0 && (
            <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
              <div className="mb-4 border-b border-[#DDD8CD] pb-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                  Permits &amp; Conditions
                </p>
                <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                  Access &amp; safety notices ({advisoryAlerts.length})
                </h2>
              </div>

              <div className="space-y-3">
                {advisoryAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-sm border border-[#DDD8CD] bg-[#F5F2EB] p-4 text-[#181A18]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold">{alert.title_en}</h3>
                        <span className="font-cjk text-xs opacity-80">
                          {alert.title_zh}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-80">
                        {alert.category.replaceAll("_", " ")} · {alert.severity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                      {alert.body_en}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Waypoints */}
          {pois.length > 0 && (
            <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5 sm:p-6">
              <div className="mb-4 border-b border-[#DDD8CD] pb-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5E58]">
                  Topographic Landmarks
                </p>
                <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                  Key waypoints ({pois.length})
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {pois.map((poi) => {
                  const active = selectedPoiId === poi.id;
                  return (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() =>
                        setSelectedPoiId((cur) =>
                          cur === poi.id ? null : poi.id,
                        )
                      }
                      className={`rounded-sm border p-3.5 text-left transition ${
                        active
                          ? "border-[#1E3A2F] bg-[#E4EFE8]/50"
                          : "border-[#DDD8CD] bg-[#F5F2EB]/60 hover:border-[#181A18]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5A5E58]">
                        <span>{formatPoiCategory(poi.category)}</span>
                        {poi.elevation_m !== null && (
                          <span className="tabular-nums">
                            {poi.elevation_m} m
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#181A18]">
                        {poi.name_en}
                      </p>
                      <p className="font-cjk text-xs text-[#5A5E58]">
                        {poi.name_zh}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5A5E58]">
                        {poi.notes_en}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right 4 Columns (First on Mobile): Sticky Local Booking Support */}
        <aside className="order-first space-y-6 lg:order-none lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {/* Local Booking Support Card */}
            <div className="rounded-sm border border-[#181A18] bg-[#FDFCF9] p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84A27]">
                Local Booking Support
              </p>
              <h2 className="font-editorial mt-1 text-2xl text-[#181A18]">
                We help you book stays &amp; shuttles
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5E58]">
                Mountain guesthouses along this corridor often confirm rooms
                only in Mandarin. Submit your dates and our local team arranges
                your pay-at-property room hold or licensed partner booking.
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => openBookingFor(lodging[0]?.id ?? null)}
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E3A2F] px-4 py-2.5 font-mono text-xs font-medium text-[#F5F2EB] transition hover:bg-[#142820]"
                >
                  <span>Request Local Booking</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {!statusMeta.isRestricted && (
              <div className="rounded-sm border border-[#DDD8CD] bg-[#FDFCF9] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5E58]">
                  Planning Guides
                </p>
                <div className="mt-3 divide-y divide-[#DDD8CD] text-xs">
                  <Link
                    href={`/trails/${trail.slug}/gpx-garmin-wgs84`}
                    className="flex items-center justify-between py-2.5 font-medium text-[#181A18] hover:text-[#1E3A2F] hover:underline"
                  >
                    <span>GPS &amp; Offline Map Setup</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#5A5E58]" />
                  </Link>
                  <Link
                    href={`/trails/${trail.slug}/access-foreign-passport`}
                    className="flex items-center justify-between py-2.5 font-medium text-[#181A18] hover:text-[#1E3A2F] hover:underline"
                  >
                    <span>Foreign Passport &amp; Access Brief</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#5A5E58]" />
                  </Link>
                  <Link
                    href="/destinations/yunnan"
                    className="flex items-center justify-between pt-2.5 font-medium text-[#181A18] hover:text-[#1E3A2F] hover:underline"
                  >
                    <span>Yunnan Hiking Hub</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#5A5E58]" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </aside>
      </section>

      {/* English-only Field Photo Lightbox */}
      {lightboxOpen && activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Field photo gallery"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#121412]/95 p-4 text-[#F5F2EB] sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-[#C8C4BA]">
              <Camera className="h-4 w-4 text-[#D8825C]" />
              <span>{activePhoto.location_label}</span>
              <span className="opacity-60">
                {activePhotoIdx + 1} / {photos.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo lightbox"
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-1.5 font-mono text-xs text-white transition hover:bg-white/10"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.src}
              alt={activePhoto.alt_en}
              className="max-h-[70vh] w-auto max-w-full rounded-sm object-contain shadow-2xl"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goToPhoto(activePhotoIdx - 1)}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-sm bg-black/50 p-2.5 text-white transition hover:bg-black/80"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goToPhoto(activePhotoIdx + 1)}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-black/50 p-2.5 text-white transition hover:bg-black/80"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <p className="mx-auto max-w-3xl text-center text-sm font-medium text-[#F5F2EB]">
            {activePhoto.caption_en}
          </p>
        </div>
      )}

      <LocalBookingPaywallModal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        trailSlug={trail.slug}
        trailNameEn={trail.name_en}
        selectedLodging={
          lodging.find((l) => l.id === selectedLodgingId) ?? null
        }
      />

      <Toast message={toastMessage} />
    </article>
  );
}
