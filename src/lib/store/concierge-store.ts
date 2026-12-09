import { randomUUID } from "crypto";
import mockTrailSeed from "../../../prisma/seeds/mock-trail.json";
import { PILOT_DATASET } from "@/data/pilot-data";
import {
  AdminBookingRequestViewSchema,
  BookingRequestStatusSchema,
  ConciergeIntakeInputSchema,
  ConciergeIntakeResponseSchema,
  CreatePrivateVendorInputSchema,
  PrivateVendorSchema,
  PublicTrailDetailSchema,
  VendorOutreachLogSchema,
  type AdminBookingRequestView,
  type BookingRequestStatus,
  type ConciergeIntakeInput,
  type ConciergeIntakeResponse,
  type PrivateVendor,
  type PublicTrailDetail,
  type VendorOutreachLog,
} from "@/lib/schemas";
import {
  computePurgeAfterIso,
  decryptVaultField,
  encryptVaultField,
  maskEmail,
  maskName,
  maskPassport,
} from "@/lib/security/vault";
import {
  generateMandarinBookingDraft,
  parseMandarinVendorReply,
} from "@/lib/concierge/outreach";

interface StoredVaultRecord {
  id: string;
  booking_request_id: string;
  full_name_enc: string;
  passport_number_enc: string;
  passport_expiry_enc: string;
  contact_email_enc: string;
  contact_phone_enc: string;
  preferred_contact_method: "whatsapp" | "wechat" | "telegram";
  nationality: string;
  trip_end_date: string;
  purge_after: string;
  purged_at: string | null;
}

interface StoredBookingRequest {
  id: string;
  reference_code: string;
  trail_id: string;
  lodging_id: string | null;
  private_vendor_id: string | null;
  check_in_date: string;
  check_out_date: string;
  party_size: number;
  room_preferences: string;
  special_requests: string | null;
  fulfillment_channel: "licensed_partner" | "pay_at_property_hold";
  status: BookingRequestStatus;
  quoted_rate_cny: number | null;
  net_rate_cny: number | null;
  vendor_confirmation_ref: string | null;
  created_at: string;
}

interface ConciergeStoreState {
  publicTrail: PublicTrailDetail;
  vendors: PrivateVendor[];
  requests: StoredBookingRequest[];
  vaults: Map<string, StoredVaultRecord>;
  outreachLogs: VendorOutreachLog[];
}

function createInitialState(): ConciergeStoreState {
  const publicTrail = PublicTrailDetailSchema.parse({
    crs: "EPSG:4326",
    trail: mockTrailSeed.trail,
    stages: mockTrailSeed.stages,
    pois: mockTrailSeed.pois,
    lodging: mockTrailSeed.public_lodging,
    permits_and_alerts: mockTrailSeed.permits_and_alerts,
  });

  const vendors = mockTrailSeed.private_ops_seed.private_vendors.map((v) =>
    PrivateVendorSchema.parse(v),
  );

  const requests: StoredBookingRequest[] = [];
  const vaults = new Map<string, StoredVaultRecord>();

  for (const sample of mockTrailSeed.private_ops_seed.sample_booking_requests) {
    const req: StoredBookingRequest = {
      id: sample.id,
      reference_code: sample.reference_code,
      trail_id: sample.trail_id,
      lodging_id: sample.lodging_id,
      private_vendor_id: sample.private_vendor_id,
      check_in_date: sample.check_in_date,
      check_out_date: sample.check_out_date,
      party_size: sample.party_size,
      room_preferences: sample.room_preferences,
      special_requests: sample.special_requests,
      fulfillment_channel: sample.fulfillment_channel as
        | "licensed_partner"
        | "pay_at_property_hold",
      status: BookingRequestStatusSchema.parse(sample.status),
      quoted_rate_cny: sample.quoted_rate_cny,
      net_rate_cny: sample.net_rate_cny,
      vendor_confirmation_ref: sample.vendor_confirmation_ref,
      created_at: "2026-12-05T08:30:00.000Z",
    };
    requests.push(req);

    vaults.set(req.id, {
      id: randomUUID(),
      booking_request_id: req.id,
      full_name_enc: encryptVaultField(sample.traveler_demo.full_name),
      passport_number_enc: encryptVaultField(sample.traveler_demo.passport_number),
      passport_expiry_enc: encryptVaultField(sample.traveler_demo.passport_expiry),
      contact_email_enc: encryptVaultField(sample.traveler_demo.contact_email),
      contact_phone_enc: encryptVaultField(""),
      preferred_contact_method: "whatsapp",
      nationality: sample.traveler_demo.nationality,
      trip_end_date: sample.check_out_date,
      purge_after: computePurgeAfterIso(sample.check_out_date),
      purged_at: null,
    });
  }

  return {
    publicTrail,
    vendors,
    requests,
    vaults,
    outreachLogs: [],
  };
}

const globalForStore = globalThis as unknown as {
  __ctcConciergeStoreV5?: ConciergeStoreState;
};

function getStore(): ConciergeStoreState {
  if (!globalForStore.__ctcConciergeStoreV5) {
    globalForStore.__ctcConciergeStoreV5 = createInitialState();
  }
  return globalForStore.__ctcConciergeStoreV5;
}

