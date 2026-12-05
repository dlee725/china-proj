import { NextResponse } from "next/server";
import { z } from "zod";
import { PILOT_DATASET } from "@/data/pilot-data";
import { TrailSchema } from "@/lib/schemas";

const TrailsResponseSchema = z.object({
  crs: z.literal("EPSG:4326"),
  count: z.number().int().nonnegative(),
  trails: z.array(TrailSchema),
});

export function GET() {
  const publishedTrails = PILOT_DATASET.trails.filter(
    (trail) =>
      trail.is_published &&
      (trail.route_status === "open" || trail.route_status === "seasonal_open"),
  );

  const payload = TrailsResponseSchema.parse({
    crs: "EPSG:4326",
    count: publishedTrails.length,
    trails: publishedTrails,
  });

  return NextResponse.json(payload, { status: 200 });
}
