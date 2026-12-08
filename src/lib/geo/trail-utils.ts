import type { Poi, Stage, Trail } from "@/lib/schemas";

export interface ElevationProfilePoint {
  distanceKm: number;
  elevationM: number;
  lng: number;
  lat: number;
  stageNumber: number;
  stageNameEn: string;
}

export interface DifficultyMeta {
  label: string;
  badgeClasses: string;
  dotClass: string;
  solidClasses: string;
}

const EARTH_RADIUS_KM = 6371.0;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates geodesic distance in kilometers between two WGS-84 coordinates [lng, lat].
 */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Builds an ordered elevation profile across all audited stages, scaling each stage's
 * geodesic chord lengths to match its documented switchback trail distance while preserving
 * exact WGS-84 [lng, lat] and elevation values.
 */
export function buildElevationProfile(stages: Stage[]): ElevationProfilePoint[] {
  if (stages.length === 0) return [];

  const sortedStages = [...stages].sort(
    (a, b) => a.stage_number - b.stage_number,
  );
  const points: ElevationProfilePoint[] = [];
  let cumulativeKm = 0;

  for (const stage of sortedStages) {
    const coords = stage.track_geom.coordinates;
    if (coords.length === 0) continue;

    const segmentLengths: number[] = [];
    let rawStageKm = 0;

    for (let i = 1; i < coords.length; i += 1) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const seg = haversineKm([prev[0], prev[1]], [curr[0], curr[1]]);
      segmentLengths.push(seg);
      rawStageKm += seg;
    }

    const scale =
      rawStageKm > 0 && stage.distance_km > 0
        ? stage.distance_km / rawStageKm
        : 1;

    for (let i = 0; i < coords.length; i += 1) {
      if (i > 0) {
        cumulativeKm += segmentLengths[i - 1] * scale;
      }

      // Avoid duplicating identical junction point distance when connecting stages
      const last = points[points.length - 1];
      const distRounded = Number(cumulativeKm.toFixed(3));
      const [lng, lat, elevationM] = coords[i];

      if (
        last &&
        i === 0 &&
        Math.abs(last.lng - lng) < 1e-6 &&
        Math.abs(last.lat - lat) < 1e-6
      ) {
        continue;
      }

      points.push({
        distanceKm: distRounded,
        elevationM,
        lng,
        lat,
        stageNumber: stage.stage_number,
        stageNameEn: stage.name_en,
      });
    }
  }

  return points;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Generates strict WGS-84 (EPSG:4326) GPX 1.1 XML for published trails.
 * Throws if a trail is unpublished or permanently closed.
 */
export function buildGpxXml(
  trail: Trail,
  stages: Stage[],
  pois: Poi[],
): string {
  if (!trail.is_published || trail.route_status === "closed_permanent") {
    throw new Error(
      "Cannot export GPX for unpublished or permanently closed routes.",
    );
  }

  if (trail.crs !== "EPSG:4326") {
    throw new Error("Trail CRS must strictly be EPSG:4326 (WGS-84).");
  }

  const auditedStages = [...stages]
    .filter((stage) => stage.source_crs_audited && stage.crs === "EPSG:4326")
    .sort((a, b) => a.stage_number - b.stage_number);

  const wgsPois = pois.filter((poi) => poi.crs === "EPSG:4326");

  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Cloudstep Self-Guided China Hiking (WGS-84 EPSG:4326)" xmlns="http://www.topografix.com/GPX/1/1">',
    "  <metadata>",
    `    <name>${escapeXml(`${trail.name_en} (${trail.name_zh})`)}</name>`,
    `    <desc>${escapeXml(trail.summary_en)}</desc>`,
    `    <keywords>${escapeXml(`WGS-84,EPSG:4326,${trail.province_en},${trail.region_en}`)}</keywords>`,
    "  </metadata>",
  ];

  for (const poi of wgsPois) {
    const [lon, lat] = poi.location.coordinates;
    lines.push(
      `  <wpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}">`,
    );
    if (poi.elevation_m !== null) {
      lines.push(`    <ele>${poi.elevation_m}</ele>`);
    }
    lines.push(
      `    <name>${escapeXml(`${poi.name_en} (${poi.name_zh})`)}</name>`,
    );
    lines.push(`    <type>${escapeXml(poi.category)}</type>`);
    lines.push(`    <desc>${escapeXml(poi.notes_en)}</desc>`);
    lines.push("  </wpt>");
  }

  for (const stage of auditedStages) {
    lines.push("  <trk>");
    lines.push(
      `    <name>${escapeXml(`Stage ${stage.stage_number}: ${stage.name_en} (${stage.name_zh})`)}</name>`,
    );
    lines.push(`    <desc>${escapeXml(stage.description_en)}</desc>`);
    lines.push("    <trkseg>");
    for (const [lon, lat, ele] of stage.track_geom.coordinates) {
      lines.push(
        `      <trkpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}"><ele>${ele}</ele></trkpt>`,
      );
    }
    lines.push("    </trkseg>");
    lines.push("  </trk>");
  }

  lines.push("</gpx>");
  return lines.join("\n");
}

export function getDifficultyMeta(
  difficulty: Trail["difficulty"],
): DifficultyMeta {
  switch (difficulty) {
    case "easy":
      return {
        label: "Easy",
        badgeClasses: "bg-[#E6F4EA] text-[#2E7D32] ring-1 ring-[#2E7D32]/20",
        dotClass: "bg-[#2E7D32]",
        solidClasses: "bg-[#2E7D32] text-white",
      };
    case "moderate":
      return {
        label: "Moderate",
        badgeClasses: "bg-[#E5F0FA] text-[#1D6FA5] ring-1 ring-[#1D6FA5]/20",
        dotClass: "bg-[#1D6FA5]",
        solidClasses: "bg-[#1D6FA5] text-white",
      };
    case "challenging":
      return {
        label: "Challenging",
        badgeClasses: "bg-[#FDECEC] text-[#B82929] ring-1 ring-[#B82929]/20",
        dotClass: "bg-[#B82929]",
        solidClasses: "bg-[#B82929] text-white",
      };
    case "strenuous":
      return {
        label: "Strenuous",
        badgeClasses: "bg-[#EAECEB] text-[#2A2F2A] ring-1 ring-[#2A2F2A]/20",
        dotClass: "bg-[#2A2F2A]",
        solidClasses: "bg-[#2A2F2A] text-white",
      };
  }
}

export function formatWgs84Coords(lng: number, lat: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export interface RouteStatusMeta {
  label: string;
  isRestricted: boolean;
}

/**
 * Maps a trail's route_status to a user-facing status label and restriction flag.
 */
export function getRouteStatusMeta(
  status: Trail["route_status"],
): RouteStatusMeta {
  switch (status) {
    case "open":
      return { label: "Verified Open", isRestricted: false };
    case "seasonal_open":
      return { label: "Seasonal Open", isRestricted: false };
    case "closed_temporary":
      return { label: "Temporarily Closed", isRestricted: true };
    case "wild_unrestored":
      return { label: "Restricted / Undeveloped", isRestricted: true };
    case "closed_permanent":
      return { label: "Permanently Closed", isRestricted: true };
  }
}