/**
 * PUBLIC READ: Returns ONLY strictly validated public trail data.
 * Never touches private_vendors, vaults, or booking_requests.
 */
export function getPublicTrailBySlug(slug: string): PublicTrailDetail | null {
  const store = getStore();
  if (store.publicTrail.trail.slug === slug) {
    const { crs, trail, stages, pois, lodging, permits_and_alerts } =
      store.publicTrail;
    return PublicTrailDetailSchema.parse({
      crs,
      trail,
      stages,
      pois,
      lodging,
      permits_and_alerts,
    });
  }

  const pilotTrail = PILOT_DATASET.trails.find(
    (t) =>
      t.slug === slug &&
      t.is_published &&
      t.route_status !== "closed_permanent",
  );
  if (!pilotTrail) return null;

  return PublicTrailDetailSchema.parse({
    crs: "EPSG:4326",
    trail: pilotTrail,
    stages: PILOT_DATASET.stages.filter((s) => s.trail_id === pilotTrail.id),
    pois: PILOT_DATASET.pois.filter((p) => p.trail_id === pilotTrail.id),
    lodging: PILOT_DATASET.lodging
      .filter((l) => l.trail_id === pilotTrail.id)
      .map((l) => ({
        id: l.id,
        trail_id: l.trail_id,
        stage_id: l.stage_id,
        name_en: l.name_en,
        name_zh: l.name_zh,
        address_en: l.address_en,
        address_zh: l.address_zh,
        crs: l.crs,
        location: l.location,
        accepts_foreigners: l.accepts_foreigners,
        accepts_foreigners_verified_at: l.accepts_foreigners_verified_at,
        booking_channel:
          l.booking_channel === "wechat" || l.booking_channel === "phone"
            ? "concierge_request"
            : l.booking_channel,
        public_booking_note:
          "Available via Concierge Booking Desk or verified international OTA. Physical passport required.",
        price_tier: l.price_tier,
        notes_en: l.notes_en,
        notes_zh: l.notes_zh,
      })),
    permits_and_alerts: PILOT_DATASET.permits_and_alerts.filter(
      (a) => a.trail_id === pilotTrail.id,
    ),
  });
}

/**
 * PUBLIC WRITE-ONLY INTAKE: Encrypts traveler passport PII into hiker_traveler_vault
 * and returns ONLY an opaque reference_code + status.
 */
export function submitPublicConciergeRequest(
  rawInput: unknown,
): ConciergeIntakeResponse {
  const input: ConciergeIntakeInput = ConciergeIntakeInputSchema.parse(rawInput);
  const store = getStore();

  const matchingVendor = input.lodging_id
    ? store.vendors.find((v) => v.lodging_id === input.lodging_id) ?? null
    : null;

  const id = randomUUID();
  const suffix = id.slice(0, 6).toUpperCase();
  const reference_code = `CTC-2026-${suffix}`;
  const purge_after = computePurgeAfterIso(input.check_out_date);

  const req: StoredBookingRequest = {
    id,
    reference_code,
    trail_id: input.trail_id,
    lodging_id: input.lodging_id,
    private_vendor_id: matchingVendor?.id ?? null,
    check_in_date: input.check_in_date,
    check_out_date: input.check_out_date,
    party_size: input.party_size,
    room_preferences: input.room_preferences,
    special_requests: input.special_requests || null,
    fulfillment_channel: input.fulfillment_channel,
    status: "new",
    quoted_rate_cny: null,
    net_rate_cny: matchingVendor?.net_rate_cny ?? null,
    vendor_confirmation_ref: null,
    created_at: new Date().toISOString(),
  };

  store.requests.unshift(req);
  store.vaults.set(id, {
    id: randomUUID(),
    booking_request_id: id,
    full_name_enc: encryptVaultField(input.traveler.full_name),
    passport_number_enc: encryptVaultField(input.traveler.passport_number),
    passport_expiry_enc: encryptVaultField(input.traveler.passport_expiry),
    contact_email_enc: encryptVaultField(input.traveler.contact_email),
    contact_phone_enc: encryptVaultField(input.traveler.phone_number),
    preferred_contact_method: input.traveler.preferred_contact_method,
    nationality: input.traveler.nationality,
    trip_end_date: input.check_out_date,
    purge_after,
    purged_at: null,
  });

  return ConciergeIntakeResponseSchema.parse({
    reference_code,
    status: req.status,
    fulfillment_channel: req.fulfillment_channel,
    vault_purge_after: purge_after,
  });
}

// ============================================================================
// ADMIN-ONLY OPERATIONS (MUST ONLY BE CALLED BEHIND isAdminRequest / Auth)
// ============================================================================

export function adminListVendors(): PrivateVendor[] {
  return getStore().vendors;
}

export function adminAddVendor(rawInput: unknown): PrivateVendor {
  const parsedInput = CreatePrivateVendorInputSchema.parse(rawInput);
  const vendor = PrivateVendorSchema.parse({
    ...parsedInput,
    id: randomUUID(),
  });
  getStore().vendors.unshift(vendor);
  return vendor;
}

