import { z } from "zod";
import {
  AlertCategorySchema,
  AlertSeveritySchema,
  BilingualCardCategorySchema,
  BookingChannelSchema,
  ElevationMetersSchema,
  EnglishTextSchema,
  IsoTimestampSchema,
  PoiCategorySchema,
  PriceTierSchema,
  RouteAccessStatusSchema,
  SimplifiedChineseTextSchema,
  StrictCrsSchema,
  TrailDifficultySchema,
  Wgs84LineStringSchema,
  Wgs84LineStringZSchema,
  Wgs84PointSchema,
} from "./common";

/**
 * 1. trails
 */
export const TrailSchema = z
  .object({
    id: z.string().uuid(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
    name_en: EnglishTextSchema,
    name_zh: SimplifiedChineseTextSchema,
    region_en: EnglishTextSchema,
    region_zh: SimplifiedChineseTextSchema,
    province_en: EnglishTextSchema,
    province_zh: SimplifiedChineseTextSchema,
    summary_en: EnglishTextSchema,
    summary_zh: SimplifiedChineseTextSchema,
    difficulty: TrailDifficultySchema,
    distance_km: z.number().positive(),
    elevation_gain_m: z.number().int().nonnegative(),
    max_elevation_m: ElevationMetersSchema.int(),
    min_days: z.number().int().min(1),
    max_days: z.number().int().min(1),
    crs: StrictCrsSchema,
    overview_geom: Wgs84LineStringSchema,
    route_status: RouteAccessStatusSchema,
    is_published: z.boolean(),
    compliance_verified_at: IsoTimestampSchema.nullable(),
    compliance_notes_en: EnglishTextSchema,
    compliance_notes_zh: SimplifiedChineseTextSchema,
  })
  .superRefine((trail, ctx) => {
    if (trail.max_days < trail.min_days) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["max_days"],
        message: "max_days must be greater than or equal to min_days",
      });
    }

    if (
      trail.is_published &&
      (trail.route_status === "closed_permanent" || trail.route_status === "wild_unrestored")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["is_published"],
        message: "Closed permanent or unrestored wild routes cannot be published",
      });
    }

    if (
      trail.is_published &&
      (trail.route_status === "closed_temporary" || trail.compliance_verified_at === null)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["compliance_verified_at"],
        message:
          "Published trails must have open or seasonal_open status and a compliance_verified_at timestamp",
      });
    }
  });

/**
 * 2. stages
 */
export const StageSchema = z
  .object({
    id: z.string().uuid(),
    trail_id: z.string().uuid(),
    stage_number: z.number().int().min(1),
    name_en: EnglishTextSchema,
    name_zh: SimplifiedChineseTextSchema,
    description_en: EnglishTextSchema,
    description_zh: SimplifiedChineseTextSchema,
    start_point_en: EnglishTextSchema,
    start_point_zh: SimplifiedChineseTextSchema,
    end_point_en: EnglishTextSchema,
    end_point_zh: SimplifiedChineseTextSchema,
    distance_km: z.number().positive(),
    elevation_gain_m: z.number().int().nonnegative(),
    elevation_loss_m: z.number().int().nonnegative(),
    estimated_hours: z.number().positive(),
    crs: StrictCrsSchema,
    track_geom: Wgs84LineStringZSchema,
    source_crs_audited: z.boolean(),
    gpx_download_url: z.string().url().nullable(),
  })
  .superRefine((stage, ctx) => {
    if (stage.gpx_download_url !== null && !stage.source_crs_audited) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["source_crs_audited"],
        message: "GPX download URL requires source_crs_audited = true",
      });
    }
  });

/**
 * 3. pois
 */
export const PoiSchema = z.object({
  id: z.string().uuid(),
  trail_id: z.string().uuid(),
  stage_id: z.string().uuid().nullable(),
  name_en: EnglishTextSchema,
  name_zh: SimplifiedChineseTextSchema,
  category: PoiCategorySchema,
  crs: StrictCrsSchema,
  location: Wgs84PointSchema,
  elevation_m: ElevationMetersSchema.int().nullable(),
  notes_en: EnglishTextSchema,
  notes_zh: SimplifiedChineseTextSchema,
});

/**
 * 4. lodging
 */
export const LodgingSchema = z.object({
  id: z.string().uuid(),
  trail_id: z.string().uuid(),
  stage_id: z.string().uuid().nullable(),
  name_en: EnglishTextSchema,
  name_zh: SimplifiedChineseTextSchema,
  address_en: EnglishTextSchema,
  address_zh: SimplifiedChineseTextSchema,
  crs: StrictCrsSchema,
  location: Wgs84PointSchema,
  accepts_foreigners: z.boolean(),
  accepts_foreigners_verified_at: IsoTimestampSchema,
  booking_channel: BookingChannelSchema,
  contact_info: z.string().trim().min(1),
  price_tier: PriceTierSchema,
  notes_en: EnglishTextSchema,
  notes_zh: SimplifiedChineseTextSchema,
});

/**
 * 5. permits_and_alerts
 */
export const PermitAlertSchema = z
  .object({
    id: z.string().uuid(),
    trail_id: z.string().uuid(),
    category: AlertCategorySchema,
    severity: AlertSeveritySchema,
    title_en: EnglishTextSchema,
    title_zh: SimplifiedChineseTextSchema,
    body_en: EnglishTextSchema,
    body_zh: SimplifiedChineseTextSchema,
    is_blocking: z.boolean(),
    effective_from: IsoTimestampSchema,
    effective_to: IsoTimestampSchema.nullable(),
    source_url: z.string().url().nullable(),
    last_verified_at: IsoTimestampSchema,
  })
  .superRefine((alert, ctx) => {
    if (alert.effective_to !== null && alert.effective_to < alert.effective_from) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["effective_to"],
        message: "effective_to must be after or equal to effective_from",
      });
    }
  });

/**
 * 6. bilingual_cards
 */
export const BilingualCardSchema = z.object({
  id: z.string().uuid(),
  trail_id: z.string().uuid().nullable(),
  poi_id: z.string().uuid().nullable(),
  lodging_id: z.string().uuid().nullable(),
  context_category: BilingualCardCategorySchema,
  title_en: EnglishTextSchema,
  title_zh: SimplifiedChineseTextSchema,
  phrase_en: EnglishTextSchema,
  phrase_zh: SimplifiedChineseTextSchema,
  pinyin: z.string().trim().min(1).nullable(),
  usage_note_en: z.string().trim().min(1).nullable(),
});

export type Trail = z.infer<typeof TrailSchema>;
export type Stage = z.infer<typeof StageSchema>;
export type Poi = z.infer<typeof PoiSchema>;
export type Lodging = z.infer<typeof LodgingSchema>;
export type PermitAlert = z.infer<typeof PermitAlertSchema>;
export type BilingualCard = z.infer<typeof BilingualCardSchema>;
