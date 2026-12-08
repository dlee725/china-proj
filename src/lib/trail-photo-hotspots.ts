import yubengManifest from "../../public/images/trails/yubeng-kml/manifest.json";
import tlgManifest from "../../public/images/trails/tlg-kml/manifest.json";
import wudiManifest from "../../public/images/trails/wudi-lake-kml/manifest.json";
import nanjiluoManifest from "../../public/images/trails/nanjiluo-alpine-lakes-kml/manifest.json";
import abujiManifest from "../../public/images/trails/abuji-tso-traverse-kml/manifest.json";
import habaManifest from "../../public/images/trails/haba-black-lake-kml/manifest.json";
import ganhebaManifest from "../../public/images/trails/ganheba-glacier-valley-kml/manifest.json";
import meiliNorthManifest from "../../public/images/trails/meili-north-slope-kml/manifest.json";
import qianhuManifest from "../../public/images/trails/qianhu-mountain-lakes-kml/manifest.json";
import niruManifest from "../../public/images/trails/pudacuo-niru-trail-kml/manifest.json";
import kongqueManifest from "../../public/images/trails/kongque-mountain-pass-kml/manifest.json";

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

// Partition the 19 open-trail Yubeng photos across the 3 officially open routes;
// restricted/undeveloped Shenhu (#18-23) and Ice Lake (#25-30) photos remain excluded.
const YUBENG_XIDANG_INDICES = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const YUBENG_SHENPU_INDICES = new Set([11, 12, 13, 14, 15, 16, 17, 24]);
const YUBENG_NINONG_INDICES = new Set([17, 24, 31]);
const YUBENG_SHENHU_INDICES = new Set([17, 18, 19, 20, 21, 22, 23, 24]);
const YUBENG_BINGHU_INDICES = new Set([25, 26, 27, 28, 29, 30]);

const YUBENG_XIDANG_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_XIDANG_INDICES.has(item.index),
  ),
  "yubeng-xidang",
  "yubeng-kml",
  "Xidang to Yubeng Trail Photo",
);

const YUBENG_SHENPU_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_SHENPU_INDICES.has(item.index),
  ),
  "yubeng-shenpu",
  "yubeng-kml",
  "Sacred Waterfall Trail Photo",
);

const YUBENG_NINONG_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_NINONG_INDICES.has(item.index),
  ),
  "yubeng-ninong",
  "yubeng-kml",
  "Ninong Canyon Trail Photo",
);

const YUBENG_SHENHU_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_SHENHU_INDICES.has(item.index),
  ),
  "yubeng-shenhu",
  "yubeng-kml",
  "Sacred Lake Trail Photo",
);

const YUBENG_BINGHU_HOTSPOTS = buildManifestHotspots(
  (yubengManifest as KmlManifestItem[]).filter((item) =>
    YUBENG_BINGHU_INDICES.has(item.index),
  ),
  "yubeng-binghu",
  "yubeng-kml",
  "Ice Lake Trail Photo",
);

const WUDI_LAKE_HOTSPOTS = buildManifestHotspots(
  wudiManifest as KmlManifestItem[],
  "wudi-lake",
  "wudi-lake-kml",
  "Wudi Lake Trail Photo",
);

const NANJILUO_HOTSPOTS = buildManifestHotspots(
  nanjiluoManifest as KmlManifestItem[],
  "nanjiluo",
  "nanjiluo-alpine-lakes-kml",
  "Nanjiluo Lakes Trail Photo",
);

const ABUJI_HOTSPOTS = buildManifestHotspots(
  abujiManifest as KmlManifestItem[],
  "abuji",
  "abuji-tso-traverse-kml",
  "Abuji Tso Trail Photo",
);

const HABA_HOTSPOTS = buildManifestHotspots(
  habaManifest as KmlManifestItem[],
  "haba",
  "haba-black-lake-kml",
  "Haba Black Lake Trail Photo",
);

const GANHEBA_HOTSPOTS = buildManifestHotspots(
  ganhebaManifest as KmlManifestItem[],
  "ganheba",
  "ganheba-glacier-valley-kml",
  "Ganheba Trail Photo",
);

const MEILI_NORTH_HOTSPOTS = buildManifestHotspots(
  meiliNorthManifest as KmlManifestItem[],
  "meili-north",
  "meili-north-slope-kml",
  "Meili North Slope Trail Photo",
);

const QIANHU_HOTSPOTS = buildManifestHotspots(
  qianhuManifest as KmlManifestItem[],
  "qianhu",
  "qianhu-mountain-lakes-kml",
  "Qianhu Mountain Trail Photo",
);

const NIRU_HOTSPOTS = buildManifestHotspots(
  niruManifest as KmlManifestItem[],
  "niru",
  "pudacuo-niru-trail-kml",
  "Niru Valley Trail Photo",
);

const KONGQUE_HOTSPOTS = buildManifestHotspots(
  kongqueManifest as KmlManifestItem[],
  "kongque",
  "kongque-mountain-pass-kml",
  "Kongque Mountain Trail Photo",
);

const STATIC_HOTSPOTS: Record<string, TrailPhotoHotspot[]> = {
  "tiger-leaping-gorge-high-trail": TLG_HOTSPOTS,
  "wudi-lake-alpine-loop": WUDI_LAKE_HOTSPOTS,
  "yubeng-sacred-waterfall": YUBENG_SHENPU_HOTSPOTS,
  "yubeng-ninong-canyon": YUBENG_NINONG_HOTSPOTS,
  "yubeng-xidang-access": YUBENG_XIDANG_HOTSPOTS,
  "yubeng-ice-lake": YUBENG_BINGHU_HOTSPOTS,
  "yubeng-nise-route": YUBENG_XIDANG_HOTSPOTS.slice(0, 4),
  "yubeng-sacred-lake": YUBENG_SHENHU_HOTSPOTS,
  "nanjiluo-alpine-lakes": NANJILUO_HOTSPOTS,
  "abuji-tso-traverse": ABUJI_HOTSPOTS,
  "haba-black-lake": HABA_HOTSPOTS,
  "ganheba-glacier-valley": GANHEBA_HOTSPOTS,
  "meili-north-slope": MEILI_NORTH_HOTSPOTS,
  "qianhu-mountain-lakes": QIANHU_HOTSPOTS,
  "pudacuo-niru-trail": NIRU_HOTSPOTS,
  "kongque-mountain-pass": KONGQUE_HOTSPOTS,
};

export function getTrailPhotoHotspots(slug: string): TrailPhotoHotspot[] {
  return STATIC_HOTSPOTS[slug] ?? [];
}
