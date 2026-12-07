"use client";

import { useMemo, useRef, useState } from "react";
import { Mountain, TrendingUp } from "lucide-react";
import type { Stage } from "@/lib/schemas";
import {
  buildElevationProfile,
  type ElevationProfilePoint,
} from "@/lib/geo/trail-utils";

interface ElevationProfileChartProps {
  stages: Stage[];
  onHoverPoint?: (point: ElevationProfilePoint | null) => void;
}

const CHART_W = 720;
const CHART_H = 210;
const PAD = { top: 20, right: 20, bottom: 30, left: 48 };

export function ElevationProfileChart({
  stages,
  onHoverPoint,
}: ElevationProfileChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const profile = useMemo(() => buildElevationProfile(stages), [stages]);

  const metrics = useMemo(() => {
    if (profile.length === 0) return null;

    const maxDist = Math.max(0.1, profile[profile.length - 1].distanceKm);
    const elevs = profile.map((p) => p.elevationM);
    const rawMin = Math.min(...elevs);
    const rawMax = Math.max(...elevs);
    const minElev = Math.floor((rawMin - 120) / 100) * 100;
    const maxElev = Math.ceil((rawMax + 120) / 100) * 100;
    const elevSpan = Math.max(100, maxElev - minElev);

    const innerW = CHART_W - PAD.left - PAD.right;
    const innerH = CHART_H - PAD.top - PAD.bottom;

    const toX = (dist: number) => PAD.left + (dist / maxDist) * innerW;
    const toY = (elev: number) =>
      PAD.top + innerH - ((elev - minElev) / elevSpan) * innerH;

    const linePts = profile
      .map((pt) => `${toX(pt.distanceKm).toFixed(1)},${toY(pt.elevationM).toFixed(1)}`)
      .join(" ");

    const areaPath = [
      `M ${toX(profile[0].distanceKm).toFixed(1)} ${(PAD.top + innerH).toFixed(1)}`,
      ...profile.map(
        (pt) => `L ${toX(pt.distanceKm).toFixed(1)} ${toY(pt.elevationM).toFixed(1)}`,
      ),
      `L ${toX(profile[profile.length - 1].distanceKm).toFixed(1)} ${(PAD.top + innerH).toFixed(1)}`,
      "Z",
    ].join(" ");

    const yTicks = [
      minElev,
      Math.round((minElev + maxElev) / 2),
      maxElev,
    ];

    // Stage boundary dividers (excluding stage 1 start)
    const stageBoundaries: { distanceKm: number; stageNumber: number }[] = [];
    for (let i = 1; i < profile.length; i += 1) {
      if (profile[i].stageNumber !== profile[i - 1].stageNumber) {
        stageBoundaries.push({
          distanceKm: profile[i].distanceKm,
          stageNumber: profile[i].stageNumber,
        });
      }
    }

    const totalGain = stages.reduce((sum, s) => sum + s.elevation_gain_m, 0);

    return {
      maxDist,
      rawMin,
      rawMax,
      minElev,
      maxElev,
      innerH,
      toX,
      toY,
      linePts,
      areaPath,
      yTicks,
      stageBoundaries,
      totalGain,
    };
  }, [profile, stages]);

  if (!metrics || profile.length === 0) {
    return null;
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CHART_W;
    const innerW = CHART_W - PAD.left - PAD.right;
    const ratio = Math.max(0, Math.min(1, (relX - PAD.left) / innerW));
    const targetDist = ratio * metrics.maxDist;

    let nearestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < profile.length; i += 1) {
      const diff = Math.abs(profile[i].distanceKm - targetDist);
      if (diff < bestDiff) {
        bestDiff = diff;
        nearestIdx = i;
      }
    }

    setHoverIdx(nearestIdx);
    onHoverPoint?.(profile[nearestIdx] ?? null);
  };

  const handlePointerLeave = () => {
    setHoverIdx(null);
    onHoverPoint?.(null);
  };

  const hovered = hoverIdx !== null ? profile[hoverIdx] : null;

  return (
    <div className="rounded-2xl border border-[#E2E4DD] bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#2C5601]" />
          <h3 className="text-sm font-bold text-[#1C201C]">
            Elevation Profile
          </h3>
          <span className="text-xs text-[#737B74]">
            Hover to sync with map
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[#555D56] tabular-nums">
          <span>
            Gain{" "}
            <strong className="text-[#1C201C]">
              +{metrics.totalGain.toLocaleString()} m
            </strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Mountain className="h-3.5 w-3.5 text-[#2C5601]" />
            Peak{" "}
            <strong className="text-[#1C201C]">
              {metrics.rawMax.toLocaleString()} m
            </strong>
          </span>
        </div>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label="Interactive trail elevation profile chart"
          className="h-44 w-full cursor-crosshair touch-none sm:h-52"
        >
          <defs>
            <linearGradient id="alltrailsElevArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5A8F1D" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#5A8F1D" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {metrics.yTicks.map((tick) => {
            const y = metrics.toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={CHART_W - PAD.right}
                  y2={y}
                  stroke="#E2E4DD"
                  strokeDasharray="3 3"
                />
                <text
                  x={PAD.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#737B74"
                  fontSize={10.5}
                  fontFamily="monospace"
                >
                  {tick}m
                </text>
              </g>
            );
          })}

          {/* Stage Dividers */}
          {metrics.stageBoundaries.map((b) => {
            const bx = metrics.toX(b.distanceKm);
            return (
              <g key={b.stageNumber}>
                <line
                  x1={bx}
                  y1={PAD.top}
                  x2={bx}
                  y2={PAD.top + metrics.innerH}
                  stroke="#D1D5CB"
                  strokeDasharray="4 3"
                />
                <text
                  x={bx + 4}
                  y={PAD.top + 10}
                  fill="#555D56"
                  fontSize={10}
                  fontWeight={700}
                >
                  Stage {b.stageNumber}
                </text>
              </g>
            );
          })}

          {/* Area & Line */}
          <path d={metrics.areaPath} fill="url(#alltrailsElevArea)" />
          <polyline
            points={metrics.linePts}
            fill="none"
            stroke="#2C5601"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* X Axis Distance Labels */}
          <text
            x={PAD.left}
            y={CHART_H - 8}
            textAnchor="start"
            fill="#737B74"
            fontSize={10.5}
            fontFamily="monospace"
          >
            0 km
          </text>
          <text
            x={CHART_W / 2}
            y={CHART_H - 8}
            textAnchor="middle"
            fill="#737B74"
            fontSize={10.5}
            fontFamily="monospace"
          >
            {(metrics.maxDist / 2).toFixed(1)} km
          </text>
          <text
            x={CHART_W - PAD.right}
            y={CHART_H - 8}
            textAnchor="end"
            fill="#737B74"
            fontSize={10.5}
            fontFamily="monospace"
          >
            {metrics.maxDist.toFixed(1)} km
          </text>

          {/* Active Hover Scrub Line & Point */}
          {hovered && (
            <g className="pointer-events-none">
              <line
                x1={metrics.toX(hovered.distanceKm)}
                y1={PAD.top}
                x2={metrics.toX(hovered.distanceKm)}
                y2={PAD.top + metrics.innerH}
                stroke="#1C201C"
                strokeWidth={1.25}
                strokeDasharray="3 2"
              />
              <circle
                cx={metrics.toX(hovered.distanceKm)}
                cy={metrics.toY(hovered.elevationM)}
                r={5.5}
                fill="#2C5601"
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
            </g>
          )}
        </svg>

        {/* Live Hover Readout Pill */}
        {hovered && (
          <div className="pointer-events-none absolute right-3 top-2 rounded-full bg-[#1C201C] px-3 py-1 font-mono text-[11px] font-semibold text-white shadow-md tabular-nums">
            {hovered.distanceKm.toFixed(1)} km · {hovered.elevationM} m · Stage{" "}
            {hovered.stageNumber}
          </div>
        )}
      </div>
    </div>
  );
}
