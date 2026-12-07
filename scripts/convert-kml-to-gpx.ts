import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { Wgs84LineStringZSchema, Wgs84PointSchema } from "../src/lib/schemas";
import { haversineKm } from "../src/lib/geo/trail-utils";

export type SourceCrs = "wgs84" | "gcj02";

export interface ParsedTrackPoint {
  lng: number;
  lat: number;
  ele: number;
  time?: string;
}

export interface ParsedWaypoint {
  name: string;
  lng: number;
  lat: number;
  ele: number;
  time?: string;
  kind: "start" | "end" | "poi";
}

export interface ParsedKmlResult {
  titleZh: string;
  startLocationZh: string;
  endLocationZh: string;
  beginTimeIso?: string;
  endTimeIso?: string;
  rawPointCount: number;
  dedupedPoints: ParsedTrackPoint[];
  waypoints: ParsedWaypoint[];
  droppedOutlierWaypoints: number;
  distanceKm: number;
  elevationGainM: number;
  elevationLossM: number;
  minEleM: number;
  maxEleM: number;
}

// ============================================================================
// GCJ-02 -> WGS-84 inverse transform (for Chinese-map-offset sources)
// ============================================================================

const PI = Math.PI;
const A = 6378245.0;
const EE = 0.00669342162296594323;

function transformLat(x: number, y: number): number {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0;
  ret +=
    ((160.0 * Math.sin((y / 12.0) * PI) + 320.0 * Math.sin((y * PI) / 30.0)) *
      2.0) /
    3.0;
  return ret;
}

function transformLng(x: number, y: number): number {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0;
  ret +=
    ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) *
      2.0) /
    3.0;
  return ret;
}

export function gcj02ToWgs84(lng: number, lat: number): [number, number] {
  let dLat = transformLat(lng - 105.0, lat - 35.0);
  let dLng = transformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI);
  dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI);
  return [Number((lng - dLng).toFixed(7)), Number((lat - dLat).toFixed(7))];
}