export function adminListBookingRequests(): AdminBookingRequestView[] {
  const store = getStore();
  return store.requests.map((req) => {
    const vault = store.vaults.get(req.id);
    const decryptedName = vault ? decryptVaultField(vault.full_name_enc) : "Purged";
    const decryptedPassport = vault
      ? decryptVaultField(vault.passport_number_enc)
      : "Purged";
    const decryptedEmail = vault ? decryptVaultField(vault.contact_email_enc) : "Purged";

    return AdminBookingRequestViewSchema.parse({
      ...req,
      vault_summary: {
        nationality: vault?.nationality ?? "XX",
        masked_passport: maskPassport(decryptedPassport),
        masked_name: maskName(decryptedName),
        masked_email: maskEmail(decryptedEmail),
        purge_after: vault?.purge_after ?? computePurgeAfterIso(req.check_out_date),
        is_encrypted: true,
      },
    });
  });
}

export function adminUpdateBookingRequest(params: {
  id: string;
  status?: BookingRequestStatus;
  private_vendor_id?: string | null;
  vendor_confirmation_ref?: string | null;
  quoted_rate_cny?: number | null;
  net_rate_cny?: number | null;
}): AdminBookingRequestView | null {
  const store = getStore();
  const req = store.requests.find((r) => r.id === params.id);
  if (!req) return null;

  if (params.status !== undefined) req.status = BookingRequestStatusSchema.parse(params.status);
  if (params.private_vendor_id !== undefined) req.private_vendor_id = params.private_vendor_id;
  if (params.vendor_confirmation_ref !== undefined) {
    req.vendor_confirmation_ref = params.vendor_confirmation_ref;
  }
  if (params.quoted_rate_cny !== undefined) req.quoted_rate_cny = params.quoted_rate_cny;
  if (params.net_rate_cny !== undefined) req.net_rate_cny = params.net_rate_cny;

  return adminListBookingRequests().find((r) => r.id === req.id) ?? null;
}

export function adminGenerateWechatDraft(params: {
  booking_request_id: string;
  private_vendor_id: string;
}): VendorOutreachLog {
  const store = getStore();
  const req = store.requests.find((r) => r.id === params.booking_request_id);
  const vendor = store.vendors.find((v) => v.id === params.private_vendor_id);
  if (!req || !vendor) {
    throw new Error("Booking request or private vendor not found");
  }
  const vault = store.vaults.get(req.id);

  const { draft_zh, draft_en } = generateMandarinBookingDraft({
    vendorNameZh: vendor.vendor_name_zh,
    vendorNameEn: vendor.vendor_name_en,
    checkInDate: req.check_in_date,
    checkOutDate: req.check_out_date,
    partySize: req.party_size,
    roomPreferences: req.room_preferences,
    specialRequests: req.special_requests,
    fulfillmentChannel: req.fulfillment_channel,
    nationality: vault?.nationality ?? "INTL",
    referenceCode: req.reference_code,
  });

  req.private_vendor_id = vendor.id;
  if (req.status === "new") req.status = "drafting_outreach";

  const log = VendorOutreachLogSchema.parse({
    id: randomUUID(),
    booking_request_id: req.id,
    private_vendor_id: vendor.id,
    direction: "outbound_draft",
    draft_zh,
    draft_en,
    raw_reply_zh: null,
    parsed_reply_json: null,
    created_at: new Date().toISOString(),
  });
  store.outreachLogs.unshift(log);
  return log;
}

export function adminParseAndLogVendorReply(params: {
  booking_request_id: string;
  private_vendor_id: string;
  raw_reply_zh: string;
}): { log: VendorOutreachLog; updated_request: AdminBookingRequestView | null } {
  const store = getStore();
  const req = store.requests.find((r) => r.id === params.booking_request_id);
  const vendor = store.vendors.find((v) => v.id === params.private_vendor_id);
  if (!req || !vendor) {
    throw new Error("Booking request or private vendor not found");
  }

  const parsed = parseMandarinVendorReply(params.raw_reply_zh);

  if (parsed.quoted_net_rate_cny !== null) {
    req.net_rate_cny = parsed.quoted_net_rate_cny;
  }
  if (parsed.availability === "available") {
    req.status =
      parsed.pay_at_property_confirmed === true ? "confirmed" : "held_pending_payment";
  } else if (parsed.availability === "unavailable") {
    req.status = "failed";
  }

  const log = VendorOutreachLogSchema.parse({
    id: randomUUID(),
    booking_request_id: req.id,
    private_vendor_id: vendor.id,
    direction: "inbound_reply",
    draft_zh: null,
    draft_en: null,
    raw_reply_zh: params.raw_reply_zh,
    parsed_reply_json: parsed,
    created_at: new Date().toISOString(),
  });
  store.outreachLogs.unshift(log);

  const updated_request =
    adminListBookingRequests().find((r) => r.id === req.id) ?? null;

  return { log, updated_request };
}

export function adminListOutreachLogs(): VendorOutreachLog[] {
  return getStore().outreachLogs;
}
