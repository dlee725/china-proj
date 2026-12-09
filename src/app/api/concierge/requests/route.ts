import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { PILOT_DATASET } from "@/data/pilot-data";
import {
  BOOKING_PASS_COOKIE,
  isPassValidForTrail,
  verifyBookingPassToken,
} from "@/lib/billing/pass-token";
import { submitPublicConciergeRequest } from "@/lib/store/concierge-store";

/**
 * Write-only public booking intake.
 * Requires a valid signed cloudstep_pass cookie, encrypts passport PII into
 * hiker_traveler_vault, and returns ONLY opaque reference_code + status.
 */
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(BOOKING_PASS_COOKIE)?.value;
    const passPayload = verifyBookingPassToken(token);
    if (!passPayload) {
      return NextResponse.json(
        { error: "Active booking pass required" },
        { status: 402 },
      );
    }

    const body = await request.json();
    const trail = PILOT_DATASET.trails.find((t) => t.id === body?.trail_id);
    if (!trail || !isPassValidForTrail(passPayload, trail.slug)) {
      return NextResponse.json(
        { error: "Your pass does not cover this trail" },
        { status: 403 },
      );
    }

    const response = submitPublicConciergeRequest(body);
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Unable to process booking request" },
      { status: 500 },
    );
  }
}