function normalizeCoords(
  lng: number,
  lat: number,
  sourceCrs: SourceCrs,
): [number, number] {
  if (sourceCrs === "gcj02") {
    return gcj02ToWgs84(lng, lat);
  }
  return [Number(lng.toFixed(7)), Number(lat.toFixed(7))];
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function extractCdataOrText(raw: string): string {
  const cdata = raw.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
  return (cdata ? cdata[1] : raw).trim();
}

function extractExtendedDataValue(xml: string, key: string): string {
  const regex = new RegExp(
    `<Data\\s+name="${key}"[^>]*>[\\s\\S]*?<value>([\\s\\S]*?)<\\/value>[\\s\\S]*?<\\/Data>`,
  );
  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

export function parse2buluKml(
  xml: string,
  sourceCrs: SourceCrs = "wgs84",
): ParsedKmlResult {
  const docNameMatch = xml.match(/<Document[^>]*>[\s\S]*?<name>([\s\S]*?)<\/name>/);
  const titleZh = docNameMatch ? extractCdataOrText(docNameMatch[1]) : "未命名轨迹";
  const startLocationZh = extractExtendedDataValue(xml, "PosStartName") || titleZh;
  const endLocationZh = extractExtendedDataValue(xml, "PosEndName") || titleZh;

  // 1. Parse gx:Track coords & timestamps
  const trackMatch = xml.match(/<gx:Track>([\s\S]*?)<\/gx:Track>/);
  if (!trackMatch) {
    throw new Error("No <gx:Track> found in KML");
  }
  const trackXml = trackMatch[1];
  const coordMatches = Array.from(
    trackXml.matchAll(/<gx:coord>([^<]+)<\/gx:coord>/g),
  );
  const whenMatches = Array.from(trackXml.matchAll(/<when>([^<]+)<\/when>/g));

  const rawPoints: ParsedTrackPoint[] = [];
  for (let i = 0; i < coordMatches.length; i++) {
    const parts = coordMatches[i][1].trim().split(/\s+/).map(Number);
    if (parts.length < 2 || parts.some((n) => !Number.isFinite(n))) continue;
    const [rawLng, rawLat] = parts;
    const ele = Number.isFinite(parts[2]) ? Number(parts[2].toFixed(2)) : 0;
    const [lng, lat] = normalizeCoords(rawLng, rawLat, sourceCrs);
    rawPoints.push({
      lng,
      lat,
      ele,
      time: whenMatches[i]?.[1]?.trim(),
    });
  }

  // Deduplicate consecutive stationary identical coordinates
  const dedupedPoints: ParsedTrackPoint[] = [];
  for (const pt of rawPoints) {
    const prev = dedupedPoints[dedupedPoints.length - 1];
    if (
      prev &&
      Math.abs(prev.lng - pt.lng) < 1e-7 &&
      Math.abs(prev.lat - pt.lat) < 1e-7
    ) {
      continue;
    }
    dedupedPoints.push(pt);
  }

  // Validate against canonical Zod WGS-84 LineStringZ schema (China bounds + elevation sanity)
  Wgs84LineStringZSchema.parse({
    type: "LineString",
    coordinates: dedupedPoints.map((p) => [p.lng, p.lat, p.ele]),
  });

  // Compute distance & elevation stats
  let distanceKm = 0;
  let elevationGainM = 0;
  let elevationLossM = 0;
  let minEleM = Infinity;
  let maxEleM = -Infinity;

  for (let i = 0; i < dedupedPoints.length; i++) {
    const pt = dedupedPoints[i];
    minEleM = Math.min(minEleM, pt.ele);
    maxEleM = Math.max(maxEleM, pt.ele);
    if (i > 0) {
      const prev = dedupedPoints[i - 1];
      distanceKm += haversineKm([prev.lng, prev.lat], [pt.lng, pt.lat]);
      const diff = pt.ele - prev.ele;
      if (diff > 0) elevationGainM += diff;
      else elevationLossM += Math.abs(diff);
    }
  }

  // 2. Parse waypoints inside TbuluHisPointFolder and filter off-trail outliers (>1km from track start)
  const startRef = dedupedPoints[0];
  const waypoints: ParsedWaypoint[] = [];
  let droppedOutlierWaypoints = 0;

  const folderMatch = xml.match(
    /<Folder\s+id="TbuluHisPointFolder"[^>]*>([\s\S]*?)<\/Folder>/,
  );
  if (folderMatch) {
    const placemarks = Array.from(
      folderMatch[1].matchAll(/<Placemark([^>]*)>([\s\S]*?)<\/Placemark>/g),
    );
    let poiIndex = 1;
    for (const pm of placemarks) {
      const attrs = pm[1];
      const body = pm[2];
      const idMatch = attrs.match(/id="([^"]+)"/);
      const id = idMatch ? idMatch[1] : "";

      const coordMatch = body.match(/<coordinates>([^<]+)<\/coordinates>/);
      if (!coordMatch) continue;
      const parts = coordMatch[1].trim().split(",").map(Number);
      if (parts.length < 2 || parts.some((n) => !Number.isFinite(n))) continue;
      const [lng, lat] = normalizeCoords(parts[0], parts[1], sourceCrs);
      const ele = Number.isFinite(parts[2]) ? Number(parts[2].toFixed(2)) : 0;

      // Validate WGS-84 point
      Wgs84PointSchema.parse({ type: "Point", coordinates: [lng, lat] });

      // Drop off-trail outliers (e.g. photos taken on the drive before reaching the trailhead)
      const distFromStartKm = haversineKm(
        [startRef.lng, startRef.lat],
        [lng, lat],
      );
      if (distFromStartKm > 1.0 && id !== "startPoint" && id !== "endPoint") {
        droppedOutlierWaypoints++;
        continue;
      }

      const nameMatch = body.match(/<name>([\s\S]*?)<\/name>/);
      const rawName = nameMatch ? extractCdataOrText(nameMatch[1]) : "";
      const whenMatch = body.match(/<when>([^<]+)<\/when>/);

      const kind: ParsedWaypoint["kind"] =
        id === "startPoint" ? "start" : id === "endPoint" ? "end" : "poi";

      const name =
        kind === "start"
          ? `Trailhead Start (${rawName || "起点"})`
          : kind === "end"
            ? `Trailhead Finish (${rawName || "终点"})`
            : rawName || `Viewpoint / Photo Stop #${poiIndex++}`;

      waypoints.push({
        name,
        lng,
        lat,
        ele,
        time: whenMatch?.[1]?.trim(),
        kind,
      });
    }
  }

  return {
    titleZh,
    startLocationZh,
    endLocationZh,
    beginTimeIso: dedupedPoints[0]?.time,
    endTimeIso: dedupedPoints[dedupedPoints.length - 1]?.time,
    rawPointCount: rawPoints.length,
    dedupedPoints,
    waypoints,
    droppedOutlierWaypoints,
    distanceKm: Number(distanceKm.toFixed(3)),
    elevationGainM: Math.round(elevationGainM),
    elevationLossM: Math.round(elevationLossM),
    minEleM: Number(minEleM.toFixed(1)),
    maxEleM: Number(maxEleM.toFixed(1)),
  };
}

export function buildCleanGpxXml(
  parsed: ParsedKmlResult,
  titleEn: string,
): string {
  const wptXml = parsed.waypoints
    .map((w) => {
      const sym =
        w.kind === "start"
          ? "Trail Head"
          : w.kind === "end"
            ? "Flag, Green"
            : "Scenic Area";
      const timeTag = w.time ? `\n    <time>${escapeXml(w.time)}</time>` : "";
      return `  <wpt lat="${w.lat}" lon="${w.lng}">
    <ele>${w.ele}</ele>${timeTag}
    <name>${escapeXml(w.name)}</name>
    <sym>${sym}</sym>
  </wpt>`;
    })
    .join("\n");

  const trkptsXml = parsed.dedupedPoints
    .map((pt) => {
      const timeTag = pt.time ? `<time>${escapeXml(pt.time)}</time>` : "";
      return `      <trkpt lat="${pt.lat}" lon="${pt.lng}"><ele>${pt.ele}</ele>${timeTag}</trkpt>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Cloudstep WGS-84 Track Converter"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(titleEn)} (${escapeXml(parsed.titleZh)})</name>
    <desc>${escapeXml(
      `Cleaned WGS-84 (EPSG:4326) GPX track converted from 2bulu KML. Start/End: ${parsed.startLocationZh}. Distance: ${parsed.distanceKm} km, Gain: +${parsed.elevationGainM}m, Loss: -${parsed.elevationLossM}m, Elevation: ${parsed.minEleM}m-${parsed.maxEleM}m. Mainland image URLs and off-trail outlier waypoints stripped.`,
    )}</desc>${parsed.beginTimeIso ? `\n    <time>${escapeXml(parsed.beginTimeIso)}</time>` : ""}
  </metadata>
${wptXml}
  <trk>
    <name>${escapeXml(titleEn)} — ${escapeXml(parsed.titleZh)}</name>
    <type>hiking</type>
    <trkseg>
${trkptsXml}
    </trkseg>
  </trk>
</gpx>
`;
}

if (require.main === module) {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3];
  const titleEn = process.argv[4] || "China Trail Track";
  const sourceCrs = (process.argv[5] as SourceCrs) || "wgs84";

  if (!inputPath || !outputPath) {
    console.error(
      "Usage: npx tsx scripts/convert-kml-to-gpx.ts <input.kml> <output.gpx> [titleEn] [wgs84|gcj02]",
    );
    process.exit(1);
  }

  const resolvedOutput = resolve(outputPath);
  const rawXml = readFileSync(inputPath, "utf8");
  const parsed = parse2buluKml(rawXml, sourceCrs);
  const gpxXml = buildCleanGpxXml(parsed, titleEn);

  mkdirSync(dirname(resolvedOutput), { recursive: true });
  writeFileSync(resolvedOutput, gpxXml, "utf8");

  console.log(
    JSON.stringify(
      {
        inputPath,
        outputPath: resolvedOutput,
        sourceCrs,
        titleEn,
        titleZh: parsed.titleZh,
        startLocationZh: parsed.startLocationZh,
        rawPointCount: parsed.rawPointCount,
        dedupedPointCount: parsed.dedupedPoints.length,
        waypointsKept: parsed.waypoints.length,
        droppedOutlierWaypoints: parsed.droppedOutlierWaypoints,
        distanceKm: parsed.distanceKm,
        elevationGainM: parsed.elevationGainM,
        elevationLossM: parsed.elevationLossM,
        minEleM: parsed.minEleM,
        maxEleM: parsed.maxEleM,
        crsValidated: "EPSG:4326",
      },
      null,
      2,
    ),
  );
}
