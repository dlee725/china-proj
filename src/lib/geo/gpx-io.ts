import { haversineKm } from "./trail-utils";

export interface TracedPoint {
  lng: number;
  lat: number;
  ele?: number;
}

export interface TracedWaypoint {
  id: string;
  name_en: string;
  name_zh: string;
  lng: number;
  lat: number;
}

export interface ParsedReferenceTrack {
  name: string;
  points: TracedPoint[];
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
 * Parses uploaded .gpx or .kml reference files in the browser.
 */
export function parseReferenceTrackFile(
  content: string,
  filename: string,
): ParsedReferenceTrack {
  const lower = filename.toLowerCase();
  const points: TracedPoint[] = [];

  if (lower.endsWith(".gpx") || content.includes("<trkpt") || content.includes("<rtept")) {
    const trkptMatches = Array.from(
      content.matchAll(
        /<(?:trkpt|rtept)\s+[^>]*lat="([^"]+)"[^>]*lon="([^"]+)"[^>]*>([\s\S]*?)<\/(?:trkpt|rtept)>/g,
      ),
    );
    const selfClosingMatches = Array.from(
      content.matchAll(
        /<(?:trkpt|rtept)\s+[^>]*lat="([^"]+)"[^>]*lon="([^"]+)"[^>]*\/>/g,
      ),
    );

    for (const m of trkptMatches) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      const eleMatch = m[3].match(/<ele>([^<]+)<\/ele>/);
      const ele = eleMatch ? Number(eleMatch[1]) : undefined;
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        points.push({ lng, lat, ele: Number.isFinite(ele) ? ele : undefined });
      }
    }

    if (points.length === 0) {
      for (const m of selfClosingMatches) {
        const lat = Number(m[1]);
        const lng = Number(m[2]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          points.push({ lng, lat });
        }
      }
    }
  } else if (lower.endsWith(".kml") || content.includes("<gx:coord>") || content.includes("<coordinates>")) {
    // 1. Prefer <gx:coord> (2bulu / Google Earth tracks)
    const gxCoords = Array.from(content.matchAll(/<gx:coord>([^<]+)<\/gx:coord>/g));
    if (gxCoords.length > 0) {
      for (const m of gxCoords) {
        const parts = m[1].trim().split(/\s+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          points.push({
            lng: parts[0],
            lat: parts[1],
            ele: Number.isFinite(parts[2]) ? parts[2] : undefined,
          });
        }
      }
    } else {
      // 2. Fallback to LineString <coordinates>
      const lineMatch = content.match(
        /<LineString[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/,
      );
      if (lineMatch) {
        for (const token of lineMatch[1].trim().split(/\s+/)) {
          const parts = token.split(",").map(Number);
          if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            points.push({
              lng: parts[0],
              lat: parts[1],
              ele: Number.isFinite(parts[2]) ? parts[2] : undefined,
            });
          }
        }
      }
    }
  } else if (lower.endsWith(".geojson") || lower.endsWith(".json")) {
    try {
      const parsed = JSON.parse(content);
      const coords: unknown[] =
        parsed?.geometry?.coordinates ??
        parsed?.features?.[0]?.geometry?.coordinates ??
        parsed?.coordinates ??
        [];
      for (const c of coords) {
        if (Array.isArray(c) && c.length >= 2) {
          const lng = Number(c[0]);
          const lat = Number(c[1]);
          const ele = c.length >= 3 ? Number(c[2]) : undefined;
          if (Number.isFinite(lng) && Number.isFinite(lat)) {
            points.push({ lng, lat, ele: Number.isFinite(ele) ? ele : undefined });
          }
        }
      }
    } catch {
      // ignore invalid json
    }
  }

  return {
    name: filename.replace(/\.(gpx|kml|geojson|json)$/i, ""),
    points,
  };
}

export function computeTracedDistanceKm(points: TracedPoint[]): number {
  let km = 0;
  for (let i = 1; i < points.length; i++) {
    km += haversineKm(
      [points[i - 1].lng, points[i - 1].lat],
      [points[i].lng, points[i].lat],
    );
  }
  return Number(km.toFixed(3));
}

export function buildTracedGpxXml(params: {
  nameEn: string;
  nameZh?: string;
  points: TracedPoint[];
  waypoints: TracedWaypoint[];
}): string {
  const fullName = params.nameZh
    ? `${params.nameEn} (${params.nameZh})`
    : params.nameEn;

  const wptXml = params.waypoints
    .map((w) => {
      const label = w.name_zh ? `${w.name_en} (${w.name_zh})` : w.name_en;
      return `  <wpt lat="${w.lat.toFixed(6)}" lon="${w.lng.toFixed(6)}">
    <name>${escapeXml(label)}</name>
  </wpt>`;
    })
    .join("\n");

  const trkptsXml = params.points
    .map((pt) => {
      const eleTag =
        pt.ele !== undefined ? `<ele>${pt.ele.toFixed(1)}</ele>` : "";
      return `      <trkpt lat="${pt.lat.toFixed(6)}" lon="${pt.lng.toFixed(6)}">${eleTag}</trkpt>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Cloudstep OSM Trail Tracer"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(fullName)}</name>
    <time>${new Date().toISOString()}</time>
  </metadata>
${wptXml ? `${wptXml}\n` : ""}  <trk>
    <name>${escapeXml(fullName)}</name>
    <type>hiking</type>
    <trkseg>
${trkptsXml}
    </trkseg>
  </trk>
</gpx>
`;
}

export function buildTracedGeoJson(params: {
  nameEn: string;
  nameZh?: string;
  points: TracedPoint[];
  waypoints: TracedWaypoint[];
}): string {
  const fc = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {
          name_en: params.nameEn,
          name_zh: params.nameZh ?? "",
          distance_km: computeTracedDistanceKm(params.points),
        },
        geometry: {
          type: "LineString",
          coordinates: params.points.map((p) =>
            p.ele !== undefined
              ? [Number(p.lng.toFixed(6)), Number(p.lat.toFixed(6)), p.ele]
              : [Number(p.lng.toFixed(6)), Number(p.lat.toFixed(6))],
          ),
        },
      },
      ...params.waypoints.map((w) => ({
        type: "Feature",
        properties: {
          name_en: w.name_en,
          name_zh: w.name_zh,
        },
        geometry: {
          type: "Point",
          coordinates: [Number(w.lng.toFixed(6)), Number(w.lat.toFixed(6))],
        },
      })),
    ],
  };

  return JSON.stringify(fc, null, 2);
}
