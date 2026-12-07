import yubengManifest from "../../public/images/trails/yubeng-kml/manifest.json";
import tlgManifest from "../../public/images/trails/tlg-kml/manifest.json";

export interface TrailPhotoHotspot {
  id: string;
  src: string;
  caption_en: string;
  lng: number;
  lat: number;
  ele?: number | null;
  time?: string | null;
}

interface KmlManifestItem {
  index: number;
  filename?: string;
  name?: string | null;
  lng?: number | null;
  lat?: number | null;
  ele?: number | null;
  time?: string | null;
}

const DIRECTION_HINTS_EN: Record<string, string> = {
  左上: "Junction — Bear Left Uphill",
  右下: "Junction — Bear Right Downhill",
  右转下山: "Junction — Turn Right Downhill toward Roadhead",
};

function buildManifestHotspots(
  items: KmlManifestItem[],
  prefix: string,
  folder: string,
  defaultEn: string,
): TrailPhotoHotspot[] {
  const seenCoordCounts = new Map<string, number>();

  return items
    .filter(
      (item) =>
        typeof item.filename === "string" &&
        typeof item.lng === "number" &&
        typeof item.lat === "number" &&
        item.lat >= 18 &&
        item.lat <= 54 &&
        item.lng >= 73 &&
        item.lng <= 135,
    )
    .map((item) => {
      const baseLng = item.lng as number;
      const baseLat = item.lat as number;
      const key = `${baseLng.toFixed(6)},${baseLat.toFixed(6)}`;
      const dupIndex = seenCoordCounts.get(key) ?? 0;
      seenCoordCounts.set(key, dupIndex + 1);

      // Apply a tiny ~12m offset when multiple photos share identical GPS coordinates
      const lng = Number((baseLng + dupIndex * 0.00014).toFixed(7));
      const lat = Number((baseLat + dupIndex * 0.00008).toFixed(7));

      const rawLabel = item.name?.trim() || null;
      const translatedHint = rawLabel ? DIRECTION_HINTS_EN[rawLabel] : null;

      return {
        id: `${prefix}-${item.index}`,
        src: `/images/trails/${folder}/${item.filename}`,
        caption_en: translatedHint
          ? `${translatedHint} (#${item.index})`
          : `${defaultEn} #${item.index}`,
        lng,
        lat,
        ele: item.ele ?? null,
        time: item.time ?? null,
      };
    });
}

const TLG_HOTSPOTS = buildManifestHotspots(
  tlgManifest as KmlManifestItem[],
  "tlg-kml",
  "tlg-kml",
  "Tiger Leaping Gorge High Trail Photo",
);

// Filter Yubeng photos to the 3 officially open stages (Xidang access, Sacred Waterfall, Ninong Canyon);
// exclude photos taken on restricted/undeveloped Shenhu (#18-23) and Ice Lake (#25-30) sub-trails.
const YUBENG_OPEN_PHOTO_INDICES = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 24, 31,
]);

const YUBENG_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_OPEN_PHOTO_INDICES.has(item.index),
  ),
  "yubeng-kml",
  "yubeng-kml",
  "Yubeng Trail Photo",
);

const STATIC_HOTSPOTS: Record<string, TrailPhotoHotspot[]> = {
  "tiger-leaping-gorge-high-trail": TLG_HOTSPOTS,
  "yubeng-village-meili-basecamp": YUBENG_HOTSPOTS,
};

export function getTrailPhotoHotspots(slug: string): TrailPhotoHotspot[] {
  return STATIC_HOTSPOTS[slug] ?? [];
}
