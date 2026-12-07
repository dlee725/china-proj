"use client";

import { useMemo, useRef, useState } from "react";
import {
  BedDouble,
  Compass,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import type { Poi, PublicLodging, Stage, Trail } from "@/lib/schemas";
import {
  formatWgs84Coords,
  haversineKm,
  type ElevationProfilePoint,
} from "@/lib/geo/trail-utils";

interface TrailRouteMapProps {
  trail: Trail;
  stages: Stage[];
  pois: Poi[];
  lodging: PublicLodging[];
  hoveredPoint: ElevationProfilePoint | null;
  selectedStageNumber: number | null;
  selectedPoiId: string | null;
  onSelectPoi?: (poiId: string | null) => void;
}

type SelectedMarker =
  | { kind: "poi"; poi: Poi }
  | { kind: "lodging"; lodge: PublicLodging };

const SVG_W = 560;
const SVG_H = 400;

function poiCategoryColor(category: Poi["category"]): string {
  switch (category) {
    case "trailhead":
      return "#2C5601";
    case "viewpoint":
      return "#1D6FA5";
    case "emergency_exit":
      return "#B82929";
    case "water_source":
      return "#0E7490";
    default:
      return "#9A5B13";
  }
}

export function TrailRouteMap({
  trail,
  stages,
  pois,
  lodging,
  hoveredPoint,
  selectedStageNumber,
  selectedPoiId,
  onSelectPoi,
}: TrailRouteMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showWaypoints, setShowWaypoints] = useState(true);
  const [showLodging, setShowLodging] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<SelectedMarker | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);

  const dragOriginRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.stage_number - b.stage_number),
    [stages],
  );

  // Sync externally selected POI into map focus card
  const activeSelection = useMemo<SelectedMarker | null>(() => {
    if (selectedMarker) return selectedMarker;
    if (selectedPoiId) {
      const found = pois.find((p) => p.id === selectedPoiId);
      if (found) return { kind: "poi", poi: found };
    }
    return null;
  }, [pois, selectedMarker, selectedPoiId]);

  const projection = useMemo(() => {
    const allCoords: [number, number][] = [
      ...trail.overview_geom.coordinates.map(
        ([lng, lat]) => [lng, lat] as [number, number],
      ),
      ...sortedStages.flatMap((s) =>
        s.track_geom.coordinates.map(
          ([lng, lat]) => [lng, lat] as [number, number],
        ),
      ),
      ...pois.map((p) => p.location.coordinates),
      ...lodging.map((l) => l.location.coordinates),
    ];

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const [lng, lat] of allCoords) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }

    if (!Number.isFinite(minLng)) {
      minLng = 100.0;
      maxLng = 100.2;
      minLat = 27.1;
      maxLat = 27.3;
    }

    const midLng = (minLng + maxLng) / 2;
    const midLat = (minLat + maxLat) / 2;
    const cosLat = Math.cos((midLat * Math.PI) / 180);

    const spanLng = Math.max(0.012, (maxLng - minLng) * cosLat);
    const spanLat = Math.max(0.012, maxLat - minLat);

    const padX = 72;
    const padY = 66;
    const scale = Math.min(
      (SVG_W - padX * 2) / spanLng,
      (SVG_H - padY * 2) / spanLat,
    );

    const project = (lng: number, lat: number): [number, number] => {
      const x = SVG_W / 2 + (lng - midLng) * cosLat * scale;
      const y = SVG_H / 2 - (lat - midLat) * scale;
      return [x, y];
    };

    const unprojectX = (dxPixels: number) => dxPixels / (cosLat * scale);
    const scaleBarKmRaw = haversineKm(
      [midLng, midLat],
      [midLng + unprojectX(100 / zoom), midLat],
    );
    const scaleBarLabel =
      scaleBarKmRaw >= 1
        ? `${scaleBarKmRaw.toFixed(1)} km`
        : `${Math.round(scaleBarKmRaw * 1000)} m`;

    return {
      project,
      minLng,
      maxLng,
      minLat,
      maxLat,
      scaleBarLabel,
    };
  }, [lodging, pois, sortedStages, trail.overview_geom.coordinates, zoom]);

  const startCoord = sortedStages[0]?.track_geom.coordinates[0] ??
    trail.overview_geom.coordinates[0];
  const lastStage = sortedStages[sortedStages.length - 1];
  const endCoord =
    lastStage?.track_geom.coordinates[
      lastStage.track_geom.coordinates.length - 1
    ] ??
    trail.overview_geom.coordinates[
      trail.overview_geom.coordinates.length - 1
    ];

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest("[data-route-marker='true']")) return;
    setIsDragging(true);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    setPan({
      x: Math.max(-220, Math.min(220, dragOriginRef.current.panX + dx)),
      y: Math.max(-160, Math.min(160, dragOriginRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const transformString = `translate(${SVG_W / 2 + pan.x}, ${SVG_H / 2 + pan.y}) scale(${zoom}) translate(${-SVG_W / 2}, ${-SVG_H / 2})`;

  const renderMapSurface = (isModal: boolean) => (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-[#E2E4DD] bg-[#F2F6EE] select-none ${
        isModal ? "h-[78vh] w-full" : "h-[280px] w-full shadow-2xs sm:h-[340px]"
      }`}
    >
      {/* Top-Left CRS & Expand Controls */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D1D5CB] bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#1C201C] shadow-xs backdrop-blur-sm">
          <Compass className="h-3 w-3 text-[#2C5601]" />
          EPSG:4326
        </span>
        <button
          type="button"
          onClick={() => setShowWaypoints((prev) => !prev)}
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
            showWaypoints
              ? "border-[#2C5601] bg-[#2C5601] text-white"
              : "border-[#D1D5CB] bg-white/95 text-[#555D56]"
          }`}
        >
          Waypoints ({pois.length})
        </button>
        <button
          type="button"
          onClick={() => setShowLodging((prev) => !prev)}
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
            showLodging
              ? "border-[#2C5601] bg-[#2C5601] text-white"
              : "border-[#D1D5CB] bg-white/95 text-[#555D56]"
          }`}
        >
          Stays ({lodging.length})
        </button>
      </div>

      {/* Top-Right Zoom / Fit / Expand Controls */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#D1D5CB] bg-white/95 shadow-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(2))))}
            aria-label="Zoom in trail route map"
            className="flex h-7 w-7 items-center justify-center border-b border-[#E2E4DD] text-[#1C201C] hover:bg-[#F6F6F3]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.5).toFixed(2))))}
            aria-label="Zoom out trail route map"
            className="flex h-7 w-7 items-center justify-center text-[#1C201C] hover:bg-[#F6F6F3]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={resetView}
          aria-label="Fit route to map"
          className="flex h-7 w-7 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-sm hover:bg-[#F6F6F3]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label={isModal ? "Close expanded map" : "Expand trail route map"}
          className="flex h-7 w-7 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-sm hover:bg-[#F6F6F3]"
        >
          {isModal ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* SVG Map */}
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        role="img"
        aria-label={`WGS-84 topographic route map for ${trail.name_en}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`h-full w-full flex-1 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <rect width={SVG_W} height={SVG_H} fill="#F2F6EE" />

        <g transform={transformString}>
          {/* Subtle Topographic Contours */}
          {[70, 120, 175, 230, 290].map((r, i) => (
            <ellipse
              key={r}
              cx={SVG_W * (0.48 + (i % 2 === 0 ? -0.04 : 0.05))}
              cy={SVG_H * 0.5}
              rx={r}
              ry={r * 0.62}
              fill="none"
              stroke="#2C5601"
              strokeOpacity={0.075}
              strokeWidth={1 / zoom}
              strokeDasharray={i % 2 === 0 ? undefined : "5 4"}
            />
          ))}

          {/* Overview Reference Line */}
          <polyline
            points={trail.overview_geom.coordinates
              .map(([lng, lat]) => projection.project(lng, lat).join(","))
              .join(" ")}
            fill="none"
            stroke="#CBD6C2"
            strokeWidth={4 / zoom}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Audited Stage Tracks */}
          {sortedStages.map((stage) => {
            const pts = stage.track_geom.coordinates
              .map(([lng, lat]) => projection.project(lng, lat).join(","))
              .join(" ");
            const isDimmed =
              selectedStageNumber !== null &&
              selectedStageNumber !== stage.stage_number;

            return (
              <g
                key={stage.id}
                opacity={isDimmed ? 0.3 : 1}
              >
                <polyline
                  points={pts}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={6.5 / zoom}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={pts}
                  fill="none"
                  stroke="#2C5601"
                  strokeWidth={3.8 / zoom}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Start & End Pins */}
          {startCoord && (
            <g
              transform={`translate(${projection.project(startCoord[0], startCoord[1]).join(",")}) scale(${1 / zoom})`}
            >
              <circle r={9} fill="#2C5601" stroke="#FFFFFF" strokeWidth={2.2} />
              <text
                y={3.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={10}
                fontWeight={800}
              >
                S
              </text>
            </g>
          )}

          {endCoord && (
            <g
              transform={`translate(${projection.project(endCoord[0], endCoord[1]).join(",")}) scale(${1 / zoom})`}
            >
              <circle r={9} fill="#1C201C" stroke="#FFFFFF" strokeWidth={2.2} />
              <text
                y={3.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={10}
                fontWeight={800}
              >
                E
              </text>
            </g>
          )}

          {/* Waypoints (POIs) */}
          {showWaypoints &&
            pois.map((poi) => {
              const [x, y] = projection.project(
                poi.location.coordinates[0],
                poi.location.coordinates[1],
              );
              const isSelected =
                activeSelection?.kind === "poi" &&
                activeSelection.poi.id === poi.id;

              return (
                <g
                  key={poi.id}
                  data-route-marker="true"
                  transform={`translate(${x}, ${y}) scale(${1 / zoom})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMarker({ kind: "poi", poi });
                    onSelectPoi?.(poi.id);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      r={13}
                      fill={poiCategoryColor(poi.category)}
                      fillOpacity={0.22}
                    />
                  )}
                  <circle
                    r={isSelected ? 7.5 : 5.5}
                    fill={poiCategoryColor(poi.category)}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                </g>
              );
            })}

          {/* Foreigner-Verified Lodging Markers */}
          {showLodging &&
            lodging.map((lodge) => {
              const [x, y] = projection.project(
                lodge.location.coordinates[0],
                lodge.location.coordinates[1],
              );
              const isSelected =
                activeSelection?.kind === "lodging" &&
                activeSelection.lodge.id === lodge.id;

              return (
                <g
                  key={lodge.id}
                  data-route-marker="true"
                  transform={`translate(${x}, ${y - 12 / zoom}) scale(${1 / zoom})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMarker({ kind: "lodging", lodge });
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={-9}
                    y={-9}
                    width={18}
                    height={18}
                    rx={6}
                    fill={isSelected ? "#1C201C" : "#1D6FA5"}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={9}
                    fontWeight={800}
                  >
                    H
                  </text>
                </g>
              );
            })}

          {/* Synced Hover Cursor from ElevationProfileChart */}
          {hoveredPoint && (
            <g
              transform={`translate(${projection.project(hoveredPoint.lng, hoveredPoint.lat).join(",")}) scale(${1 / zoom})`}
              className="pointer-events-none"
            >
              <circle r={13} fill="#5A8F1D" fillOpacity={0.28} />
              <circle
                r={6.5}
                fill="#5A8F1D"
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
            </g>
          )}
        </g>

        {/* Bottom-Left Scale Bar */}
        <g transform={`translate(14, ${SVG_H - 22})`}>
          <rect
            x={-4}
            y={-12}
            width={114}
            height={22}
            rx={6}
            fill="#FFFFFF"
            fillOpacity={0.85}
          />
          <line
            x1={4}
            y1={3}
            x2={104}
            y2={3}
            stroke="#1C201C"
            strokeWidth={2}
          />
          <line x1={4} y1={-1} x2={4} y2={4} stroke="#1C201C" strokeWidth={2} />
          <line
            x1={104}
            y1={-1}
            x2={104}
            y2={4}
            stroke="#1C201C"
            strokeWidth={2}
          />
          <text
            x={54}
            y={-2}
            textAnchor="middle"
            fill="#1C201C"
            fontSize={9.5}
            fontFamily="monospace"
            fontWeight={700}
          >
            {projection.scaleBarLabel}
          </text>
        </g>

        {/* Bottom-Right Lat/Lng Bounds Readout */}
        <text
          x={SVG_W - 12}
          y={SVG_H - 12}
          textAnchor="end"
          fill="#555D56"
          fontSize={9.5}
          fontFamily="monospace"
        >
          {projection.minLat.toFixed(2)}°N–{projection.maxLat.toFixed(2)}°N ·{" "}
          {projection.minLng.toFixed(2)}°E–{projection.maxLng.toFixed(2)}°E
        </text>
      </svg>

      {/* Clicked Marker Floating Details */}
      {activeSelection && (
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-xl border border-[#E2E4DD] bg-white/95 p-3 shadow-lg backdrop-blur-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {activeSelection.kind === "poi" ? (
                <>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#2C5601]">
                    {activeSelection.poi.category.replace("_", " ")}
                    {activeSelection.poi.elevation_m !== null &&
                      ` · ${activeSelection.poi.elevation_m}m`}
                  </p>
                  <p className="truncate text-xs font-bold text-[#1C201C]">
                    {activeSelection.poi.name_en}
                  </p>
                  <p className="font-cjk truncate text-[11px] text-[#555D56]">
                    {activeSelection.poi.name_zh} ·{" "}
                    <span className="font-mono text-[10px]">
                      {formatWgs84Coords(
                        activeSelection.poi.location.coordinates[0],
                        activeSelection.poi.location.coordinates[1],
                      )}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#555D56]">
                    {activeSelection.poi.notes_en}
                  </p>
                </>
              ) : (
                <>
                  <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1D6FA5]">
                    <BedDouble className="h-3 w-3" />
                    Passport-Ready Lodging
                  </p>
                  <p className="truncate text-xs font-bold text-[#1C201C]">
                    {activeSelection.lodge.name_en}
                  </p>
                  <p className="font-cjk truncate text-[11px] text-[#555D56]">
                    {activeSelection.lodge.name_zh} ·{" "}
                    <span className="font-mono text-[10px]">
                      {formatWgs84Coords(
                        activeSelection.lodge.location.coordinates[0],
                        activeSelection.lodge.location.coordinates[1],
                      )}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#555D56]">
                    {activeSelection.lodge.notes_en}
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedMarker(null);
                onSelectPoi?.(null);
              }}
              aria-label="Close marker details"
              className="rounded-full p-1 text-[#737B74] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {renderMapSurface(false)}

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded trail route map for ${trail.name_en}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-5xl rounded-3xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h3 className="text-base font-bold text-[#1C201C]">
                  {trail.name_en} — Interactive WGS-84 Route Map
                </h3>
                <p className="font-cjk text-xs text-[#555D56]">
                  {trail.name_zh} · Strict EPSG:4326 Track &amp; Waypoints
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded map modal"
                className="rounded-full border border-[#E2E4DD] p-2 text-[#1C201C] hover:bg-[#F6F6F3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderMapSurface(true)}
          </div>
        </div>
      )}
    </>
  );
}
