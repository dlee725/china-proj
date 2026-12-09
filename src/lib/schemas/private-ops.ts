import { z } from "zod";
import {
  EnglishTextSchema,
  IsoTimestampSchema,
  PriceTierSchema,
  SimplifiedChineseTextSchema,
  StrictCrsSchema,
  Wgs84PointSchema,
} from "./common";
import {
  PermitAlertSchema,
  PoiSchema,
  StageSchema,
  TrailSchema,
} from "./entities";

/**
 * Public-safe booking channel enum (never exposes raw vendor WeChat or personal phone).
 */
export const PublicBookingChannelSchema = z.enum([
  "trip_com",
  "booking_com",
  "concierge_request",
  "direct_web",
]);

/**
 * Strict public lodging DTO: .strict() guarantees private vendor columns
 * (wechat_id, phone_number, net_rate_cny) fail validation if accidentally joined.
 */
export const PublicLodgingSchema = z
  .object({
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
    booking_channel: PublicBookingChannelSchema,
    public_booking_note: EnglishTextSchema,
    price_tier: PriceTierSchema,
    notes_en: EnglishTextSchema,
    notes_zh: SimplifiedChineseTextSchema,
  })
  .strict();

export const PublicTrailDetailSchema = z
  .object({
    crs: StrictCrsSchema,
    trail: TrailSchema,
    stages: z.array(StageSchema),
    pois: z.array(PoiSchema),
    lodging: z.array(PublicLodgingSchema),
    permits_and_alerts: z.array(PermitAlertSchema),
  })
  .strict();

/**
 * Licensed fulfillment compliance guardrail (AGENTS.md Invariant #7).
 */
export const FulfillmentChannelSchema = z.enum([
  "licensed_partner",
  "pay_at_property_hold",
]);

export const BookingRequestStatusSchema = z.enum([
  "new",
  "drafting_outreach",
  "awaiting_vendor",
  "held_pending_payment",
  "confirmed",
  "completed",
  "cancelled",
  "failed",
]);

/**
 * Private admin-only vendor Rolodex record.
 */
export const PrivateVendorSchema = z
  .object({
    id: z.string().uuid(),
    lodging_id: z.string().uuid().nullable(),
    trail_id: z.string().uuid().nullable(),
    vendor_name_en: EnglishTextSchema,
    vendor_name_zh: SimplifiedChineseTextSchema,
    contact_person_name: z.string().trim().min(1),
    wechat_id: z.string().trim().min(1),
    phone_number: z.string().trim().min(3),
    net_rate_cny: z.number().int().nonnegative().nullable(),
    currency: z.literal("CNY"),
    fulfillment_mode: FulfillmentChannelSchema,
    licensed_partner_ref: z.string().trim().min(1).nullable(),
    hold_policy_notes: z.string().trim().nullable(),
    accepts_foreigners_verified_at: IsoTimestampSchema,
    internal_notes: z.string().trim().nullable(),
  })
  .superRefine((vendor, ctx) => {
    if (vendor.fulfillment_mode === "licensed_partner" && !vendor.licensed_partner_ref) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["licensed_partner_ref"],
        message: "licensed_partner_ref is required when fulfillment_mode is licensed_partner",
      });
    }
  });

export const CreatePrivateVendorInputSchema = PrivateVendorSchema.innerType().omit({
  id: true,
});

export const PreferredContactMethodSchema = z.enum([
  "whatsapp",
  "wechat",
  "telegram",
]);
export type PreferredContactMethod = z.infer<typeof PreferredContactMethodSchema>;

/**
 * Optional transport scheduling details submitted on /trails/[slug]/book.
 */
export const TransportScheduleSchema = z.object({
  include_inbound: z.boolean(),
  inbound_origin: z.string().trim().max(120).optional().default(""),
  inbound_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").optional(),
  inbound_time: z.string().trim().max(20).optional().default("07:30"),
  include_exit: z.boolean(),
  exit_destination: z.string().trim().max(120).optional().default(""),
  exit_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").optional(),
  exit_time: z.string().trim().max(20).optional().default("15:30"),
  vehicle_preference: z.string().trim().max(120).optional().default(""),
  luggage_forwarding: z.boolean().optional().default(false),
});

export type TransportSchedule = z.infer<typeof TransportScheduleSchema>;

/**
 * Public write-only concierge booking intake payload.
 */
