import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ChinaLatSchema, ChinaLngSchema } from "@/lib/schemas";

const OsmQuerySchema = z
  .object({
    minLat: z.coerce.number().pipe(ChinaLatSchema),
    minLng: z.coerce.number().pipe(ChinaLngSchema),
    maxLat: z.coerce.number().pipe(ChinaLatSchema),
    maxLng: z.coerce.number().pipe(ChinaLngSchema),
  })
  .superRefine((b, ctx) => {
    if (b.maxLat <= b.minLat || b.maxLng <= b.minLng) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "maxLat/maxLng must be greater than minLat/minLng",
      });
    }
    if (b.maxLat - b.minLat > 0.5 || b.maxLng - b.minLng > 0.5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bounding box span cannot exceed 0.5 degrees",
      });
    }
  });

export const OsmPoiSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(["viewpoint", "peak", "water", "shelter", "transit", "poi"]),
  lat: ChinaLatSchema,
  lng: ChinaLngSchema,
  elevation: z.string().nullable(),
});

const OsmResponseSchema = z.object({
  source: z.literal("openstreetmap"),
  cached: z.boolean(),
  pois: z.array(OsmPoiSchema),
});

export type OsmPoi = z.infer<typeof OsmPoiSchema>;

interface CacheEntry {
  expiresAt: number;
  pois: OsmPoi[];
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const osmCache = new Map<string, CacheEntry>();

function classifyOsmTags(
  tags: Record<string, string>,
): OsmPoi["category"] {
  if (tags.tourism === "viewpoint") return "viewpoint";
  if (tags.natural === "peak") return "peak";
  if (tags.amenity === "drinking_water" || tags.natural === "spring") {
    return "water";
  }
  if (
    tags.amenity === "shelter" ||
    tags.tourism === "alpine_hut" ||
    tags.tourism === "guest_house"
  ) {
    return "shelter";
  }
  if (tags.highway === "bus_stop" || tags.public_transport === "platform") {
    return "transit";
  }
  return "poi";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = OsmQuerySchema.safeParse({
    minLat: searchParams.get("minLat"),
    minLng: searchParams.get("minLng"),
    maxLat: searchParams.get("maxLat"),
    maxLng: searchParams.get("maxLng"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid bounding box parameters", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { minLat, minLng, maxLat, maxLng } = parsed.data;
  const cacheKey = `${minLat.toFixed(3)},${minLng.toFixed(3)},${maxLat.toFixed(3)},${maxLng.toFixed(3)}`;
  const cached = osmCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      OsmResponseSchema.parse({
        source: "openstreetmap",
        cached: true,
        pois: cached.pois,
      }),
      { status: 200 },
    );
  }

  const bbox = `${minLat},${minLng},${maxLat},${maxLng}`;
  const overpassQuery = `
[out:json][timeout:6];
(
  node["tourism"="viewpoint"](${bbox});
  node["natural"="peak"](${bbox});
  node["amenity"="drinking_water"](${bbox});
  node["amenity"="shelter"](${bbox});
  node["tourism"="alpine_hut"](${bbox});
  node["highway"="bus_stop"](${bbox});
);
out body 40;
`.trim();

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": "CloudstepHikingPlatform/1.0",
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) {
      return NextResponse.json(
        OsmResponseSchema.parse({
          source: "openstreetmap",
          cached: false,
          pois: [],
        }),
        { status: 200 },
      );
    }

    const raw = (await res.json()) as {
      elements?: Array<{
        id: number;
        lat?: number;
        lon?: number;
        tags?: Record<string, string>;
      }>;
    };

    const pois: OsmPoi[] = [];
    for (const el of raw.elements ?? []) {
      if (typeof el.lat !== "number" || typeof el.lon !== "number") continue;
      const tags = el.tags ?? {};
      const name =
        tags["name:en"] ||
        tags.name ||
        tags["name:zh"] ||
        classifyOsmTags(tags).toUpperCase();
      const candidate = OsmPoiSchema.safeParse({
        id: `osm-${el.id}`,
        name,
        category: classifyOsmTags(tags),
        lat: el.lat,
        lng: el.lon,
        elevation: tags.ele ?? null,
      });
      if (candidate.success) {
        pois.push(candidate.data);
      }
    }

    osmCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      pois,
    });

    return NextResponse.json(
      OsmResponseSchema.parse({
        source: "openstreetmap",
        cached: false,
        pois,
      }),
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      OsmResponseSchema.parse({
        source: "openstreetmap",
        cached: false,
        pois: [],
      }),
      { status: 200 },
    );
  }
}
