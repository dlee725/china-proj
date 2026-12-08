"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Heart,
  MapPin,
  Mountain,
  Route,
  Share2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { Poi, PublicTrailDetail } from "@/lib/schemas";
import type { TrailSeriesContext } from "@/lib/catalog";
import { getTrailPhotos } from "@/lib/trail-photos";
import {
  buildGpxXml,
  formatWgs84Coords,
  getDifficultyMeta,
  getRouteStatusMeta,
  type ElevationProfilePoint,
} from "@/lib/geo/trail-utils";
import { useSavedTrails } from "@/hooks/useSavedTrails";
import { TrailPhotoGallery } from "./TrailPhotoGallery";
import { ConciergeBookingDrawer } from "./ConciergeBookingDrawer";
import { ElevationProfileChart } from "./ElevationProfileChart";
import { TrailRouteMap } from "@/components/map/TrailRouteMap";
import { Toast } from "@/components/ui/Toast";

interface TrailExplorerClientProps {
  detail: PublicTrailDetail;
  seriesContext?: TrailSeriesContext | null;
}

function formatPoiCategory(cat: Poi["category"]): string {
  return cat.replaceAll("_", " ");
}

export function TrailExplorerClient({
  detail,
  seriesContext = null,
}: TrailExplorerClientProps) {
  const { trail, stages, lodging, pois, permits_and_alerts } = detail;
  const photos = getTrailPhotos(trail.slug);
  const difficulty = getDifficultyMeta(trail.difficulty);
  const statusMeta = getRouteStatusMeta(trail.route_status);

  const { isSaved, toggleSaved } = useSavedTrails();
  const saved = isSaved(trail.slug);

  const [drawerOpen, setDrawerOpen] = useState(false);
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

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.stage_number - b.stage_number),
    [stages],
  );

  const blockingAlerts = useMemo(
    () => permits_and_alerts.filter((a) => a.is_blocking),
    [permits_and_alerts],
  );

  const daysLabel =
    trail.min_days === trail.max_days
      ? `${trail.min_days} day${trail.min_days === 1 ? "" : "s"}`
      : `${trail.min_days}–${trail.max_days} days`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const openConciergeFor = (lodgingId: string | null) => {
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
      showToast("Trail guide link copied to clipboard");
    } catch {
      showToast("Ready to share this trail link");
    }
  };

  const handleDownloadGpx = () => {
    try {
      const gpxXml = buildGpxXml(trail, sortedStages, pois);
      const blob = new Blob([gpxXml], { type: "application/gpx+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${trail.slug}-wgs84.gpx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${trail.slug}.gpx`);
    } catch {
      showToast("GPX export unavailable for unpublished or closed routes");
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 pb-24 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#555D56]"
      >
        <Link href="/trails" className="hover:text-[#2C5601] hover:underline">
          China
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#737B74]" />
        <Link
          href={`/trails?region=${encodeURIComponent(trail.province_en)}`}
          className="font-cjk hover:text-[#2C5601] hover:underline"
        >
          {trail.province_en} ({trail.province_zh})
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#737B74]" />
        <span className="truncate text-[#555D56]">{trail.region_en}</span>
        <ChevronRight className="h-3.5 w-3.5 text-[#737B74]" />
        <span className="truncate font-semibold text-[#1C201C]">
          {trail.name_en}
        </span>
      </nav>

      {/* AllTrails Hero Photo Mosaic with Overlaid Title & Actions */}
      <TrailPhotoGallery
        photos={photos}
        onSelectStage={(stageNum) => setSelectedStageNumber(stageNum)}
        topRightActions={
          <>
            <button
              type="button"
              onClick={handleSave}
              aria-label={saved ? "Unsave trail" : "Save trail"}
              aria-pressed={saved}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1C201C] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white"
            >
              <Heart
                className={`h-4.5 w-4.5 ${
                  saved ? "fill-[#B82929] text-[#B82929]" : "text-[#1C201C]"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share trail link"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1C201C] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white"
            >
              <Share2 className="h-4.5 w-4.5" />
            </button>
          </>
        }
        overlayContent={
          <div className="space-y-2 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${difficulty.solidClasses}`}
              >
                {difficulty.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
              {trail.name_en}
            </h1>

            <p className="font-cjk flex flex-wrap items-center gap-2 text-sm font-medium text-white/90">
              <span>{trail.name_zh}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-xs">
                <MapPin className="h-3.5 w-3.5 text-[#A9E36F]" />
                {trail.region_en}, {trail.province_en} ({trail.province_zh})
              </span>
            </p>
          </div>
        }
      />

      {/* Sticky Section Anchor Bar + Pill Actions */}
      <div className="flex flex-col gap-3 border-b border-[#E2E4DD] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="Trail sections"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {[
            { href: "#overview", label: "Overview" },
            { href: "#stages", label: `Stages (${sortedStages.length})` },
            { href: "#waypoints", label: `Waypoints (${pois.length})` },
          ].map((tab) => (
            <a
              key={tab.href}
              href={tab.href}
              className="shrink-0 rounded-full px-3.5 py-2 text-xs font-bold text-[#555D56] transition hover:bg-[#F6F6F3] hover:text-[#1C201C] sm:py-1.5 sm:text-sm"
            >
              {tab.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadGpx}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2.5 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3] sm:flex-none sm:py-2"
          >
            <Download className="h-3.5 w-3.5 text-[#2C5601]" />
            <span>Download GPX</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2.5 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3] sm:py-2"
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                saved ? "fill-[#B82929] text-[#B82929]" : "text-[#1C201C]"
              }`}
            />
            <span>{saved ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={() => openConciergeFor(lodging[0]?.id ?? null)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2C5601] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#214201] sm:w-auto sm:py-2 sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Request Booking Help</span>
          </button>
        </div>
      </div>

      {/* Connected Trail Series Switcher (e.g. Yubeng Valley Series) */}
      {seriesContext && seriesContext.trails.length > 1 && (
        <section
          aria-label={seriesContext.name_en}
          className="rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#2C5601]">
                {seriesContext.name_en}{" "}
                <span className="font-cjk font-semibold text-[#555D56]">
                  · {seriesContext.name_zh}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#555D56]">
                {seriesContext.subtitle_en}
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#1C201C] ring-1 ring-[#E2E4DD]">
              Part {seriesContext.currentOrder} of {seriesContext.trails.length}
            </span>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {seriesContext.trails.map((sibling) => {
              const isCurrent = sibling.slug === trail.slug;
              return (
                <Link
                  key={sibling.slug}
                  href={`/trails/${sibling.slug}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`flex flex-col justify-between rounded-xl border p-3 transition ${
                    isCurrent
                      ? "border-[#2C5601] bg-[#E9F2DF]/60 shadow-2xs"
                      : "border-[#E2E4DD] bg-white hover:border-[#2C5601]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        isCurrent ? "text-[#2C5601]" : "text-[#737B74]"
                      }`}
                    >
                      {sibling.partLabel}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#555D56]">
                      {sibling.distance_km} km
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#1C201C]">
                    {sibling.name_en}
                  </p>
                  <p className="font-cjk text-[11px] text-[#555D56]">
                    {sibling.name_zh} · {sibling.routeType}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Prominent Blocking Safety Alert Banner (Mandatory Invariant #4) */}
      {blockingAlerts.length > 0 && (
        <section
          aria-label="Blocking closure alerts"
          className="space-y-3"
        >
          {blockingAlerts.map((alert) => (
            <div
              key={alert.id}
              role="alert"
              className="rounded-2xl border-2 border-[#B82929]/40 bg-[#FDECEC] p-4 text-[#6B1515] sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wide">
                <span className="inline-flex items-center gap-1.5 text-[#B82929]">
                  <AlertTriangle className="h-4 w-4" />
                  Blocking Closure Notice · 禁止通行提醒
                </span>
                <span className="font-mono text-[11px] font-semibold">
                  Verified {alert.last_verified_at.slice(0, 10)}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-extrabold text-[#4D0F0F]">
                {alert.title_en}{" "}
                <span className="font-cjk font-semibold">
                  · {alert.title_zh}
                </span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5F1717] sm:text-sm">
                {alert.body_en}
              </p>
              <p className="font-cjk mt-1 text-xs leading-relaxed text-[#5F1717]">
                {alert.body_zh}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Two-Column AllTrails Main Body + Sticky Sidebar */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
        {/* Left Main Content Column */}
        <div className="min-w-0 space-y-9">
          {/* Clean 4-Column AllTrails Telemetry Strip */}
          <section
            aria-label="Trail metrics"
            className="grid grid-cols-2 gap-4 border-b border-[#E2E4DD] pb-6 sm:grid-cols-4"
          >
            <div>
              <p className="flex items-center gap-1 text-xs font-medium text-[#555D56]">
                <Route className="h-3.5 w-3.5 text-[#2C5601]" />
                Length
              </p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#1C201C] tabular-nums">
                {trail.distance_km} km
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1 text-xs font-medium text-[#555D56]">
                <TrendingUp className="h-3.5 w-3.5 text-[#2C5601]" />
                Elevation gain
              </p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#1C201C] tabular-nums">
                +{trail.elevation_gain_m.toLocaleString()} m
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1 text-xs font-medium text-[#555D56]">
                <Mountain className="h-3.5 w-3.5 text-[#2C5601]" />
                Max altitude
              </p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#1C201C] tabular-nums">
                {trail.max_elevation_m.toLocaleString()} m
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1 text-xs font-medium text-[#555D56]">
                <Clock className="h-3.5 w-3.5 text-[#2C5601]" />
                Est. duration
              </p>
              <p className="mt-1 font-mono text-xl font-extrabold text-[#1C201C] tabular-nums">
                {daysLabel}
              </p>
            </div>
          </section>

          {/* Overview & Bilingual Compliance Audit */}
          <section id="overview" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-[#1C201C] sm:text-[15px]">
              {trail.summary_en}
            </p>
            <p className="font-cjk text-sm leading-relaxed text-[#555D56]">
              {trail.summary_zh}
            </p>

            <div className="rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2C5601]">
                  <CheckCircle2 className="h-4 w-4" />
                  Legal Route Compliance Verified
                </span>
                {trail.compliance_verified_at && (
                  <span className="font-mono text-[11px] text-[#555D56]">
                    Audited {trail.compliance_verified_at.slice(0, 10)} ·{" "}
                    {trail.crs}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#1C201C]">
                {trail.compliance_notes_en}
              </p>
              <p className="font-cjk mt-1 text-xs leading-relaxed text-[#555D56]">
                {trail.compliance_notes_zh}
              </p>
            </div>
          </section>

          {/* Elevation Profile & Stage-by-Stage Guide */}
          <section id="stages" className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
                Elevation &amp; Stage-by-Stage Guide
              </h2>
              {selectedStageNumber !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedStageNumber(null)}
                  className="rounded-full bg-[#E9F2DF] px-3 py-1 text-xs font-bold text-[#2C5601] hover:bg-[#dce9cd]"
                >
                  Showing Stage {selectedStageNumber} · Show All
                </button>
              )}
            </div>

            <ElevationProfileChart
              stages={sortedStages}
              onHoverPoint={setHoveredElevPoint}
            />

            <div className="grid gap-4">
              {sortedStages.map((stage) => {
                const isSelected = selectedStageNumber === stage.stage_number;
                return (
                  <article
                    key={stage.id}
                    onClick={() =>
                      setSelectedStageNumber((prev) =>
                        prev === stage.stage_number
                          ? null
                          : stage.stage_number,
                      )
                    }
                    className={`cursor-pointer rounded-2xl border p-5 transition ${
                      isSelected
                        ? "border-[#2C5601] bg-[#F6F9F2] ring-1 ring-[#2C5601]"
                        : "border-[#E2E4DD] bg-white hover:border-[#2C5601]/50"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F2DF] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#2C5601]">
                        Stage {stage.stage_number} · {stage.estimated_hours}h
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#555D56] tabular-nums">
                        {stage.distance_km} km · +{stage.elevation_gain_m}m / -
                        {stage.elevation_loss_m}m
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold text-[#1C201C]">
                      {stage.name_en}
                    </h3>
                    <p className="font-cjk text-xs font-medium text-[#555D56]">
                      {stage.name_zh}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-[#555D56] sm:text-sm">
                      {stage.description_en}
                    </p>
                    <p className="font-cjk mt-1 text-xs leading-relaxed text-[#737B74]">
                      {stage.description_zh}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E2E4DD] pt-3 text-xs text-[#555D56]">
                      <span className="font-semibold text-[#1C201C]">
                        {stage.start_point_en}
                      </span>
                      <span className="font-cjk text-[#737B74]">
                        ({stage.start_point_zh})
                      </span>
                      <span aria-hidden="true">→</span>
                      <span className="font-semibold text-[#1C201C]">
                        {stage.end_point_en}
                      </span>
                      <span className="font-cjk text-[#737B74]">
                        ({stage.end_point_zh})
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Permits & Trail Conditions */}
          {permits_and_alerts.length > 0 && (
            <section
              aria-label="Permits and trail conditions"
              className="space-y-3"
            >
              <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
                Permits &amp; Trail Conditions
              </h2>
              <div className="space-y-3">
                {permits_and_alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-4 ${
                      alert.is_blocking
                        ? "border-[#B82929]/40 bg-[#FDECEC] text-[#5F1717]"
                        : alert.severity === "warning"
                          ? "border-amber-300 bg-amber-50 text-amber-950"
                          : "border-[#E2E4DD] bg-[#F6F6F3] text-[#1C201C]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide">
                      <span className="inline-flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {alert.is_blocking
                          ? "Blocking Closure"
                          : formatPoiCategory(alert.category as Poi["category"])}
                      </span>
                      <span className="font-mono font-normal opacity-75">
                        Verified {alert.last_verified_at.slice(0, 10)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold">
                      {alert.title_en}{" "}
                      <span className="font-cjk font-medium">
                        · {alert.title_zh}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">
                      {alert.body_en}
                    </p>
                    <p className="font-cjk mt-0.5 text-xs leading-relaxed opacity-85">
                      {alert.body_zh}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Key Waypoints & Logistics (POIs) */}
          {pois.length > 0 && (
            <section id="waypoints" className="scroll-mt-24 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
                  Key Waypoints &amp; Logistics
                </h2>
                <span className="text-xs text-[#555D56]">
                  Click any waypoint to highlight on map
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {pois.map((poi) => {
                  const isFocused = selectedPoiId === poi.id;
                  return (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() =>
                        setSelectedPoiId((prev) =>
                          prev === poi.id ? null : poi.id,
                        )
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        isFocused
                          ? "border-[#2C5601] bg-[#F6F9F2] ring-1 ring-[#2C5601]"
                          : "border-[#E2E4DD] bg-white hover:border-[#2C5601]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#EFEFE9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#555D56]">
                          {formatPoiCategory(poi.category)}
                        </span>
                        {poi.elevation_m !== null && (
                          <span className="font-mono text-xs font-bold text-[#2C5601] tabular-nums">
                            {poi.elevation_m}m
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 text-sm font-bold text-[#1C201C]">
                        {poi.name_en}
                      </h3>
                      <p className="font-cjk text-xs text-[#555D56]">
                        {poi.name_zh}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#555D56]">
                        {poi.notes_en}
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-[#737B74]">
                        {formatWgs84Coords(
                          poi.location.coordinates[0],
                          poi.location.coordinates[1],
                        )}{" "}
                        · {poi.crs}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky AllTrails Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          {/* Interactive WGS-84 Route Map */}
          <TrailRouteMap
            trail={trail}
            stages={sortedStages}
            pois={pois}
            hoveredPoint={hoveredElevPoint}
            selectedStageNumber={selectedStageNumber}
            selectedPoiId={selectedPoiId}
            onSelectPoi={setSelectedPoiId}
          />

          {/* Local Booking Support Card */}
          <div className="rounded-2xl border border-[#E2E4DD] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2C5601]">
              <ShieldCheck className="h-4 w-4" />
              <span>Local Booking Support</span>
            </div>
            <h3 className="mt-1.5 text-base font-extrabold text-[#1C201C]">
              We Help You Book Stays &amp; Shuttles
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#555D56]">
              We arrange mountain guesthouses, trailhead shuttles, and luggage
              transfers for your hike.
            </p>
            <button
              type="button"
              onClick={() => openConciergeFor(lodging[0]?.id ?? null)}
              className="mt-4 w-full rounded-full bg-[#2C5601] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#214201]"
            >
              Request Booking Help
            </button>
          </div>

          {/* Trail Quick Specs & GPX Card */}
          <div className="rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-5 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-[#1C201C]">
              Trail Audit &amp; GPX
            </h3>
            <dl className="mt-3 space-y-2 text-[#555D56]">
              <div className="flex justify-between gap-2">
                <dt>Legal Access</dt>
                <dd className="font-semibold capitalize text-[#2C5601]">
                  {trail.route_status.replaceAll("_", " ")}
                </dd>
              </div>
              {trail.compliance_verified_at && (
                <div className="flex justify-between gap-2">
                  <dt>Last Audited</dt>
                  <dd className="font-mono text-[#1C201C]">
                    {trail.compliance_verified_at.slice(0, 10)}
                  </dd>
                </div>
              )}
            </dl>
            <button
              type="button"
              onClick={handleDownloadGpx}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#EFEFE9]"
            >
              <Download className="h-3.5 w-3.5 text-[#2C5601]" />
              <span>Download Audited GPX</span>
            </button>
          </div>
        </aside>
      </div>

      <ConciergeBookingDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        trailId={trail.id}
        trailNameEn={trail.name_en}
        lodgingOptions={lodging}
        preselectedLodgingId={selectedLodgingId}
      />

      <Toast message={toastMessage} />
    </main>
  );
}
