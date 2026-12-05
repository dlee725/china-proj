import { z } from "zod";

/**
 * Strict WGS-84 CRS literal.
 * GCJ-02 and BD-09 are explicitly prohibited across all data boundaries.
 */
export const StrictCrsSchema = z.literal("EPSG:4326");

/**
 * Non-empty English text validator.
 */
export const EnglishTextSchema = z
  .string()
  .trim()
  .min(1, "English text is required");

/**
 * Non-empty Simplified Chinese text validator.
 * Requires at least one CJK Unified Ideograph so English placeholders cannot slip into _zh fields.
 */
export const SimplifiedChineseTextSchema = z
  .string()
  .trim()
  .min(1, "Simplified Chinese text is required")
  .regex(/[\u4e00-\u9fff]/, "Simplified Chinese text must contain Chinese characters");

/**
 * China mainland WGS-84 bounds:
 *   longitude: [73, 135]
 *   latitude:  [18, 54]
 */
export const ChinaLngSchema = z
  .number()
  .finite()
  .min(73, "Longitude must be within China WGS-84 bounds (73..135)")
  .max(135, "Longitude must be within China WGS-84 bounds (73..135)");

export const ChinaLatSchema = z
  .number()
  .finite()
  .min(18, "Latitude must be within China WGS-84 bounds (18..54)")
  .max(54, "Latitude must be within China WGS-84 bounds (18..54)");

export const ElevationMetersSchema = z
  .number()
  .finite()
  .min(-200, "Elevation cannot be below -200m")
  .max(9000, "Elevation cannot exceed 9000m");

export const Wgs84Position2DSchema = z.tuple([ChinaLngSchema, ChinaLatSchema]);

export const Wgs84Position3DSchema = z.tuple([
  ChinaLngSchema,
  ChinaLatSchema,
  ElevationMetersSchema,
]);

export const Wgs84PointSchema = z.object({
  type: z.literal("Point"),
  coordinates: Wgs84Position2DSchema,
});

export const Wgs84LineStringSchema = z.object({
  type: z.literal("LineString"),
  coordinates: z.array(Wgs84Position2DSchema).min(2, "LineString requires at least 2 points"),
});

export const Wgs84LineStringZSchema = z.object({
  type: z.literal("LineString"),
  coordinates: z.array(Wgs84Position3DSchema).min(2, "LineStringZ requires at least 2 3D points"),
});

export const IsoTimestampSchema = z.string().datetime({ offset: true });

export const TrailDifficultySchema = z.enum([
  "easy",
  "moderate",
  "challenging",
  "strenuous",
]);

export const RouteAccessStatusSchema = z.enum([
  "open",
  "seasonal_open",
  "closed_temporary",
  "closed_permanent",
  "wild_unrestored",
]);

export const PoiCategorySchema = z.enum([
  "trailhead",
  "bus_stop",
  "ticket_office",
  "water_source",
  "viewpoint",
  "supply_shop",
  "emergency_exit",
  "checkpoint",
  "cable_car",
]);

export const BookingChannelSchema = z.enum([
  "trip_com",
  "booking_com",
  "wechat",
  "phone",
  "direct_web",
]);

export const PriceTierSchema = z.enum(["budget", "midrange", "comfort"]);

export const AlertCategorySchema = z.enum([
  "scenic_ticket",
  "reservation_required",
  "border_or_entry_permit",
  "seasonal_closure",
  "weather_hazard",
  "trail_maintenance",
  "altitude_advisory",
]);

export const AlertSeveritySchema = z.enum([
  "info",
  "advisory",
  "warning",
  "critical",
]);

export const BilingualCardCategorySchema = z.enum([
  "taxi_transfer",
  "bus_shuttle",
  "guesthouse_checkin",
  "luggage_storage",
  "ticket_purchase",
  "dietary",
  "emergency",
  "general",
]);
