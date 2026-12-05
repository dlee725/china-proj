import { readFileSync } from "fs";
import { resolve } from "path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as getPublicTrail } from "@/app/api/trails/[slug]/route";
import { GET as getAdminVendors } from "@/app/api/admin/vendors/route";
import { GET as getAdminRequests } from "@/app/api/admin/requests/route";
import { PublicLodgingSchema } from "@/lib/schemas";
import {
  computePurgeAfterIso,
  decryptVaultField,
  encryptVaultField,
} from "@/lib/security/vault";
import {
  generateMandarinBookingDraft,
  parseMandarinVendorReply,
} from "@/lib/concierge/outreach";
import { submitPublicConciergeRequest } from "@/lib/store/concierge-store";

describe("Private Concierge Ops Security (.agents/rules/private-ops-security.md)", () => {
  it("never exposes vendor WeChat IDs, phones, net rates, or passport PII on public trail endpoints", async () => {
    const res = await getPublicTrail(
      new Request("http://localhost:3000/api/trails/tiger-leaping-gorge-high-trail"),
      { params: Promise.resolve({ slug: "tiger-leaping-gorge-high-trail" }) },
    );
    expect(res.status).toBe(200);
    const bodyText = JSON.stringify(await res.json());

    expect(bodyText).not.toContain("wechat_id");
    expect(bodyText).not.toContain("mock_halfway_wx_8899");
    expect(bodyText).not.toContain("phone_number");
    expect(bodyText).not.toContain("+86-139-0000-8899");
    expect(bodyText).not.toContain("net_rate_cny");
    expect(bodyText).not.toContain("P99887766");
  });

  it("rejects private vendor fields when validated against strict PublicLodgingSchema", () => {
    const leakedLodging = {
      id: "44444444-4444-4444-8444-444444444401",
      trail_id: "11111111-1111-4111-8111-111111111101",
      stage_id: null,
      name_en: "Halfway Guesthouse",
      name_zh: "中途客栈",
      address_en: "Bendiwan Village",
      address_zh: "本地湾村",
      crs: "EPSG:4326",
      location: { type: "Point", coordinates: [100.1294, 27.2248] },
      accepts_foreigners: true,
      accepts_foreigners_verified_at: "2026-12-01T09:00:00Z",
      booking_channel: "concierge_request",
      public_booking_note: "Book via concierge",
      price_tier: "budget",
      notes_en: "Great views",
      notes_zh: "风景优美",
      wechat_id: "should_fail_strict_parse",
    };

    expect(PublicLodgingSchema.safeParse(leakedLodging).success).toBe(false);
  });

  it("blocks unauthenticated requests to /api/admin/* with 401", () => {
    const unauthVendors = getAdminVendors(
      new NextRequest("http://localhost:3000/api/admin/vendors"),
    );
    const unauthRequests = getAdminRequests(
      new NextRequest("http://localhost:3000/api/admin/requests"),
    );
    expect(unauthVendors.status).toBe(401);
    expect(unauthRequests.status).toBe(401);

    const authVendors = getAdminVendors(
      new NextRequest("http://localhost:3000/api/admin/vendors", {
        headers: { "x-admin-token": "dev-concierge-admin-2026" },
      }),
    );
    expect(authVendors.status).toBe(200);
  });

  it("encrypts passport PII with AES-256-GCM and enforces 14-day post-trip purge_after", () => {
    const encrypted = encryptVaultField("E12345678");
    expect(encrypted).not.toContain("E12345678");
    expect(decryptVaultField(encrypted)).toBe("E12345678");

    const purgeIso = computePurgeAfterIso("2027-04-16");
    expect(purgeIso.startsWith("2027-04-30")).toBe(true);
  });

  it("returns only opaque reference_code & status from write-only public concierge intake", () => {
    const res = submitPublicConciergeRequest({
      trail_id: "11111111-1111-4111-8111-111111111101",
      lodging_id: "44444444-4444-4444-8444-444444444401",
      check_in_date: "2027-05-01",
      check_out_date: "2027-05-02",
      party_size: 2,
      room_preferences: "1 Twin Room",
      fulfillment_channel: "pay_at_property_hold",
      traveler: {
        full_name: "Test Hiker",
        passport_number: "X87654321",
        nationality: "AU",
        passport_expiry: "2032-01-01",
        contact_email: "hiker@example.com",
      },
    });

    const serialized = JSON.stringify(res);
    expect(res.reference_code).toMatch(/^CTC-2026-/);
    expect(serialized).not.toContain("X87654321");
    expect(serialized).not.toContain("Test Hiker");
    expect(serialized).not.toContain("mock_halfway_wx_8899");
  });

  it("generates Mandarin WeChat booking drafts and parses vendor replies accurately", () => {
    const draft = generateMandarinBookingDraft({
      vendorNameZh: "中途客栈",
      vendorNameEn: "Halfway Guesthouse",
      checkInDate: "2027-05-01",
      checkOutDate: "2027-05-02",
      partySize: 2,
      roomPreferences: "观景标间",
      fulfillmentChannel: "pay_at_property_hold",
      nationality: "US",
      referenceCode: "CTC-2026-TEST01",
    });
    expect(draft.draft_zh).toContain("外籍护照办理公安涉外住宿登记");
    expect(draft.draft_zh).toContain("到店付款");

    const parsed = parseMandarinVendorReply(
      "有房，观景标间240元一晚，支持外宾护照登记，已帮您预留到晚上8点，到店付款即可。",
    );
    expect(parsed.availability).toBe("available");
    expect(parsed.quoted_net_rate_cny).toBe(240);
    expect(parsed.accepts_foreigners_confirmed).toBe(true);
    expect(parsed.pay_at_property_confirmed).toBe(true);
    expect(parsed.hold_deadline_note).toContain("预留到晚上8点");
  });

  it("enforces FORCE ROW LEVEL SECURITY on all 4 private tables in db/schema.sql", () => {
    const sql = readFileSync(resolve(__dirname, "../db/schema.sql"), "utf8");
    for (const table of [
      "private_vendors",
      "booking_requests",
      "hiker_traveler_vault",
      "vendor_outreach_logs",
    ]) {
      expect(sql).toContain(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`);
      expect(sql).toContain(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY;`);
    }
  });
});
