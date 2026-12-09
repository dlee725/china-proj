import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import {
  BOOKING_PASS_COOKIE,
  isPassValidForTrail,
  signBookingPassToken,
  verifyBookingPassToken,
} from "@/lib/billing/pass-token";
import { GET as getBillingStatus } from "@/app/api/billing/status/route";
import { GET as verifyBillingSession } from "@/app/api/billing/verify/route";
import { POST as postBillingCheckout } from "@/app/api/billing/checkout/route";
import { POST as postConciergeRequest } from "@/app/api/concierge/requests/route";

const TLG_TRAIL_ID = "11111111-1111-4111-8111-111111111101";
const TLG_LODGING_ID = "44444444-4444-4444-8444-444444444401";

describe("Booking pass token & paywall gating", () => {
  it("signs and verifies valid trip/season pass tokens and rejects tampered or expired tokens", () => {
    const token = signBookingPassToken({
      planId: "trip",
      trailSlug: "tiger-leaping-gorge-high-trail",
      email: "hiker@example.com",
      stripeSessionId: "cs_test_123",
      exp: Date.now() + 60_000,
    });

    const verified = verifyBookingPassToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.planId).toBe("trip");
    expect(verified?.trailSlug).toBe("tiger-leaping-gorge-high-trail");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifyBookingPassToken(tampered)).toBeNull();

    const expiredToken = signBookingPassToken({
      planId: "season",
      trailSlug: null,
      email: "hiker@example.com",
      stripeSessionId: "cs_test_old",
      exp: Date.now() - 1000,
    });
    expect(verifyBookingPassToken(expiredToken)).toBeNull();
  });

  it("enforces trail-scoped trip passes vs all-access season passes", () => {
    const tripPass = {
      planId: "trip" as const,
      trailSlug: "tiger-leaping-gorge-high-trail",
      email: "hiker@example.com",
      stripeSessionId: "cs_test_trip",
      exp: Date.now() + 60_000,
    };
    expect(isPassValidForTrail(tripPass, "tiger-leaping-gorge-high-trail")).toBe(
      true,
    );
    expect(isPassValidForTrail(tripPass, "wudi-lake-alpine-loop")).toBe(false);

    const seasonPass = {
      ...tripPass,
      planId: "season" as const,
      trailSlug: null,
    };
    expect(
      isPassValidForTrail(seasonPass, "tiger-leaping-gorge-high-trail"),
    ).toBe(true);
    expect(isPassValidForTrail(seasonPass, "wudi-lake-alpine-loop")).toBe(true);
  });

  it("reports pass entitlement via GET /api/billing/status", async () => {
    const unauthRes = await getBillingStatus(
      new NextRequest(
        "http://localhost:3000/api/billing/status?trailSlug=tiger-leaping-gorge-high-trail",
      ),
    );
    expect(unauthRes.status).toBe(200);
    expect(await unauthRes.json()).toEqual({ unlocked: false, planId: null });

    const token = signBookingPassToken({
      planId: "season",
      trailSlug: null,
      email: "hiker@example.com",
      stripeSessionId: "cs_test_season",
      exp: Date.now() + 60_000,
    });

    const authRes = await getBillingStatus(
      new NextRequest(
        "http://localhost:3000/api/billing/status?trailSlug=wudi-lake-alpine-loop",
        {
          headers: { cookie: `${BOOKING_PASS_COOKIE}=${token}` },
        },
      ),
    );
    expect(authRes.status).toBe(200);
    expect(await authRes.json()).toEqual({ unlocked: true, planId: "season" });
  });

  it("gates POST /api/concierge/requests behind a valid pass cookie", async () => {
    const validPayload = {
      trail_id: TLG_TRAIL_ID,
      lodging_id: TLG_LODGING_ID,
      check_in_date: "2027-05-10",
      check_out_date: "2027-05-11",
      party_size: 2,
      room_preferences: "1 Twin Room",
      special_requests: "",
      fulfillment_channel: "pay_at_property_hold",
      traveler: {
        full_name: "Alex Rivera",
        passport_number: "P11223344",
        nationality: "US",
        passport_expiry: "2030-05-01",
        contact_email: "alex@example.com",
      },
    };

    // 1. Missing pass -> 402
    const noPassRes = await postConciergeRequest(
      new NextRequest("http://localhost:3000/api/concierge/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
    );
    expect(noPassRes.status).toBe(402);

    // 2. Trip pass for a different trail -> 403
    const wrongTrailToken = signBookingPassToken({
      planId: "trip",
      trailSlug: "wudi-lake-alpine-loop",
      email: "alex@example.com",
      stripeSessionId: "cs_test_wrong",
      exp: Date.now() + 60_000,
    });
    const wrongTrailRes = await postConciergeRequest(
      new NextRequest("http://localhost:3000/api/concierge/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `${BOOKING_PASS_COOKIE}=${wrongTrailToken}`,
        },
        body: JSON.stringify(validPayload),
      }),
    );
    expect(wrongTrailRes.status).toBe(403);

    // 3. Valid matching trip pass -> 201 with opaque reference_code
    const matchingToken = signBookingPassToken({
      planId: "trip",
      trailSlug: "tiger-leaping-gorge-high-trail",
      email: "alex@example.com",
      stripeSessionId: "cs_test_match",
      exp: Date.now() + 60_000,
    });
    const okRes = await postConciergeRequest(
      new NextRequest("http://localhost:3000/api/concierge/requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `${BOOKING_PASS_COOKIE}=${matchingToken}`,
        },
        body: JSON.stringify(validPayload),
      }),
    );
    expect(okRes.status).toBe(201);
    const data = await okRes.json();
    expect(data.reference_code).toMatch(/^CTC-/);
  });

  it("supports keyless dev-mode demo checkout and verification when STRIPE_SECRET_KEY is unset", async () => {
    const prevKey = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;

    try {
      const checkoutRes = await postBillingCheckout(
        new Request("http://localhost:3000/api/billing/checkout", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: "http://localhost:3000",
          },
          body: JSON.stringify({
            planId: "trip",
            trailSlug: "tiger-leaping-gorge-high-trail",
            email: "demo@example.com",
          }),
        }),
      );
      expect(checkoutRes.status).toBe(200);
      const checkoutJson = (await checkoutRes.json()) as {
        url: string;
        demo?: boolean;
      };
      expect(checkoutJson.demo).toBe(true);
      expect(checkoutJson.url).toContain(
        "/trails/tiger-leaping-gorge-high-trail/book?checkout=success",
      );

      const parsedUrl = new URL(checkoutJson.url);
      const verifyUrl = new URL(
        "http://localhost:3000/api/billing/verify",
      );
      verifyUrl.searchParams.set(
        "session_id",
        parsedUrl.searchParams.get("session_id") ?? "",
      );
      verifyUrl.searchParams.set("trailSlug", "tiger-leaping-gorge-high-trail");
      verifyUrl.searchParams.set(
        "planId",
        parsedUrl.searchParams.get("planId") ?? "trip",
      );
      verifyUrl.searchParams.set(
        "email",
        parsedUrl.searchParams.get("email") ?? "demo@example.com",
      );

      const verifyRes = await verifyBillingSession(new NextRequest(verifyUrl));
      expect(verifyRes.status).toBe(200);
      const verifyJson = (await verifyRes.json()) as {
        unlocked: boolean;
        demo?: boolean;
      };
      expect(verifyJson.unlocked).toBe(true);
      expect(verifyJson.demo).toBe(true);
      expect(verifyRes.cookies.get(BOOKING_PASS_COOKIE)?.value).toBeTruthy();

      // Verify transport-only booking submission (day trip with lodging skipped)
      const passCookie = verifyRes.cookies.get(BOOKING_PASS_COOKIE)?.value;
      const transportOnlyRes = await postConciergeRequest(
        new NextRequest("http://localhost:3000/api/concierge/requests", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            cookie: `${BOOKING_PASS_COOKIE}=${passCookie}`,
          },
          body: JSON.stringify({
            trail_id: TLG_TRAIL_ID,
            lodging_id: null,
            check_in_date: "2027-05-12",
            check_out_date: "2027-05-12",
            party_size: 2,
            room_preferences: "Transport only (no lodging requested)",
            special_requests: "Inbound Lijiang -> Naxi Family",
            fulfillment_channel: "licensed_partner",
            transport_plan: {
              include_inbound: true,
              inbound_origin: "Lijiang Old Town / HSR",
              inbound_date: "2027-05-12",
              inbound_time: "07:30",
              include_exit: true,
              exit_destination: "Lijiang Old Town / HSR",
              exit_date: "2027-05-12",
              exit_time: "15:30",
              vehicle_preference: "Private Car / SUV Charter",
              luggage_forwarding: true,
            },
            traveler: {
              full_name: "Jordan Lin",
              passport_number: "E55667788",
              nationality: "US",
              passport_expiry: "2030-09-01",
              contact_email: "jordan@example.com",
            },
          }),
        }),
      );
      expect(transportOnlyRes.status).toBe(201);
      const transportData = await transportOnlyRes.json();
      expect(transportData.reference_code).toMatch(/^CTC-/);
    } finally {
      if (prevKey !== undefined) {
        process.env.STRIPE_SECRET_KEY = prevKey;
      }
    }
  });
});
