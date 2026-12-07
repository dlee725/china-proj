"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import type { CatalogTrailItem } from "@/lib/catalog";
import { formatWgs84Coords, getDifficultyMeta } from "@/lib/geo/trail-utils";

interface ChinaExploreMapProps {
  items: CatalogTrailItem[];
  hoveredSlug: string | null;
  selectedSlug: string | null;
  onHoverSlug: (slug: string | null) => void;
  onSelectSlug: (slug: string | null) => void;
}

const SVG_W = 800;
const SVG_H = 540;

// Frame China's pilot hiking corridor cleanly in WGS-84 (EPSG:4326)
const BASE_BOUNDS = {
  minLng: 92.5,
  maxLng: 123.5,
  minLat: 21.0,
  maxLat: 36.5,
};

const COS_REF_LAT = Math.cos((29.0 * Math.PI) / 180);

function projectWgs84(lng: number, lat: number): [number, number] {
  const spanLng = (BASE_BOUNDS.maxLng - BASE_BOUNDS.minLng) * COS_REF_LAT;
  const spanLat = BASE_BOUNDS.maxLat - BASE_BOUNDS.minLat;
  const scale = Math.min((SVG_W - 72) / spanLng, (SVG_H - 72) / spanLat);

  const centerX = SVG_W / 2;
  const centerY = SVG_H / 2;
  const midLng = (BASE_BOUNDS.minLng + BASE_BOUNDS.maxLng) / 2;
  const midLat = (BASE_BOUNDS.minLat + BASE_BOUNDS.maxLat) / 2;

  const x = centerX + (lng - midLng) * COS_REF_LAT * scale;
  const y = centerY - (lat - midLat) * scale;
  return [x, y];
}

// Simplified WGS-84 landmass / topographic corridor outlines for offline rendering
const CHINA_SILHOUETTE_COORDS: [number, number][] = [
  [75.5, 39.5],
  [82.0, 44.5],
  [91.0, 45.2],
  [97.5, 42.5],
  [109.0, 42.0],
  [120.0, 49.5],
  [126.5, 49.5],
  [132.5, 45.0],
  [129.0, 41.5],
  [122.0, 39.5],
  [119.5, 39.0],
  [121.8, 37.2],
  [120.2, 35.4],
  [121.8, 31.2],
  [121.5, 29.5],
  [120.0, 26.2],
  [117.5, 23.8],
  [113.8, 22.2],
  [110.2, 20.5],
  [108.0, 21.5],
  [103.5, 22.6],
  [100.5, 21.4],
  [98.0, 24.5],
  [96.5, 28.2],
  [91.5, 27.6],
  [85.0, 28.5],
  [79.5, 31.8],
  [75.5, 36.8],
  [75.5, 39.5],
];

const YANGTZE_PATH_COORDS: [number, number][] = [
  [97.2, 32.8],
  [99.6, 28.8],
  [100.1, 27.2],
  [102.6, 26.8],
  [104.8, 28.8],
  [106.6, 29.6],
  [111.3, 30.7],
  [114.3, 30.6],
  [117.6, 30.8],
  [120.6, 31.9],
];