export const ConciergeIntakeInputSchema = z
  .object({
    trail_id: z.string().uuid(),
    lodging_id: z.string().uuid().nullable(),
    check_in_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
    check_out_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
    party_size: z.number().int().min(1).max(20),
    room_preferences: z.string().trim().min(2).max(300),
    special_requests: z.string().trim().max(500).optional().default(""),
    fulfillment_channel: FulfillmentChannelSchema.default("pay_at_property_hold"),
    transport_plan: TransportScheduleSchema.optional(),
    traveler: z.object({
      full_name: z.string().trim().min(2).max(120),
      passport_number: z.string().trim().min(5).max(32),
      nationality: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{2}$/, "Use 2-letter ISO country code (e.g. US, GB, AU)"),
      passport_expiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
      contact_email: z.string().trim().email(),
      phone_number: z
        .union([z.string().trim().min(5).max(32), z.literal("")])
        .optional()
        .default(""),
      preferred_contact_method:
        PreferredContactMethodSchema.optional().default("whatsapp"),
    }),
  })
  .superRefine((input, ctx) => {
    if (input.check_out_date < input.check_in_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["check_out_date"],
        message: "check_out_date must be on or after check_in_date",
      });
    }
  });

/**
 * Write-only public response: returns ONLY opaque reference_code & status.
 */
export const ConciergeIntakeResponseSchema = z
  .object({
    reference_code: z.string().min(6),
    status: BookingRequestStatusSchema,
    fulfillment_channel: FulfillmentChannelSchema,
    vault_purge_after: IsoTimestampSchema,
  })
  .strict();

export const ParsedVendorReplySchema = z.object({
  availability: z.enum(["available", "unavailable", "waitlist", "unknown"]),
  quoted_net_rate_cny: z.number().int().nonnegative().nullable(),
  accepts_foreigners_confirmed: z.boolean().nullable(),
  hold_deadline_note: z.string().nullable(),
  pay_at_property_confirmed: z.boolean().nullable(),
  summary_en: z.string(),
});

export const VendorOutreachLogSchema = z.object({
  id: z.string().uuid(),
  booking_request_id: z.string().uuid(),
  private_vendor_id: z.string().uuid(),
  direction: z.enum(["outbound_draft", "inbound_reply"]),
  draft_zh: z.string().nullable(),
  draft_en: z.string().nullable(),
  raw_reply_zh: z.string().nullable(),
  parsed_reply_json: ParsedVendorReplySchema.nullable(),
  created_at: IsoTimestampSchema,
});

export const AdminBookingRequestViewSchema = z.object({
  id: z.string().uuid(),
  reference_code: z.string(),
  trail_id: z.string().uuid(),
  lodging_id: z.string().uuid().nullable(),
  private_vendor_id: z.string().uuid().nullable(),
  check_in_date: z.string(),
  check_out_date: z.string(),
  party_size: z.number().int(),
  room_preferences: z.string(),
  special_requests: z.string().nullable(),
  fulfillment_channel: FulfillmentChannelSchema,
  status: BookingRequestStatusSchema,
  quoted_rate_cny: z.number().int().nullable(),
  net_rate_cny: z.number().int().nullable(),
  vendor_confirmation_ref: z.string().nullable(),
  created_at: IsoTimestampSchema,
  vault_summary: z.object({
    nationality: z.string(),
    masked_passport: z.string(),
    masked_name: z.string(),
    masked_email: z.string(),
    purge_after: IsoTimestampSchema,
    is_encrypted: z.literal(true),
  }),
});

export type PublicLodging = z.infer<typeof PublicLodgingSchema>;
export type PublicTrailDetail = z.infer<typeof PublicTrailDetailSchema>;
export type PrivateVendor = z.infer<typeof PrivateVendorSchema>;
export type ConciergeIntakeInput = z.infer<typeof ConciergeIntakeInputSchema>;
export type ConciergeIntakeResponse = z.infer<typeof ConciergeIntakeResponseSchema>;
export type ParsedVendorReply = z.infer<typeof ParsedVendorReplySchema>;
export type VendorOutreachLog = z.infer<typeof VendorOutreachLogSchema>;
export type AdminBookingRequestView = z.infer<typeof AdminBookingRequestViewSchema>;
export type BookingRequestStatus = z.infer<typeof BookingRequestStatusSchema>;
export type FulfillmentChannel = z.infer<typeof FulfillmentChannelSchema>;
