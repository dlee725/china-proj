"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Mountain,
  Route,
  Share2,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";
import type { BilingualCard, Poi, PublicTrailDetail } from "@/lib/schemas";
import { getTrailPhotos } from "@/lib/trail-photos";
import {
  buildGpxXml,
  formatWgs84Coords,
  getDifficultyMeta,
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
  bilingualCards?: BilingualCard[];
}

function formatPoiCategory(cat: Poi["category"]): string {
  return cat.replaceAll("_", " ");
}

export function TrailExplorerClient({
  detail,
  bilingualCards = [],
}: TrailExplorerClientProps) {
  const { trail, stages, lodging, pois, permits_and_alerts } = detail;
  const photos = getTrailPhotos(trail.slug);
  const difficulty = getDifficultyMeta(trail.difficulty);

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
  const [fullscreenCard, setFullscreenCard] = useState<BilingualCard | null>(
    null,
  );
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
      showToast(`Downloaded ${trail.slug}-wgs84.gpx (EPSG:4326)`);
    } catch {
      showToast("GPX export unavailable for unpublished or closed routes");
    }
  };

  const handleCopyCardZh = async (card: BilingualCard) => {
    try {
      await navigator.clipboard.writeText(card.phrase_zh);
      showToast("Copied Simplified Chinese card phrase");
    } catch {
      showToast("Select text to copy phrase");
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
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#1C201C]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2C5601]" />
                {trail.route_status === "open"
                  ? "Verified Open"
                  : "Seasonal Open"}{" "}
                · WGS-84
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E4DD] pb-4">
        <nav
          aria-label="Trail sections"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto"
        >
          {[
            { href: "#overview", label: "Overview" },
            { href: "#stages", label: `Stages (${sortedStages.length})` },
            { href: "#waypoints", label: `Waypoints (${pois.length})` },
            { href: "#lodging", label: `Lodging (${lodging.length})` },
            ...(bilingualCards.length > 0
              ? [
                  {
                    href: "#cards",
                    label: `Show-to-Local Cards (${bilingualCards.length})`,
                  },
                ]
              : []),
          ].map((tab) => (
            <a
              key={tab.href}
              href={tab.href}
              className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#555D56] transition hover:bg-[#F6F6F3] hover:text-[#1C201C] sm:text-sm"
            >
              {tab.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadGpx}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3]"
          >
            <Download className="h-3.5 w-3.5 text-[#2C5601]" />
            <span>Download GPX</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] transition hover:border-[#2C5601] hover:bg-[#F6F6F3]"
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
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2C5601] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#214201] sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Request Concierge Booking</span>
          </button>
        </div>
      </div>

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

          {/* Verified Foreigner Lodging */}
          <section id="lodging" className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
                  Verified Foreigner-Ready Lodging
                </h2>
                <p className="text-xs text-[#555D56]">
                  Explicitly verified for international passport registration
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F2DF] px-3 py-1 text-xs font-bold text-[#2C5601]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Concierge Hold &amp; Licensed Partner
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {lodging.map((lodge) => (
                <article
                  key={lodge.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E4DD] bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#1C201C]">
                          {lodge.name_en}
                        </h3>
                        <p className="font-cjk text-xs font-medium text-[#555D56]">
                          {lodge.name_zh}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E9F2DF] px-2.5 py-0.5 text-[11px] font-bold text-[#2C5601]">
                        <BedDouble className="h-3.5 w-3.5" />
                        {lodge.accepts_foreigners
                          ? "Passport Verified"
                          : "Verify Required"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#737B74]">
                      {lodge.address_en} ·{" "}
                      <span className="capitalize">{lodge.price_tier}</span>{" "}
                      tier
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#555D56]">
                      {lodge.notes_en}
                    </p>
                    <p className="mt-2 rounded-xl bg-[#F6F6F3] px-3 py-2 text-[11px] text-[#555D56]">
                      {lodge.public_booking_note}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-[#737B74]">
                      Passport policy verified{" "}
                      {lodge.accepts_foreigners_verified_at.slice(0, 10)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openConciergeFor(lodge.id)}
                    className="mt-4 w-full rounded-full bg-[#2C5601] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#214201]"
                  >
                    Request Concierge Hold at {lodge.name_en}
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* Offline Show-to-Local Bilingual Cards */}
          {bilingualCards.length > 0 && (
            <section id="cards" className="scroll-mt-24 space-y-4">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#1C201C]">
                  Offline Show-to-Local Bilingual Cards
                </h2>
                <p className="text-xs text-[#555D56]">
                  Tap &ldquo;Show Fullscreen&rdquo; at bus stops, ticket gates,
                  or village inns for high-contrast local communication.
                </p>
              </div>

              <div className="grid gap-4">
                {bilingualCards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-2xl border border-[#E2E4DD] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#555D56]">
                        <MessageSquare className="h-3 w-3 text-[#2C5601]" />
                        {card.context_category.replaceAll("_", " ")}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyCardZh(card)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D1D5CB] bg-white px-3 py-1 text-[11px] font-semibold text-[#1C201C] transition hover:bg-[#F6F6F3]"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy Chinese</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFullscreenCard(card)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#2C5601] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#214201]"
                        >
                          <Maximize2 className="h-3 w-3" />
                          <span>Show Fullscreen</span>
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-[#1C201C]">
                      {card.title_en}{" "}
                      <span className="font-cjk font-medium text-[#555D56]">
                        · {card.title_zh}
                      </span>
                    </h3>

                    <div className="mt-3 rounded-xl bg-[#F6F6F3] p-4">
                      <p className="font-cjk text-lg font-bold leading-snug text-[#1C201C]">
                        {card.phrase_zh}
                      </p>
                      {card.pinyin && (
                        <p className="mt-1.5 text-xs italic text-[#555D56]">
                          {card.pinyin}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#555D56]">
                        {card.phrase_en}
                      </p>
                    </div>

                    {card.usage_note_en && (
                      <p className="mt-2 text-[11px] text-[#737B74]">
                        Tip: {card.usage_note_en}
                      </p>
                    )}
                  </article>
                ))}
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
            lodging={lodging}
            hoveredPoint={hoveredElevPoint}
            selectedStageNumber={selectedStageNumber}
            selectedPoiId={selectedPoiId}
            onSelectPoi={setSelectedPoiId}
          />

          {/* Concierge Booking Card */}
          <div className="rounded-2xl border border-[#E2E4DD] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2C5601]">
              <ShieldCheck className="h-4 w-4" />
              <span>Private Concierge Desk</span>
            </div>
            <h3 className="mt-1.5 text-base font-extrabold text-[#1C201C]">
              Reserve Passport-Verified Stays
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#555D56]">
              Our bilingual operators confirm foreigner police registration in
              Mandarin via{" "}
              <strong className="text-[#1C201C]">pay-at-property holds</strong>{" "}
              or{" "}
              <strong className="text-[#1C201C]">
                licensed inbound partners
              </strong>
              .
            </p>
            <button
              type="button"
              onClick={() => openConciergeFor(lodging[0]?.id ?? null)}
              className="mt-4 w-full rounded-full bg-[#2C5601] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#214201]"
            >
              Request Concierge Booking
            </button>
          </div>

          {/* Trail Quick Specs & GPX Card */}
          <div className="rounded-2xl border border-[#E2E4DD] bg-[#F6F6F3] p-5 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-[#1C201C]">
              GPS &amp; Audit Specs
            </h3>
            <dl className="mt-3 space-y-2 text-[#555D56]">
              <div className="flex justify-between gap-2">
                <dt>Coordinate System</dt>
                <dd className="font-mono font-bold text-[#1C201C]">
                  WGS-84 ({trail.crs})
                </dd>
              </div>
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

      {/* Show-to-Local Fullscreen Bilingual Card Modal */}
      {fullscreenCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Show-to-local card: ${fullscreenCard.title_en}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#E9F2DF] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#2C5601]">
                {fullscreenCard.context_category.replaceAll("_", " ")}
              </span>
              <button
                type="button"
                onClick={() => setFullscreenCard(null)}
                aria-label="Close show-to-local modal"
                className="rounded-full border border-[#E2E4DD] p-2 text-[#1C201C] hover:bg-[#F6F6F3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#737B74]">
              Please show screen to local staff · 请向工作人员出示
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#1C201C]">
              {fullscreenCard.title_en} ·{" "}
              <span className="font-cjk font-semibold text-[#555D56]">
                {fullscreenCard.title_zh}
              </span>
            </h3>

            <div className="mt-5 rounded-2xl border-2 border-[#2C5601]/30 bg-[#F6F6F3] p-6">
              <p className="font-cjk text-2xl font-extrabold leading-relaxed text-[#1C201C] sm:text-3xl">
                {fullscreenCard.phrase_zh}
              </p>
              {fullscreenCard.pinyin && (
                <p className="mt-3 text-sm italic text-[#555D56]">
                  {fullscreenCard.pinyin}
                </p>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#555D56]">
              <strong className="text-[#1C201C]">Meaning:</strong>{" "}
              {fullscreenCard.phrase_en}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => handleCopyCardZh(fullscreenCard)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white px-4 py-2 text-xs font-bold text-[#1C201C] hover:bg-[#F6F6F3]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Chinese</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenCard(null)}
                className="rounded-full bg-[#2C5601] px-5 py-2 text-xs font-bold text-white hover:bg-[#214201]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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