export function ChinaExploreMap({
  items,
  hoveredSlug,
  selectedSlug,
  onHoverSlug,
  onSelectSlug,
}: ChinaExploreMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.trail.slug === selectedSlug) ?? null,
    [items, selectedSlug],
  );

  const chinaPolygonPoints = useMemo(
    () =>
      CHINA_SILHOUETTE_COORDS.map(([lng, lat]) => projectWgs84(lng, lat).join(",")).join(
        " ",
      ),
    [],
  );

  const yangtzePoints = useMemo(
    () =>
      YANGTZE_PATH_COORDS.map(([lng, lat]) => projectWgs84(lng, lat).join(",")).join(
        " ",
      ),
    [],
  );

  const graticuleLines = useMemo(() => {
    const lats = [24, 28, 32];
    const lngs = [95, 100, 105, 110, 115, 120];
    return {
      lats: lats.map((lat) => {
        const [, y] = projectWgs84(108, lat);
        return { lat, y };
      }),
      lngs: lngs.map((lng) => {
        const [x] = projectWgs84(lng, 28);
        return { lng, x };
      }),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest("[data-map-pin='true']")) return;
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
      x: Math.max(-240, Math.min(240, dragOriginRef.current.panX + dx)),
      y: Math.max(-180, Math.min(180, dragOriginRef.current.panY + dy)),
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

  return (
    <div className="relative flex h-full min-h-[400px] w-full flex-col overflow-hidden rounded-2xl border border-[#E2E4DD] bg-[#E8EFE4] shadow-2xs select-none">
      {/* Top-Left Strict WGS-84 Badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5CB] bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#1C201C] shadow-xs backdrop-blur-sm">
          <Compass className="h-3.5 w-3.5 text-[#2C5601]" />
          <span>WGS-84 (EPSG:4326) · Zero GCJ-02 Drift</span>
        </div>
      </div>

      {/* Top-Right Zoom & Reset Controls */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#D1D5CB] bg-white/95 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4.5, Number((z + 0.5).toFixed(2))))}
            aria-label="Zoom in map"
            className="flex h-8 w-8 items-center justify-center border-b border-[#E2E4DD] text-[#1C201C] transition hover:bg-[#F6F6F3]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.5).toFixed(2))))}
            aria-label="Zoom out map"
            className="flex h-8 w-8 items-center justify-center text-[#1C201C] transition hover:bg-[#F6F6F3]"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset map view"
          title="Fit all audited trails"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D1D5CB] bg-white/95 text-[#1C201C] shadow-sm backdrop-blur-sm transition hover:bg-[#F6F6F3]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Interactive SVG Map Canvas */}
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        role="img"
        aria-label="Interactive WGS-84 China Hiking Trail Map"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`h-full w-full flex-1 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <defs>
          <radialGradient id="topoGlowWest" cx="25%" cy="58%" r="35%">
            <stop offset="0%" stopColor="#DDE8D2" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F5F7F2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="topoGlowEast" cx="78%" cy="48%" r="28%">
            <stop offset="0%" stopColor="#E1EAD7" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F5F7F2" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sea / Background */}
        <rect width={SVG_W} height={SVG_H} fill="#E4ECEA" />

        <g transform={transformString}>
          {/* Mainland China Landmass */}
          <polygon
            points={chinaPolygonPoints}
            fill="#F6F7F2"
            stroke="#C7D1C2"
            strokeWidth={1.6 / zoom}
            strokeLinejoin="round"
          />

          {/* Mountain Relief Shaded Zones (Hengduan Range & Anhui Highlands) */}
          <polygon points={chinaPolygonPoints} fill="url(#topoGlowWest)" />
          <polygon points={chinaPolygonPoints} fill="url(#topoGlowEast)" />

          {/* Topographic Contour Rings around Hengduan / Yunnan Alps */}
          {[75, 115, 155, 195].map((radius) => {
            const [cx, cy] = projectWgs84(99.3, 27.8);
            return (
              <ellipse
                key={`west-contour-${radius}`}
                cx={cx}
                cy={cy}
                rx={radius}
                ry={radius * 0.72}
                fill="none"
                stroke="#2C5601"
                strokeOpacity={0.08}
                strokeWidth={1 / zoom}
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Topographic Contour Rings around Huangshan Highlands */}
          {[55, 90, 125].map((radius) => {
            const [cx, cy] = projectWgs84(118.16, 30.13);
            return (
              <ellipse
                key={`east-contour-${radius}`}
                cx={cx}
                cy={cy}
                rx={radius}
                ry={radius * 0.78}
                fill="none"
                stroke="#2C5601"
                strokeOpacity={0.08}
                strokeWidth={1 / zoom}
                strokeDasharray="4 4"
              />
            );
          })}

          {/* WGS-84 Graticule Lines */}
          {graticuleLines.lats.map(({ lat, y }) => (
            <g key={`lat-${lat}`}>
              <line
                x1={0}
                y1={y}
                x2={SVG_W}
                y2={y}
                stroke="#B8C2B4"
                strokeOpacity={0.38}
                strokeWidth={0.75 / zoom}
                strokeDasharray="3 5"
              />
              <text
                x={12}
                y={y - 4}
                fill="#737B74"
                fontSize={10 / Math.sqrt(zoom)}
                fontFamily="monospace"
              >
                {lat}°N
              </text>
            </g>
          ))}
          {graticuleLines.lngs.map(({ lng, x }) => (
            <g key={`lng-${lng}`}>
              <line
                x1={x}
                y1={0}
                x2={x}
                y2={SVG_H}
                stroke="#B8C2B4"
                strokeOpacity={0.38}
                strokeWidth={0.75 / zoom}
                strokeDasharray="3 5"
              />
              <text
                x={x + 4}
                y={SVG_H - 12}
                fill="#737B74"
                fontSize={10 / Math.sqrt(zoom)}
                fontFamily="monospace"
              >
                {lng}°E
              </text>
            </g>
          ))}

          {/* Jinsha / Yangtze River Reference Curve */}
          <polyline
            points={yangtzePoints}
            fill="none"
            stroke="#8FB8C8"
            strokeWidth={2 / zoom}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={0.75}
          />

          {/* Province Labels */}
          {[
            { label: "YUNNAN · 云南", coord: [101.2, 24.4] as [number, number] },
            { label: "SICHUAN · 四川", coord: [103.5, 30.8] as [number, number] },
            { label: "ANHUI · 安徽", coord: [117.1, 31.8] as [number, number] },
          ].map((prov) => {
            const [px, py] = projectWgs84(prov.coord[0], prov.coord[1]);
            return (
              <text
                key={prov.label}
                x={px}
                y={py}
                textAnchor="middle"
                fill="#555D56"
                fillOpacity={0.65}
                fontSize={11 / Math.sqrt(zoom)}
                fontWeight={700}
                letterSpacing="0.08em"
              >
                {prov.label}
              </text>
            );
          })}

          {/* Trail Overview Track Lines & Interactive AllTrails Pins */}
          {items.map((item) => {
            const { trail, centerCoord, hasBlockingAlert } = item;
            const isActive =
              hoveredSlug === trail.slug || selectedSlug === trail.slug;
            const [cx, cy] = projectWgs84(centerCoord[0], centerCoord[1]);

            const overviewPoints = trail.overview_geom.coordinates
              .map(([lng, lat]) => projectWgs84(lng, lat).join(","))
              .join(" ");

            // Offset label neatly so nearby Yunnan pins never collide
            const isYubeng = trail.slug.includes("yubeng");
            const labelOffsetY = isYubeng ? -22 : 24;

            return (
              <g
                key={trail.id}
                data-map-pin="true"
                onMouseEnter={() => onHoverSlug(trail.slug)}
                onMouseLeave={() => onHoverSlug(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSlug(
                    selectedSlug === trail.slug ? null : trail.slug,
                  );
                }}
                className="cursor-pointer"
              >
                {/* Overview track segment */}
                <polyline
                  points={overviewPoints}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={(isActive ? 5 : 3.5) / zoom}
                  strokeLinecap="round"
                />
                <polyline
                  points={overviewPoints}
                  fill="none"
                  stroke={isActive ? "#1C201C" : "#2C5601"}
                  strokeWidth={(isActive ? 3 : 2) / zoom}
                  strokeLinecap="round"
                />

                {/* Active Halo */}
                {isActive && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={18 / zoom}
                    fill="#2C5601"
                    fillOpacity={0.18}
                  />
                )}

                {/* Marker Dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={(isActive ? 9.5 : 7.5) / zoom}
                  fill={
                    selectedSlug === trail.slug
                      ? "#1C201C"
                      : hasBlockingAlert
                        ? "#B82929"
                        : "#2C5601"
                  }
                  stroke="#FFFFFF"
                  strokeWidth={2.5 / zoom}
                />

                {/* Compact AllTrails Map Pill Label */}
                <g
                  transform={`translate(${cx}, ${cy + labelOffsetY / zoom}) scale(${1 / zoom})`}
                >
                  <rect
                    x={-72}
                    y={-12}
                    width={144}
                    height={24}
                    rx={12}
                    fill={isActive ? "#1C201C" : "#FFFFFF"}
                    stroke={isActive ? "#1C201C" : "#D1D5CB"}
                    strokeWidth={1}
                  />
                  <text
                    x={0}
                    y={4}
                    textAnchor="middle"
                    fill={isActive ? "#FFFFFF" : "#1C201C"}
                    fontSize={10.5}
                    fontWeight={700}
                  >
                    {trail.name_en.split(" ")[0]}{" "}
                    {trail.name_en.split(" ")[1] ?? ""} · {trail.distance_km}km
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom Floating AllTrails Preview Card when a Pin is Selected */}
      {selectedItem && (
        <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-md rounded-2xl border border-[#E2E4DD] bg-white p-3 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#EFEFE9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.heroImage}
                alt={selectedItem.heroAlt}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    getDifficultyMeta(selectedItem.trail.difficulty)
                      .badgeClasses
                  }`}
                >
                  {getDifficultyMeta(selectedItem.trail.difficulty).label}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSlug(null)}
                  aria-label="Close map trail preview"
                  className="rounded-full p-1 text-[#737B74] hover:bg-[#F6F6F3] hover:text-[#1C201C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <h3 className="mt-1 truncate text-sm font-bold text-[#1C201C]">
                {selectedItem.trail.name_en}
              </h3>
              <p className="font-cjk truncate text-xs text-[#555D56]">
                {selectedItem.trail.name_zh} ·{" "}
                <span className="font-mono text-[10px]">
                  {formatWgs84Coords(
                    selectedItem.centerCoord[0],
                    selectedItem.centerCoord[1],
                  )}
                </span>
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#555D56] tabular-nums">
                  {selectedItem.trail.distance_km} km · +
                  {selectedItem.trail.elevation_gain_m} m
                </span>
                <Link
                  href={`/trails/${selectedItem.trail.slug}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2C5601] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#214201]"
                >
                  View Trail Guide
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {selectedItem.hasBlockingAlert && (
            <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#FDECEC] px-2.5 py-1 text-[11px] font-semibold text-[#B82929]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Active partial closure notice — read before hiking</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
